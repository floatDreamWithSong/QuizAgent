import { llmRegistry } from "@/app/models";
import { createUIMessageStream, createUIMessageStreamResponse, streamObject } from "ai";
import { z } from "zod";

const knowledgeSchema = z.object({
  kid: z.string().describe('the id of the knowledge'),
  description: z.string().describe('the description of the knowledge'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('the difficulty of the knowledge'),
})
const schema = z.object({
  knowledges: z.array(knowledgeSchema),
})
/**
 * 测试流式Object
 */
export async function POST(req: Request) {
  console.log(z.toJSONSchema(schema))
  const stream = streamObject({
    model: llmRegistry.languageModel('test:test'),
    output: 'object',
    schema: schema,
    schemaName: 'generateKnowledge',
    schemaDescription: 'generate knowledge',
    system: `
    You are a helpful assistant that generates knowledge about git command.
    here are the type definite using json schema to describe the output, but you should return the knowledge in json format, not json schema
    ${JSON.stringify(z.toJSONSchema(schema), null, 2)}  
    `,
    messages: [
      {
        role: 'user',
        content: 'generate 3 knowledge about git command, and it will be short and simple',
      },
    ],
    onFinish: (e) => {
      console.log(e.usage);
      console.log(e.object);
    }
  })
  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      execute: async ({ writer }) => {
        let start: number = 0;
        for await (const chunk of stream.partialObjectStream) {
          if (chunk.knowledges) {
            // 最后一个元素总是在持续增长，所以需要减去1
            for (let i = start; i < chunk.knowledges.length - 1; i++) {
              const knowledge = chunk.knowledges[i];
              const { data, success } = knowledgeSchema.safeParse(knowledge);
              if (success) {
                ++start;
                handleChunk(data);
              }
            }
          }
          writer.write({
            type: 'data-test',
            data: chunk,
          });
        }
        const object = await stream.object;
        const last = object.knowledges[object.knowledges.length - 1]
        handleChunk(last);
      }
      // 流结束后，最后一个元素稳定了
    })
  })
}
function handleChunk(chunk: z.infer<typeof knowledgeSchema>) {
  console.log(`learning knowledge: ${JSON.stringify(chunk, null, 2)}`);
}
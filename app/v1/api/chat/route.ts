import { llmRegistry } from "@/app/v1/models";
import { convertToModelMessages, streamText, UIMessage } from "ai";
export async function POST(req: Request) {
  const { messages: uiMessages }: { messages: UIMessage[] } = await req.json();
  const modelMessages = convertToModelMessages(uiMessages)
  const result = streamText({
    model: llmRegistry.languageModel('test:test'),
    messages: modelMessages,
  });
  return result.toUIMessageStreamResponse();
}
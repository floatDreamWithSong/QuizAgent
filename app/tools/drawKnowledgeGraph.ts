import { tool } from "ai";
import { z } from "zod";

/* ---------- 1. 类型定义 ---------- */
export type KnowledgeGraphNode<T extends 'point' | 'module'> = {
  id: string;
  name: string;
  type: T;
} & (T extends 'point' ? {
  detail: string;
} : {
  subNodes: KnowledgeGraphNode<'module'|'point'>[]|null;
})

/* ---------- 2. 递归 Schema ---------- */
const KnowledgeUnit: z.ZodType<KnowledgeGraphNode<'point' | 'module'>> = z.lazy(() =>
  z.discriminatedUnion('type', [
    // --- point 节点 ---
    z.object({
      id: z.string().describe('The id of the node'),
      name: z.string().describe('The name of the knowledge point'),
      type: z.literal('point'),
      detail: z.string().describe('The detail of the node'),
    }),
    // --- module 节点 ---
    z.object({
      id: z.string().describe('The id of the node'),
      name: z.string().describe('The name of the knowledge module'),
      type: z.literal('module'),
      subNodes: z.array(KnowledgeUnit).nullable().describe('The sub nodes of the module, can be null if the module has no avaliable knowledge points'),
    }),
  ])
);

/* ---------- 3. 最终输入 Schema ---------- */
export const inputSchema = z.object({
  nodes: z.array(KnowledgeUnit).describe('The knowledge graph nodes, can be empty if the document has no avaliable knowledge points'),
});

export const outputSchema = z.object({
  userAdvice: z.string().describe('The user advice for the knowledge graph'),
})

export const drawKnowledgeGraph = tool({
  name: 'drawKnowledgeGraph',
  description: 'Draw the knowledge graph of the document',
  inputSchema,
  outputSchema,
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function executeDrawKnowledgeGraph(input: z.infer<typeof inputSchema>): Promise<z.infer<typeof outputSchema>> {
  return {
    userAdvice: 'that\'s ok',
  }
}
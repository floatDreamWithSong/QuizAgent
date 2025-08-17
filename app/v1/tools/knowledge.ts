import { tool } from "ai"
import z from "zod"
import { buildBasicKnowledgePointSchema, extendKnowledgePointSchema } from "../types/knowledge"

export const createKnowledgeEntityInputSchema = z.object({
  knowledgePoints: z.array(buildBasicKnowledgePointSchema).describe('基础知识点列表'),
})
export const extendKnowledgeEntityInputSchema = z.object({
  knowledgePoints: z.array(extendKnowledgePointSchema).describe('扩展知识点列表'),
})
export const createKnowledgeEntity = tool({
  name: 'createKnowledgeEntity',
  description: `创建知识点entity`
    + '，但是在创建前，你必须先以markdown形式输出整理了知识模块和知识点，然后调用这个工具'
  ,
  inputSchema: createKnowledgeEntityInputSchema,
  outputSchema: z.object({
    result: z.string().describe('执行结果，如果成功，返回success，否则返回failed'),
  })
})
export const extendKnowledgeEntity = tool({
  name: 'extendKnowledgeEntity',
  description: `扩展知识点entity，可以为指定的知识点添加额外考察信息`,
  inputSchema: extendKnowledgeEntityInputSchema,
  outputSchema: z.object({
    result: z.string().describe('执行结果，如果成功，返回success，否则返回failed'),
  })
})
export const KnowledgeToolSet = {
  createKnowledgeEntity,
  extendKnowledgeEntity,
}

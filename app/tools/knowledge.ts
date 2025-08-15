import { tool } from "ai";
import z from "zod";
import { mergeTypes } from "zod/v3";

export const BasicKnowledgePointSchema = z.object({
  kid: z.string().describe('知识点id'),
  name: z.string().describe('知识点名称'),
  description: z.string().describe('知识点内容描述'),
})

export type BasicKnowledgePoint = z.infer<typeof BasicKnowledgePointSchema>

export const extendedKnowledgePointSchema = z.object({
  kid: z.string().describe('知识点id'),
  extra: z.object({
    difficulty: z.enum(['easy', 'medium', 'hard','extreme']).describe('知识点难度'),
    weight: z.enum(['low', 'medium', 'high','extreme']).describe('知识点考察占比权重'),
  }).describe('知识点额外弱实体信息，可以控制知识点的考察情况，如果不需要考察，则extra为null').nullable(),
}).describe('扩展知识点信息，能够为指定的知识点添加额外考察信息')

export type ExtendedKnowledgePoint = z.infer<typeof extendedKnowledgePointSchema>

export type KnowledgePoint = mergeTypes<BasicKnowledgePoint, ExtendedKnowledgePoint>

export const createKnowledgeEntityInputSchema = z.object({
  knowledgePoints: z.array(BasicKnowledgePointSchema).describe('基础知识点列表'),
})

export const createKnowledgeEntity = tool({
  name: 'createKnowledgeEntity',
  description: `创建知识点entity` 
  +  '，但是在创建前，你必须先以markdown形式输出整理了知识模块和知识点，然后立调用这个工具'
  ,
  inputSchema: createKnowledgeEntityInputSchema,
  outputSchema: z.object({
    result: z.string().describe('执行结果，如果成功，返回success，否则返回failed'),
  })
}) // 实际是通过前端post数据库创建

export const extendKnowledgeEntityInputSchema = z.object({
  knowledgePoints: z.array(extendedKnowledgePointSchema).describe('扩展知识点列表'),
})

export const extendKnowledgeEntity = tool({
  name: 'extendKnowledgeEntity',
  description: `扩展知识点entity，可以为指定的知识点添加额外考察信息，其中kid为知识点id，extra为额外信息，如果给出的
  kid不存在与原知识点列表，则这个知识点描述不会被创建，如果kid存在，则更新知识点信息，如果给出的kid没有完全匹配，则只更新匹配的kid，并返回未被匹配的知识点以便继续创建`,
  inputSchema: extendKnowledgeEntityInputSchema,
  outputSchema: z.object({
    result: z.string().describe('执行结果，如果成功，返回success，否则返回failed'),
  })
}) // 实际是通过前端post数据库创建

export const KnowledgeToolSet = {
  createKnowledgeEntity,
  extendKnowledgeEntity,
}
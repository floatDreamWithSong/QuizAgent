import { z } from "zod";

export const Difficulty = ['easy', 'medium', 'hard', 'extreme'] as const
export const Weight = ['low', 'medium', 'high', 'extreme'] as const

export type KnowledgePointDifficulty = (typeof Difficulty)[number]
export type KnowledgePointWeight = (typeof Weight)[number]

export interface KnowledgePoint {
  // 先确定信息
  kid: string;
  name: string;
  description: string;
  // 后设置考察特征
  difficulty?: KnowledgePointDifficulty;
  weight?: KnowledgePointWeight;
}

export const buildBasicKnowledgePointSchema = z.object({
  kid: z.string().describe('知识点id'),
  name: z.string().describe('知识点名称'),
  description: z.string().describe('知识点内容描述'),
})

export type BuildBasicKnowledgePoint = z.infer<typeof buildBasicKnowledgePointSchema>

export const extendKnowledgePointSchema = z.object({
  kid: z.string().describe('知识点id'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'extreme']).describe('知识点难度'),
  weight: z.enum(['low', 'medium', 'high', 'extreme']).describe('知识点考察占比权重'),
}).describe('扩展知识点信息，能够为指定的知识点添加额外考察信息')

export type ExtendKnowledgePoint = z.infer<typeof extendKnowledgePointSchema>

export const taskScheduleItemSchema = z.object({
  kid: z.string().describe('知识点id'),
  relatedMaterials: z.string().describe('知识点相关材料')
}).describe('任务分配信息，用于为每个知识点分配相关的知识点材料')

export type TaskScheduleItem = z.infer<typeof taskScheduleItemSchema>

export const taskScheduleSchema = z.object({
  tasks: z.array(taskScheduleItemSchema).describe('任务分配信息，用于为每个知识点分配相关的知识点材料')
})

export type TaskSchedule = z.infer<typeof taskScheduleSchema>
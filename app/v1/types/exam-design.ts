// 粗略规划考试设计，包括基础题目形式和数量

import z from "zod"
import { Difficulty } from "./knowledge"
import { QuestionFormSchema } from "./question"

// 题目的分数暂时不管，一般来说，选择题、填空题这种都是固定分数的，简答题、计算题这种需要根据知识点权重来确定分数，到时候用另外的工具来处理
export const roughExamDesign = z.object({
  questionTypes: z.array(z.object({
    form: QuestionFormSchema.describe('题目形式'),
    count: z.number().describe('此种类型的题目数量'),
  })),
})
export type RoughExamDesign = z.infer<typeof roughExamDesign>
export type RoughExamDesignItem = z.infer<typeof roughExamDesign>['questionTypes'][number]
// 精化考试设计，包括题目和知识点关联关系, 题目的考察方式（例如计算、证明、文本知识等，但是这仅作为参考，因为实际的题目设计中，可能会有多种方式），综合难度
export const refinedExamDesign = z.object({
  refined: z.array(z.object({
    order: z.number().describe('题目序号'),
    form: QuestionFormSchema.describe('题目形式'),
    kids: z.array(z.string()).describe('题目涉及的知识点'),
    testType: z.string().describe('题目考察方式，例如计算题，证明题，应用题，书面文本知识等，用于进一步明确题目考察方式，并为后续的题目设计提供参考方向'),
    difficulty: z.enum(Difficulty).describe('题目难度，根据所选知识点的难度和题目难度，综合确定题目的难度，例如，一道题中有一个很难的知识点，但是其权重相对其他几个知识点来说很低，那么题目的难度应该降低'),
  })).describe('题目精化信息'),
})
export type RefinedExamDesign = z.infer<typeof refinedExamDesign>
// 定义题目设计项的类型
export type RefinedExamDesignItem = z.infer<typeof refinedExamDesign>['refined'][number];
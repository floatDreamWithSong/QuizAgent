import { KnowledgePoint } from "@/app/tools/knowledge";
import z from "zod";

export const questionForms = [
  "single-choice",
  "multiple-choice",
  "judgment",
  "fill-in-the-blank",
  "short-answer",
] as const;

export type QuestionForm = (typeof questionForms)[number];

export const QuestionFormSchema = z.enum(questionForms);

/**
 * 完整的题目信息，在data中流式返回
 */
export type Question = QuestionUnion & {
  relatedKnowledgePoints: KnowledgePoint[], // 题目涉及的知识点
}

// 根据考试设计，生成具体的题目
const BaseQuestionSchema = z.object({
  order: z.number().describe('题目序号'),
  description: z.string().describe('题干'),
  analysis: z.string().describe('解析'),
})
const ChoiceQuestionSchema = BaseQuestionSchema.extend({
  options: z.array(z.object({
    label: z.string().describe('选项标签'),
    content: z.string().describe('选项内容'),
  })).describe('选项'),
})
export const singleChoiceQuestionSchema = ChoiceQuestionSchema.extend({
  form: z.literal('single-choice'),
  answer: z.string().describe('答案，答案应该与题干相关，并且能够帮助用户理解题干'),
})
export const multipleChoiceQuestionSchema = ChoiceQuestionSchema.extend({
  form: z.literal('multiple-choice'),
  answer: z.array(z.string()).describe('答案'),
})
export const judgmentQuestionSchema = BaseQuestionSchema.extend({
  form: z.literal('judgment'),
  answer: z.boolean().describe('答案'),
})
export const fillInTheBlankQuestionSchema = BaseQuestionSchema.extend({
  form: z.literal('fill-in-the-blank'),
  answer: z.array(z.string()).describe('答案'),
})
export const shortAnswerQuestionSchema = BaseQuestionSchema.extend({
  form: z.literal('short-answer'),
  answer: z.string().describe('答案'),
})

export const QuestionSchema = z.union([
  singleChoiceQuestionSchema,
  multipleChoiceQuestionSchema,
  judgmentQuestionSchema,
  fillInTheBlankQuestionSchema,
  shortAnswerQuestionSchema,
])
export type QuestionUnion = z.infer<typeof QuestionSchema>
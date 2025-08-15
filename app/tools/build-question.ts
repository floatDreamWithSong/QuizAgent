import { tool } from "ai";
import { z } from "zod";
import { QuestionType } from "../types";

// 题目表现：形式为选择题（单选，多选）、判断题、填空题、简答题

export const QuestionTypeSchema = z.enum(Object.values(QuestionType))

const BaseQuestionSchema = z.object({
  question: z.string().describe('the description of the question'),
  analysis: z.string().describe('the analysis of the question'),
});

// 填空题：
export const FillInTheBlankQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal(QuestionType.fillInTheBlank),
  answer: z.array(z.string()).describe('the answer of the blank question'),
});

// 选择题：
const ChoiceQuestionSchema = BaseQuestionSchema.extend({
  options: z.array(z.object({
    label: z.string().describe('the label of the option, normally is A, B, C, D, and more if user specify'),
    content: z.string().describe('the content of the option'),
  })).describe('the options of the multiple choice question'),
});
export const MultipleChoiceQuestionSchema = ChoiceQuestionSchema.extend({
  type: z.literal(QuestionType.multipleChoice),
  answer: z.array(z.string()).describe('the answer of the multiple choice question'),
});
export const SingleChoiceQuestionSchema = ChoiceQuestionSchema.extend({
  type: z.literal(QuestionType.singleChoice),
  answer: z.string().describe('the answer of the single choice question'),
});

// 判断题：
export const JudgmentQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal(QuestionType.judgment),
  answer: z.boolean().describe('the answer of the judgment question'),
});

// 简答题：
export const ShortAnswerQuestionSchema = BaseQuestionSchema.extend({
  type: z.literal(QuestionType.shortAnswer),
  answer: z.string().describe('the answer of the question'),
});

const outputSchema = z.object({
  result: z.string().describe('the result of the question building'),
});

// question-builder的工具，按需求动态提供

export const buildFillInTheBlankQuestion = tool({
  name: 'buildFillInTheBlankQuestion',
  description: 'build a fill in the blank question',
  inputSchema: FillInTheBlankQuestionSchema,
  outputSchema,
});

export const buildMultipleChoiceQuestion = tool({
  name: 'buildMultipleChoiceQuestion',
  description: 'build a multiple choice question',
  inputSchema: MultipleChoiceQuestionSchema,
  outputSchema,
});


export const buildSingleChoiceQuestion = tool({
  name: 'buildSingleChoiceQuestion',
  description: 'build a single choice question',
  inputSchema: SingleChoiceQuestionSchema,
  outputSchema,
});

export const buildJudgmentQuestion = tool({
  name: 'buildJudgmentQuestion',
  description: 'build a judgment question',
  inputSchema: JudgmentQuestionSchema,
  outputSchema,
});

export const buildShortAnswerQuestion = tool({
  name: 'buildShortAnswerQuestion',
  description: 'build a short answer question',
  inputSchema: ShortAnswerQuestionSchema,
  outputSchema
})

export const QuestionBuilingToolSet = {
  buildFillInTheBlankQuestion,
  buildMultipleChoiceQuestion,
  buildSingleChoiceQuestion,
  buildJudgmentQuestion,
  buildShortAnswerQuestion,
}
export const QuestionBuilderSchema = z.union([
  FillInTheBlankQuestionSchema,
  MultipleChoiceQuestionSchema,
  SingleChoiceQuestionSchema,
  JudgmentQuestionSchema,
  ShortAnswerQuestionSchema,
])
export const QuestionBuilderSchemaList = z.object({
  questions: z.array(QuestionBuilderSchema),
})
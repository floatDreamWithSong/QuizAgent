import { tool } from "ai";
import { z } from "zod";

// 题目类型：分为计算型、证明型、文本知识型
// 计算型和证明型非常依赖参考例题进行修改二创，文本知识型则更依赖原来的知识文本进行设计
// 题目表现：形式为选择题、判断题、填空题、简答题
// 试题设计的agent只负责整体的考试大纲设计，不负责具体的题目设计

export const QuestionTypeSchema = z.object({
  type: z.enum(['计算型', '证明型', '文本知识型']).describe('题目类型，决定了参考上下文的设计'),
  form: z.enum(['选择题', '判断题', '填空题', '简答题']).describe('题目表现形式，决定了题目设计的格式'),
})

export type BasicQuestion = z.infer<typeof QuestionTypeSchema>

export const QuestionTypeInputSchema = z.object({
  questionTypeList: z.array(z.object({
    count: z.number().describe('此种类型的题目数量'),
    questionType: QuestionTypeSchema.describe('一种题目类型'),
  })).describe('题目类型列表'),
})

export type QuestionTypeInput = z.infer<typeof QuestionTypeInputSchema>

export const designQuestionTypeForExam = tool({
  name: 'designQuestionTypeForExam',
  description: '规划这次考试的题目类型',
  inputSchema: QuestionTypeInputSchema,
  outputSchema: z.object({
    result: z.string().describe('题目类型规划结果'),
  })
})

export const relateKnowledgePointForQuestionInputSchema = z.object({
  relation: z.array(z.object({
    kids: z.array(z.string()).describe('相关的知识点的id列表'),
    questionOrder: z.number().describe('题目编号'),
  })).describe('题目与知识点的关系列表'),
})

export type RelateKnowledgePointForQuestionInput = z.infer<typeof relateKnowledgePointForQuestionInputSchema>

export const relateKnowledgePointForQuestion = tool({
  name: 'relateKnowledgePointForQuestion',
  description: '根据题目与知识点的关系列表，通过填写每一道题目要考察的几种知识点，将题目与知识点进行关联',
  inputSchema: relateKnowledgePointForQuestionInputSchema,
  outputSchema: z.object({
    result: z.string().describe('题目与知识点关联结果'),
  })
})

export const ExamDesignToolSet = {
  designQuestionTypeForExam,
  relateKnowledgePointForQuestion,
}

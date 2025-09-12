import { tool } from "ai";
import { z } from "zod";
import { refinedExamDesign, roughExamDesign } from "../types/exam-design";

export const roughDesignExam = tool({
  name: 'roughDesignExam',
  description: '生成一份考试设计，给出题目类型、题目数量',
  inputSchema: roughExamDesign,
  outputSchema: z.object({
    result: z.string().describe('执行结果'),
  }),
})

export const refinedDesignExam = tool({
  name: 'refinedDesignExam',
  description: '根据之前的考试设计和参考试卷，结合已有的知识点信息，精化试题的设计方案',
  inputSchema: refinedExamDesign.extend({
    referencePaper: z.string().optional()
  .describe('可选择上传参考试卷的内容')}),
  outputSchema: z.object({
    result: z.string().describe('精化执行结果'),
  }),
})

export const ExamDesignToolSet = {
  roughDesignExam,
  refinedDesignExam,
}
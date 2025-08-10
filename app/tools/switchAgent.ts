import { tool } from "ai";
import { z } from "zod";

export const switchToExamDesigner = tool({
  name: 'switchToExamDesigner',
  description: 'switch from knowledge-analyst to exam-designer, before switch, you should create the knowledge entity first, and then call this tool',
  inputSchema: z.object({
  }),
  outputSchema: z.object({
    result: z.string().describe('if success, return "success", otherwise return "failed" and the reason'),
  }),
}) // 需要用户确认，实际是通过客户端切换 api 路由，而不是通过工具切换

export const switchToQuestionBuilder = tool({
  name: 'switchToQuestionBuilder',
  description: 'switch from exam-designer to question-builder, before switch, you should already designed a complete exam question plan, and then call this tool',
  inputSchema: z.object({
  }),
  outputSchema: z.object({
    result: z.string().describe('if success, return "success", otherwise return "failed" and the reason'),
  }),
}) // 当用户确认后，后端根据知识点反向索引到题目，并根据知识点描述进行rag召回，检索知识、例题，最终生成题目
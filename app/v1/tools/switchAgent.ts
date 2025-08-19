import { tool } from "ai";
import { z } from "zod";

export const startExamDesign = tool({
  name: 'startExamDesign',
  description: '切换到考卷设计阶段，当确认好知识实体后，你将调用这个工具，开始设计考卷',
  inputSchema: z.object({
  }),
  outputSchema: z.object({
    result: z.string().describe('if user confirmed and tool call successfully executed, return "success", otherwise return "failed" and the reason'),
  }),
}) 

export const startQuestionGeneration = tool({
  name: 'startQuestionGeneration',
  description: '切换到试题生成阶段，当确认好设计的大纲后，你将调用这个工具，开始生成试题',
  inputSchema: z.object({
  }),
  outputSchema: z.object({
    result: z.string().describe('if user confirmed and tool call successfully executed, return "success", otherwise return "failed" and the reason'),
  }),
}) 

export const SwitchAgentToolSet = {
  startExamDesign,
  startQuestionGeneration,
}
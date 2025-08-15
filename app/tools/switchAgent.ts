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
}) 

export const switchToTaskScheduler = tool({
  name: 'switchToTaskScheduler',
  description: 'switch from exam-designer to task-scheduler, before switch, you should already designed a complete exam question plan, and then call this tool',
  inputSchema: z.object({
  }),
  outputSchema: z.object({
    result: z.string().describe('if success, return "success", otherwise return "failed" and the reason'),
  }),
}) 

export const SwitchAgentToolSet = {
  switchToExamDesigner,
  switchToTaskScheduler,
}
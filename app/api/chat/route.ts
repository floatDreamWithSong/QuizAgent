import { streamText, UIMessage, convertToModelMessages, stepCountIs } from 'ai';
import { llmRegistry } from '@/app/models';
import { getFileSession } from "@/app/api/session/file";
import { NextResponse } from "next/server";
import { KnowledgePlannerSystemPrompt } from '@/app/prompts';
import { switchToExamDesigner, switchToQuestionBuilder } from '@/app/tools/switchAgent';
import { AvaliableAgent, WorkflowStage } from '@/app/types';
import { createKnowledgeEntity, extendKnowledgeEntity } from '@/app/tools/knowledge';
import { ExamDesignerSystemPrompt } from '@/app/prompts/exam-designer';
import { designQuestionTypeForExam, relateKnowledgePointForQuestion } from '@/app/tools/exam-design';

export async function POST(req: Request) {
  const { messages, fileSessionIds, agentName, workflowStage }: { messages: UIMessage[], fileSessionIds?: string[], agentName?: AvaliableAgent, workflowStage?: WorkflowStage } = await req.json();
  console.log('agentName', agentName);
  console.log('workflowStage', workflowStage);
  const modelMessages = convertToModelMessages(messages)

  if (agentName === 'knowledge-analyst') {
    // planner阶段，知识点提取agent可以解析文档
    if (fileSessionIds) {
      const fileSessions = await Promise.all(
        fileSessionIds.map(fileSessionId => getFileSession(fileSessionId))
      )
      if (fileSessions.some(fileSession => !fileSession)) {
        return NextResponse.json({ error: 'File session not found' }, { status: 404 })
      }
      fileSessions.forEach(fileSession => {
        modelMessages.push({
          role: 'user',
          content: `## 文件名: ${fileSession?.filename}\n\n## 文件内容: ${fileSession?.markdown}`
        })
      })
    }
    
    const result = streamText({
      model: llmRegistry.languageModel('planner:knowledge-analyzer'),
      messages: modelMessages,
      system: KnowledgePlannerSystemPrompt,
      tools: {
        switchToExamDesigner,
        createKnowledgeEntity,
      },
      // toolChoice: workflowStage === WorkflowStage.extractingKnowledgePoints ? {
      //   type: 'tool',
      //   toolName: 'createKnowledgeEntity',
      // } : workflowStage === WorkflowStage.createdKnowledgeEntity ? {
      //   type: 'tool',
      //   toolName: 'switchToExamDesigner',
      // } : undefined,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse();
  }
  if(agentName === 'exam-designer'){
    const result = streamText({
      model: llmRegistry.languageModel('planner:question-designer'),
      messages: modelMessages,
      system: ExamDesignerSystemPrompt,
      tools: {
        switchToQuestionBuilder,
        extendKnowledgeEntity,
        designQuestionTypeForExam,
        relateKnowledgePointForQuestion
      },
      // toolChoice: workflowStage === WorkflowStage.designedKnowledgePlan ? {
      //   type: 'tool',
      //   toolName: 'extendKnowledgeEntity',
      // } : undefined,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse();
  }
  if(agentName === 'question-builder'){
    const result = streamText({
      model: llmRegistry.languageModel('executor:question-builder'),
      messages: modelMessages,
      system: KnowledgePlannerSystemPrompt,
    });
    return result.toUIMessageStreamResponse();
  }
  return NextResponse.json({ error: `Invalid agent name ${agentName}` }, { status: 400 })
}
import { streamText, UIMessage, convertToModelMessages, tool, stepCountIs } from 'ai';
import { llmRegistry } from '@/app/models';
import { getFileSession } from "../session/file";
import { NextResponse } from "next/server";
import { KnowledgePlannerSystemPrompt } from '@/app/prompts';

export async function POST(req: Request) {
  const { messages, fileSessionIds }: { messages: UIMessage[], fileSessionIds?: string[] } = await req.json();
  const modelMessages = convertToModelMessages(messages)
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
    stopWhen: stepCountIs(20),
  });

  return result.toUIMessageStreamResponse();
}
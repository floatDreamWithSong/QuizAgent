import { llmRegistry } from "@/app/v1/models";
import { convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse, stepCountIs, streamText } from "ai";
import { PostAgentRequestBody } from "@/app/v1/types/api";
import { ProcessedFileRow, supabase } from "@/app/lib/supabase";
import { KnowledgePlannerSystemPrompt } from "@/app/v1/prompts/planner";
import { startExamDesign, startQuestionGeneration } from "@/app/v1/tools/switchAgent";
import { createKnowledgeEntity, extendKnowledgeEntity } from "@/app/v1/tools/knowledge";
import { ExamDesignerSystemPrompt } from "@/app/v1/prompts/exam-designer";
import { roughDesignExam, refinedDesignExam } from "@/app/v1/tools/exam-design";
import { createQuestionStream } from "./questionStream";

export async function POST(req: Request) {
  const { messages: uiMessages, agentName, fileHashIds, knowledgePoints, refinedExamDesign,referencePaper }: PostAgentRequestBody = await req.json();
  const modelMessages = convertToModelMessages(uiMessages)
  if (agentName === 'knowledge-analyst') {
    if (fileHashIds) {
      const { data: files, error } = await supabase
        .from('processed_files')
        .select('*')
        .in('file_hash_id', fileHashIds)
      if (error) {
        return Response.json({
          success: false,
          msg: 'get files error',
        })
      }
      files.forEach((file: ProcessedFileRow) => {
        modelMessages.push({
          role: 'user',
          content: `## 文件名: ${file.filename}\n\n## 文件内容: ${file.markdown}`
        })
      })
      if (files.length === 0) {
        console.warn('no files found')
      }
    }

    const result = streamText({
      model: llmRegistry.languageModel('planner:knowledge-analyzer'),
      messages: modelMessages,
      system: KnowledgePlannerSystemPrompt,
      tools: {
        startExamDesign,
        createKnowledgeEntity,
      },
      toolChoice: 'auto',
      maxRetries: 3,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse()
    // const startStream = createUIMessageStream({
    //   execute: async ({ writer }) => {
    //     writer.merge(result.toUIMessageStream({
    //       originalMessages: uiMessages,
    //     }))
    //   },
    // })
    // return createUIMessageStreamResponse({ stream: startStream });
  } else if (agentName === 'exam-designer') {
    // 如果有参考试卷内容，添加到消息中
    if (referencePaper) {
      modelMessages.push({
        role: 'user',
        content: `## 参考试卷内容:\n\n${referencePaper}`
      });
    }

    const result = streamText({
      model: llmRegistry.languageModel('planner:question-designer'),
      messages: modelMessages,
      system: ExamDesignerSystemPrompt,
      tools: {
        startQuestionGeneration,
        extendKnowledgeEntity,
        roughDesignExam,
        refinedDesignExam
      },
      toolChoice: 'auto',
      maxRetries: 3,
      stopWhen: stepCountIs(20),
    });
    return result.toUIMessageStreamResponse()
    // const startStream = createUIMessageStream({
    //   execute: async ({ writer }) => {
    //     writer.merge(result.toUIMessageStream({
    //       originalMessages: uiMessages,
    //     }))
    //   },
    // })
    // return createUIMessageStreamResponse({ stream: startStream });
  } else if (agentName === 'task-scheduler') {
    if (!knowledgePoints || !refinedExamDesign || refinedExamDesign.length === 0 || knowledgePoints.length === 0) {
      return Response.json({
        success: false,
        msg: 'knowledgePoints and refinedExamDesign are required',
      }, { status: 400 })
    }

    const startStream = createUIMessageStream({
      originalMessages: uiMessages,
      execute: async ({ writer }) => {
        writer.merge(await createQuestionStream({ knowledgePoints, refinedExamDesign, messages: uiMessages }))
      },
    })
    return createUIMessageStreamResponse({ stream: startStream })
  }
  return Response.json({
    success: false,
    msg: 'agent not found',
  }, { status: 400 })
}
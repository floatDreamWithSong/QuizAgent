import HumanConfirm from "./HumanConfirm";
import { PostAgentRequestBody, UIMessageV1 } from "../../types/api";
import { AvaliableAgent, KnowledgePoint } from "@/app/v1/types";
import { AvaliableToolName } from "@/app/v1/tools";
import { getChatSessionData, mergeChatSessionData } from "../../store";
import {
  RefinedExamDesignItem,
  RoughExamDesignItem,
} from "../../types/exam-design";
import UploadConfirm from "@/app/v1/components/toolcall/UploadConfirm";
import {useReferenceFile} from "@/app/v1/utils/referenceFile";

export type ToolResultHandler = (args: {
  toolCallId: string;
  tool: AvaliableToolName;
  result: string;
  agentName: AvaliableAgent;
  referencePaper?: string|null; // 参考试卷的markdown内容
  bodyOptions?: Partial<
    Record<keyof PostAgentRequestBody, boolean | undefined>
  >;
}) => unknown;

export default function HandleToolCallDialog({
  message,
  handleToolResult,
  yoloMode,
  sessionId,
}: {
  message: UIMessageV1;
  handleToolResult: ToolResultHandler;
  yoloMode: boolean;
  sessionId: string;
}) {
  const {addReferenceFile} = useReferenceFile();

  return (
    <div key={`${message.id}-tool-call-dialog`}>
      {message.parts
        .filter((part) => part.type.startsWith("tool-"))
        .map((part, i) => {
          switch (part.type) {
            case "tool-startExamDesign":
              return (
                <HumanConfirm
                  isOpen={part.state === "input-available"}
                  yoloMode={yoloMode}
                  onConfirm={() => {
                    console.log('调用startExamDesign')
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "startExamDesign",
                      result: "success",
                      agentName: "exam-designer",
                    });
                  }}
                  onReject={(reason) => {
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "startExamDesign",
                      result: `user-declined: ${reason}`,
                      agentName: "knowledge-analyst",
                    });
                  }}
                  description="是否进入考卷设计？"
                  key={`${message.id}-${i}-${part.type}`}
                />
              );
            case "tool-startQuestionGeneration":
              return (
                <HumanConfirm
                  yoloMode={yoloMode}
                  isOpen={part.state === "input-available"}
                  onConfirm={() => {
                    console.log('调用startQuestionGeneration')
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "startQuestionGeneration",
                      result: "success",
                      agentName: "task-scheduler",
                      bodyOptions: {
                        knowledgePoints: true,
                        refinedExamDesign: true,
                      },
                    });
                  }}
                  onReject={(reason) => {
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "startQuestionGeneration",
                      result: `user-declined: ${reason}`,
                      agentName: "exam-designer",
                    });
                  }}
                  description="是否进入任务调度阶段？"
                  key={`${message.id}-${i}-${part.type}`}
                />
              );
            case "tool-createKnowledgeEntity":
              return (
                <HumanConfirm
                  isOpen={part.state === "input-available"}
                  yoloMode={yoloMode}
                  onConfirm={async () => {
                    await mergeChatSessionData(sessionId, {
                      knowledgePoints: part.input
                        ?.knowledgePoints as KnowledgePoint[],
                    });
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "createKnowledgeEntity",
                      result: "success",
                      agentName: "knowledge-analyst",
                    });
                  }}
                  onReject={(reason) => {
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "createKnowledgeEntity",
                      result: `user-declined: ${reason}`,
                      agentName: "knowledge-analyst",
                    });
                  }}
                  description="创建知识点如下："
                  key={`${message.id}-${i}-${part.type}`}
                />
              );
            case "tool-extendKnowledgeEntity":
              return (
                <HumanConfirm
                  isOpen={part.state === "input-available"}
                  yoloMode={yoloMode}
                  onConfirm={async () => {
                    const data = await getChatSessionData(sessionId);
                    if (!data) {
                      console.warn(
                        `[extendKnowledgeEntity] No data found for session ${sessionId}`
                      );
                      return;
                    }
                    mergeChatSessionData(sessionId, {
                      knowledgePoints: data.knowledgePoints?.map((k) => {
                        const extendKnowledgeEntity =
                          part.input?.knowledgePoints?.find(
                            (ekp) => ekp?.kid === k.kid
                          );
                        if (extendKnowledgeEntity) {
                          return {
                            ...k,
                            ...extendKnowledgeEntity,
                          };
                        }
                        console.warn(
                          `[extendKnowledgeEntity] No extend knowledge point found for kid ${k.kid}`
                        );
                        return k;
                      }),
                    });

                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "extendKnowledgeEntity",
                      result: "success",
                      agentName: "exam-designer",
                    });
                  }}
                  onReject={(reason) => {
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "extendKnowledgeEntity",
                      result: `user-declined: ${reason}`,
                      agentName: "exam-designer",
                    });
                  }}
                  description="扩展知识点如下："
                  key={`${message.id}-${i}-${part.type}`}
                />
              );
            case "tool-roughDesignExam":
              return (
                  <UploadConfirm
                    isOpen={part.state === "input-available" }
                    yoloMode={yoloMode}
                    onUpload={async (file)=> {
                      await addReferenceFile(sessionId, file);
                      }
                    }
                    onConfirm={async () => {
                      const sessionData = await getChatSessionData(sessionId);
                      const referencePaper = sessionData?.referencePaper;

                      await mergeChatSessionData(sessionId, {
                        roughDesignExam: part.input
                          ?.questionTypes as RoughExamDesignItem[],
                      });
                      handleToolResult({
                        toolCallId: part.toolCallId,
                        tool: "roughDesignExam",
                        result: "success",
                        agentName: "exam-designer",
                        referencePaper: referencePaper || null,
                      });
                    }}
                    onReject={(reason) => {
                      handleToolResult({
                        toolCallId: part.toolCallId,
                        tool: "roughDesignExam",
                        result: `user-declined: ${reason}`,
                        agentName: "exam-designer",
                        referencePaper: null,
                      });
                    }}
                    description="设计考卷如下："
                    key={`${message.id}-${i}-${part.type}`}
                  />
              );
            case "tool-refinedDesignExam":
              return (
                <HumanConfirm
                  isOpen={part.state === "input-available"}
                  yoloMode={yoloMode}
                  onConfirm={async () => {
                    const sessionData = await getChatSessionData(sessionId);
                    const referencePaper = sessionData?.referencePaper;
                    await mergeChatSessionData(sessionId, {
                      refinedExamDesign: part.input
                        ?.refined as RefinedExamDesignItem[],
                    });
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "refinedDesignExam",
                      result: "success",
                      agentName: "exam-designer",
                      referencePaper: referencePaper || null,
                    });
                  }}
                  onReject={(reason) => {
                    handleToolResult({
                      toolCallId: part.toolCallId,
                      tool: "refinedDesignExam",
                      result: `user-declined: ${reason}`,
                      agentName: "exam-designer",
                    });
                  }}
                  description="设计考卷如下："
                  key={`${message.id}-${i}-${part.type}`}
                />
              );
            default:
              return (
                <div key={`${message.id}-${i}-${part.type}`}>
                  {JSON.stringify(part, null, 2)}
                </div>
              );
          }
        })}
    </div>
  );
}
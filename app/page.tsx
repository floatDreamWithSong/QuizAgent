"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, DeepPartial } from "ai";
import { useRef, useState, useEffect } from "react";
import { z } from "zod";
import FileUpload from "./components/FileUpload";
import FileStatus from "./components/FileStatus";
import AnimatedMarkdown from "./components/AnimatedMarkdown";
import {
  AvaliabelRadioResult,
  AvaliableAgent,
  AvaliableToolType,
  WorkflowStage,
} from "./types";
import ErrorLine from "./components/ErrorLine";
import HumanConfirm from "./components/HumanConfirm";
import SchemaDisplay from "./components/SchemaDisplay";
import KnowledgePointDisplay from "./components/KnowledgePointDisplay";
import FollowUpInput from "./components/FollowUpInput";
import {
  createKnowledgeEntityInputSchema,
  extendKnowledgeEntityInputSchema,
} from "./tools/knowledge";
import {
  createKnowledgeEntityAction,
  extendKnowledgeEntityAction,
} from "./actions/knowledge";
import {
  QuestionTypeInputSchema,
  relateKnowledgePointForQuestionInputSchema,
  QuestionTypeInput,
} from "./tools/exam-design";
import {
  createQuestionDesignForExamAction,
  relateKnowledgePointForQuestionAction,
} from "./actions/exam-design";
import ExamDesignDisplay from "./components/ExamDesignDisplay";
import EnhancedExamRelationDisplay from "./components/EnhancedExamRelationDisplay";
import { UploadedFile } from "./types";
import { BasicKnowledgePoint, ExtendedKnowledgePoint } from "./tools/knowledge";
import { QuestionBuilderSchema } from "./tools/build-question";
import QuestionDisplay from "./components/QuestionDisplay";

export default function Chat() {
  let chatSessionId = useRef(crypto.randomUUID()).current;
  const [agentName, setAgentName] =
    useState<AvaliableAgent>("knowledge-analyst");
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>(
    WorkflowStage.extractingKnowledgePoints
  );
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [autoScroll, setAutoScroll] = useState<boolean>(true); // 控制是否自动滚动追踪输出
  const chatContainerRef = useRef<HTMLDivElement>(null); // 聊天容器引用
  const [userScrolledUp, setUserScrolledUp] = useState<boolean>(false); // 检测用户是否手动向上滚动
  const [sessionStarted, setSessionStarted] = useState<boolean>(false); // 会话是否已开始

  // 前端状态管理
  const [createdKnowledgePoints, setCreatedKnowledgePoints] = useState<
    BasicKnowledgePoint[]
  >([]);
  const [extendedKnowledgePoints, setExtendedKnowledgePoints] = useState<
    ExtendedKnowledgePoint[]
  >([]);
  const [questionTypeDesign, setQuestionTypeDesign] =
    useState<QuestionTypeInput | null>(null);

  const { messages, sendMessage, status, stop, addToolResult, setMessages } =
    useChat({
      dataPartSchemas: {
        "data-question": QuestionBuilderSchema,
      },
      transport: new DefaultChatTransport({
        api: "/api/chat",

        body: {
          sessionId: chatSessionId,
        },
      }),
      experimental_throttle: 100,
    });

  // 检测用户滚动行为
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const container = chatContainerRef.current;
    const isAtBottom =
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - 1000;
    setUserScrolledUp(!isAtBottom);
  };

  // 自动滚动到底部的逻辑
  useEffect(() => {
    if (autoScroll && !userScrolledUp && chatContainerRef.current) {
      const container = chatContainerRef.current;
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, autoScroll, userScrolledUp]);

  // 当重新启用自动滚动时，滚动到底部
  useEffect(() => {
    if (autoScroll && chatContainerRef.current) {
      const container = chatContainerRef.current;
      container.scrollTop = container.scrollHeight;
      setUserScrolledUp(false);
    }
  }, [autoScroll]);

  const handleFileUploaded = (sessionId: string, fileName: string) => {
    const newFile: UploadedFile = {
      sessionId,
      fileName,
      uploadedAt: new Date(),
    };
    setUploadedFiles((prev) => [...prev, newFile]);
  };

  const handleStart = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (canSendMessage) {
      setSessionStarted(true); // 标记会话已开始
      sendMessage(undefined, {
        body: {
          fileSessionIds:
            uploadedFiles.length > 0
              ? uploadedFiles.map((file) => file.sessionId)
              : undefined,
          agentName: "knowledge-analyst",
          workflowStage: WorkflowStage.extractingKnowledgePoints,
        },
      });
    }
  };

  const handleRemoveFile = (sessionId: string) => {
    setUploadedFiles((prev) =>
      prev.filter((file) => file.sessionId !== sessionId)
    );
  };

  const handleResetSession = () => {
    chatSessionId = crypto.randomUUID();
    setSessionStarted(false);
    setUploadedFiles([]);
    setAgentName("knowledge-analyst");
    setWorkflowStage(WorkflowStage.extractingKnowledgePoints);
    setMessages([]);
    // 重置前端状态
    setCreatedKnowledgePoints([]);
    setExtendedKnowledgePoints([]);
    setQuestionTypeDesign(null);
  };

  const handleFollowUpSend = (message: string) => {
    sendMessage(
      { text: message },
      {
        body: {
          agentName,
          workflowStage,
        },
      }
    );
  };

  const canSendMessage = uploadedFiles.length > 0;

  return (
    <div className="flex h-screen">
      {/* 左侧：AI输出区域 */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto space-y-4"
          onScroll={handleScroll}
          style={{
            scrollBehavior: autoScroll && !userScrolledUp ? "smooth" : "auto",
            scrollbarWidth: "thin",
          }}
        >
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <p className="text-lg mb-2">欢迎使用AI助手</p>
                <p className="text-sm">上传文件并点击开始工作来开始对话</p>
              </div>
            </div>
          )}

          {/* 聊天消息 */}
          {messages.map((message, messageIndex) => {
            const isLastMessage = messageIndex === messages.length - 1;
            const isAssistantMessage = message.role === "assistant";

            return (
              <div key={message.id} className="whitespace-pre-wrap">
                {message.parts.map((part, i) => {
                  const isLastTextPart =
                    i === message.parts.length - 1 && part.type === "text";
                  const shouldShowFollowUp =
                    isLastMessage &&
                    isAssistantMessage &&
                    isLastTextPart &&
                    sessionStarted &&
                    status === "ready";

                  switch (part.type) {
                    case "text":
                      if (part.text.trim() === "") {
                        return null;
                      }
                      return (
                        <div key={`${message.id}-${i}`}>
                          <div className="ml-4">
                            <AnimatedMarkdown stream={part.text} />
                          </div>
                          {shouldShowFollowUp && (
                            <div className="ml-4 mt-4">
                              <FollowUpInput
                                placeholder="继续提问或提供指导..."
                                disabled={status !== "ready"}
                                onSend={handleFollowUpSend}
                              />
                            </div>
                          )}
                        </div>
                      );
                    case "reasoning":
                      return (
                        <div
                          className="italic bg-gray-500/30 ml-4 p-2 rounded"
                          key={`${message.id}-${i}`}
                        >
                          {part.text}
                        </div>
                      );
                    case "tool-switchToExamDesigner" satisfies AvaliableToolType:
                      if (part.state === "output-error") {
                        return (
                          <ErrorLine
                            key={`${message.id}-${i}`}
                            error={"切换失败"}
                          />
                        );
                      }
                      if (part.state === "input-available") {
                        return (
                          <HumanConfirm
                            key={`${message.id}-${i}`}
                            title="是否进入考卷设计？"
                            confirmText="是"
                            rejectText="否"
                            onConfirm={async () => {
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "switchToExamDesigner",
                                output:
                                  "success" satisfies AvaliabelRadioResult,
                              });
                              setAgentName("exam-designer");
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.createdKnowledgeEntity,
                                },
                              });
                            }}
                            onReject={async (reason: string) => {
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "switchToExamDesigner",
                                output: `user-declined: ${reason}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "knowledge-analyst",
                                  workflowStage:
                                    WorkflowStage.extractingKnowledgePoints,
                                },
                              });
                            }}
                          >
                            <div className="ml-4">
                              <div className="bg-blue-500/30 p-2 rounded">
                                是否进入考卷设计？
                              </div>
                            </div>
                          </HumanConfirm>
                        );
                      }

                    case "tool-createKnowledgeEntity" satisfies AvaliableToolType:
                      return (
                        <HumanConfirm
                          key={`${message.id}-${i}`}
                          title="创建知识点如下："
                          confirmText="创建"
                          rejectText="拒绝"
                          canOperate={part.state === "input-available"}
                          onConfirm={async () => {
                            // 调用server 创建知识点
                            const { success, data, error } =
                              createKnowledgeEntityInputSchema.safeParse(
                                part.input
                              );
                            if (!success) {
                              console.error(
                                "[createKnowledgeEntity] Invalid input:",
                                error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "createKnowledgeEntity",
                                output: `failed: ${error}`,
                              });
                              sendMessage(void 0, {
                                body: {
                                  agentName: "knowledge-analyst",
                                  workflowStage:
                                    WorkflowStage.extractingKnowledgePoints,
                                },
                              });
                              return;
                            }
                            const result = await createKnowledgeEntityAction(
                              chatSessionId,
                              data.knowledgePoints
                            );
                            if (!result.success) {
                              console.error(
                                "[createKnowledgeEntity] Failed to create knowledge entity:",
                                result.error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "createKnowledgeEntity",
                                output: `failed: ${result.error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "knowledge-analyst",
                                  workflowStage:
                                    WorkflowStage.extractingKnowledgePoints,
                                },
                              });
                              return;
                            }
                            console.log(
                              "[createKnowledgeEntity] Successfully created knowledge entity:",
                              result.data
                            );
                            // 保存创建的知识点到前端状态
                            setCreatedKnowledgePoints(data.knowledgePoints);
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "createKnowledgeEntity",
                              output: `success: ${JSON.stringify(result.data)}`,
                            });
                            setWorkflowStage(
                              WorkflowStage.createdKnowledgeEntity
                            );
                            sendMessage(undefined, {
                              body: {
                                agentName: "knowledge-analyst",
                                workflowStage:
                                  WorkflowStage.createdKnowledgeEntity,
                              },
                            });
                          }}
                          onReject={async (reason) => {
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "createKnowledgeEntity",
                              output: `decline: ${reason}`,
                            });
                            sendMessage(undefined, {
                              body: {
                                agentName: "knowledge-analyst",
                                workflowStage:
                                  WorkflowStage.extractingKnowledgePoints,
                              },
                            });
                          }}
                        >
                          <KnowledgePointDisplay
                            data={part.input}
                            type="create"
                          />
                        </HumanConfirm>
                      );

                    case "tool-extendKnowledgeEntity" satisfies AvaliableToolType:
                      if (part.state === "output-error") {
                        return (
                          <ErrorLine
                            key={`${message.id}-${i}`}
                            error="扩展知识点失败"
                          />
                        );
                      }
                      return (
                        <HumanConfirm
                          key={`${message.id}-${i}`}
                          title="扩展知识点考察设计："
                          confirmText="应用设计"
                          rejectText="拒绝设计"
                          confirmButtonClass="bg-purple-500 hover:bg-purple-600"
                          rejectButtonClass="bg-red-500 hover:bg-red-600"
                          reasonPlaceholder="拒绝原因（可选）"
                          canOperate={part.state === "input-available"}
                          onConfirm={async () => {
                            // 调用server 扩展知识点
                            const { success, data, error } =
                              extendKnowledgeEntityInputSchema.safeParse(
                                part.input
                              );
                            if (!success) {
                              console.error(
                                "[extendKnowledgeEntity] Invalid input:",
                                error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "extendKnowledgeEntity",
                                output: `failed: ${error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.createdKnowledgeEntity,
                                },
                              });
                              return;
                            }
                            const result = await extendKnowledgeEntityAction(
                              chatSessionId,
                              data.knowledgePoints
                            );
                            if (!result.success) {
                              console.error(
                                "[extendKnowledgeEntity] Failed to extend knowledge entity:",
                                result.error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "extendKnowledgeEntity",
                                output: `failed: ${result.error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.createdKnowledgeEntity,
                                },
                              });
                              return;
                            }
                            console.log(
                              "[extendKnowledgeEntity] Successfully extended knowledge entity:",
                              result.data
                            );
                            // 保存扩展的知识点到前端状态
                            setExtendedKnowledgePoints(data.knowledgePoints);
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "extendKnowledgeEntity",
                              output: `success: ${JSON.stringify(result.data)}`,
                            });
                            setWorkflowStage(
                              WorkflowStage.designedKnowledgePlan
                            );
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage:
                                  WorkflowStage.designedKnowledgePlan,
                              },
                            });
                          }}
                          onReject={async (reason) => {
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "extendKnowledgeEntity",
                              output: `decline: ${reason}`,
                            });
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage:
                                  WorkflowStage.createdKnowledgeEntity,
                              },
                            });
                          }}
                        >
                          <SchemaDisplay data={part.input} />
                          <KnowledgePointDisplay
                            data={part.input}
                            type="extend"
                          />
                        </HumanConfirm>
                      );

                    case "tool-designQuestionTypeForExam" satisfies AvaliableToolType:
                      if (part.state === "output-error") {
                        return (
                          <ErrorLine
                            key={`${message.id}-${i}`}
                            error="题型设计失败"
                          />
                        );
                      }
                      return (
                        <HumanConfirm
                          key={`${message.id}-${i}`}
                          title="考试题型设计如下："
                          confirmText="确认设计"
                          rejectText="拒绝设计"
                          confirmButtonClass="bg-blue-500 hover:bg-blue-600"
                          rejectButtonClass="bg-red-500 hover:bg-red-600"
                          reasonPlaceholder="拒绝原因（可选）"
                          canOperate={part.state === "input-available"}
                          onConfirm={async () => {
                            // 调用server 创建题型设计
                            const { success, data, error } =
                              QuestionTypeInputSchema.safeParse(part.input);
                            if (!success) {
                              console.error(
                                "[designQuestionTypeForExam] Invalid input:",
                                error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "designQuestionTypeForExam",
                                output: `failed: ${error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.designedKnowledgePlan,
                                },
                              });
                              return;
                            }
                            const result =
                              await createQuestionDesignForExamAction(
                                chatSessionId,
                                data
                              );
                            if (!result.success) {
                              console.error(
                                "[designQuestionTypeForExam] Failed to create question design:",
                                result.error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "designQuestionTypeForExam",
                                output: `failed: ${result.error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.designedKnowledgePlan,
                                },
                              });
                              return;
                            }
                            console.log(
                              "[designQuestionTypeForExam] Successfully created question design:",
                              result.data
                            );
                            // 保存题型设计到前端状态
                            setQuestionTypeDesign(data);
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "designQuestionTypeForExam",
                              output: `success: ${JSON.stringify(result.data)}`,
                            });
                            setWorkflowStage(
                              WorkflowStage.designedQuestionTypes
                            );
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage:
                                  WorkflowStage.designedQuestionTypes,
                              },
                            });
                          }}
                          onReject={async (reason) => {
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "designQuestionTypeForExam",
                              output: `decline: ${reason}`,
                            });
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage:
                                  WorkflowStage.designedKnowledgePlan,
                              },
                            });
                          }}
                        >
                          <ExamDesignDisplay data={part.input} />
                        </HumanConfirm>
                      );

                    case "tool-relateKnowledgePointForQuestion" satisfies AvaliableToolType:
                      if (part.state === "output-error") {
                        return (
                          <ErrorLine
                            key={`${message.id}-${i}`}
                            error="知识点关联失败"
                          />
                        );
                      }
                      return (
                        <HumanConfirm
                          key={`${message.id}-${i}`}
                          title="题目知识点关联设计如下："
                          confirmText="确认关联"
                          rejectText="拒绝关联"
                          confirmButtonClass="bg-purple-500 hover:bg-purple-600"
                          rejectButtonClass="bg-red-500 hover:bg-red-600"
                          reasonPlaceholder="拒绝原因（可选）"
                          canOperate={part.state === "input-available"}
                          onConfirm={async () => {
                            // 调用server 创建知识点关联
                            const { success, data, error } =
                              relateKnowledgePointForQuestionInputSchema.safeParse(
                                part.input
                              );
                            if (!success) {
                              console.error(
                                "[relateKnowledgePointForQuestion] Invalid input:",
                                error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "relateKnowledgePointForQuestion",
                                output: `failed: ${error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.designedQuestionTypes,
                                },
                              });
                              return;
                            }
                            const result =
                              await relateKnowledgePointForQuestionAction(
                                chatSessionId,
                                data
                              );
                            if (!result.success) {
                              console.error(
                                "[relateKnowledgePointForQuestion] Failed to create knowledge relations:",
                                result.error
                              );
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "relateKnowledgePointForQuestion",
                                output: `failed: ${result.error}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage:
                                    WorkflowStage.designedQuestionTypes,
                                },
                              });
                              return;
                            }
                            console.log(
                              "[relateKnowledgePointForQuestion] Successfully created knowledge relations:",
                              result.data
                            );
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "relateKnowledgePointForQuestion",
                              output: `success: ${JSON.stringify(result.data)}`,
                            });
                            setWorkflowStage(WorkflowStage.designedExam);
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage: WorkflowStage.designedExam,
                              },
                            });
                          }}
                          onReject={async (reason) => {
                            await addToolResult({
                              toolCallId: part.toolCallId,
                              tool: "relateKnowledgePointForQuestion",
                              output: `decline: ${reason}`,
                            });
                            sendMessage(undefined, {
                              body: {
                                agentName: "exam-designer",
                                workflowStage:
                                  WorkflowStage.designedQuestionTypes,
                              },
                            });
                          }}
                        >
                          <EnhancedExamRelationDisplay
                            relationData={
                              part.input as DeepPartial<
                                z.infer<
                                  typeof relateKnowledgePointForQuestionInputSchema
                                >
                              >
                            }
                            questionTypeDesign={questionTypeDesign}
                            knowledgePoints={createdKnowledgePoints}
                            extendedKnowledgePoints={extendedKnowledgePoints}
                          />
                        </HumanConfirm>
                      );
                    case "tool-switchToTaskScheduler" satisfies AvaliableToolType:
                      if (part.state === "output-error") {
                        return (
                          <ErrorLine
                            key={`${message.id}-${i}`}
                            error={"切换失败"}
                          />
                        );
                      }
                      if (part.state === "input-available") {
                        return (
                          <HumanConfirm
                            key={`${message.id}-${i}`}
                            title="切换到任务调度阶段"
                            confirmText="确认切换"
                            rejectText="拒绝切换"
                            confirmButtonClass="bg-blue-500 hover:bg-blue-600"
                            rejectButtonClass="bg-red-500 hover:bg-red-600"
                            reasonPlaceholder="拒绝原因（可选）"
                            onConfirm={async () => {
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "switchToTaskScheduler",
                                output: `success`,
                              });
                              setWorkflowStage(WorkflowStage.buildedQuestion);
                              setAgentName("task-scheduler");
                              sendMessage(undefined, {
                                body: {
                                  agentName: "task-scheduler",
                                  workflowStage: WorkflowStage.buildedQuestion,
                                },
                              });
                            }}
                            onReject={async (reason) => {
                              await addToolResult({
                                toolCallId: part.toolCallId,
                                tool: "switchToTaskScheduler",
                                output: `decline: ${reason}`,
                              });
                              sendMessage(undefined, {
                                body: {
                                  agentName: "exam-designer",
                                  workflowStage: WorkflowStage.designedExam,
                                },
                              });
                            }}
                          >
                            <div />
                          </HumanConfirm>
                        );
                      }

                    case "data-question":
                      if (part.type === "data-question") {
                        const { data, success } =
                          QuestionBuilderSchema.safeParse(part.data);
                        if (!success) {
                          return (
                            <ErrorLine
                              key={`${message.id}-${i}`}
                              error="题目生成失败"
                            />
                          );
                        }
                        return (
                          <QuestionDisplay key={`${message.id}-${i}`} question={data} />
                        );
                      }
                      return (
                        <div key={`${message.id}-${i}`}>
                          {JSON.stringify(part, null, 2)}
                        </div>
                      );
                  }
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧：用户操作区域 */}
      <div className="w-96 border-l border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 p-6 flex flex-col">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
          {sessionStarted ? "会话控制" : "操作面板"}
        </h2>

        {!sessionStarted ? (
          <>
            {/* 文件上传区域 */}
            <FileUpload onFileUploaded={handleFileUploaded} />

            {/* 文件状态显示 */}
            <FileStatus
              uploadedFiles={uploadedFiles}
              onRemoveFile={handleRemoveFile}
            />

            {/* 开始工作按钮区域 */}
            <div className="mt-auto">
              <form onSubmit={handleStart}>
                {!canSendMessage && (
                  <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md mb-4 text-center">
                    请先上传并处理文件
                  </div>
                )}
                <button
                  type="submit"
                  disabled={!canSendMessage}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md transition-colors"
                >
                  {canSendMessage ? "开始工作" : "请上传文件"}
                </button>
              </form>
            </div>
          </>
        ) : (
          <>
            {/* 会话信息 */}
            <div className="mb-6 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-2">
                会话信息
              </h3>
              <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                <p>
                  当前代理:{" "}
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {agentName}
                  </span>
                </p>
                <p>
                  文件数量:{" "}
                  <span className="font-semibold">{uploadedFiles.length}</span>
                </p>
                <p>
                  消息数量:{" "}
                  <span className="font-semibold">{messages.length}</span>
                </p>
                <p>
                  会话ID:{" "}
                  <span className="font-mono text-xs">
                    {chatSessionId.slice(0, 8)}...
                  </span>
                </p>
                <p>
                  当前阶段:{" "}
                  <span className="font-semibold">{workflowStage}</span>
                </p>
              </div>
            </div>

            {/* 会话控制按钮 */}
            <div className="space-y-3 mb-6">
              {status === "streaming" ? (
                <button
                  onClick={stop}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>⏸</span> 停止生成
                </button>
              ) : (
                <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-md text-center">
                  {status === "submitted" && "正在连接..."}
                  {status === "ready" && "等待响应..."}
                  {status === "error" && "发生错误"}
                  {
                    <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md text-center">
                      <FollowUpInput
                        placeholder="继续提问或提供指导..."
                        // disabled={status !== "error"}
                        onSend={handleFollowUpSend}
                      />
                    </div>
                  }
                </div>
              )}

              {/* 重置会话按钮 */}
              <button
                onClick={handleResetSession}
                disabled={status === "streaming" || status === "submitted"}
                className="w-full bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <span>🔄</span> 重置会话
              </button>
            </div>
          </>
        )}

        {/* 追踪输出选项 - 始终显示 */}
        <div className="mt-auto p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
          <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
            显示设置
          </h3>
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              自动追踪输出文字
            </span>
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            开启后将自动滚动到最新消息
          </p>
          {userScrolledUp && !autoScroll && (
            <button
              onClick={() => {
                if (chatContainerRef.current) {
                  chatContainerRef.current.scrollTop =
                    chatContainerRef.current.scrollHeight;
                  setUserScrolledUp(false);
                }
              }}
              className="mt-3 w-full text-xs bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded-md transition-colors"
            >
              回到底部 ↓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

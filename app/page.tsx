"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRef, useState, useEffect } from "react";
import FileUpload from "./components/FileUpload";
import FileStatus from "./components/FileStatus";
import AnimatedMarkdown from "./components/AnimatedMarkdown";
import { AvaliabelRadioResult, AvaliableAgent, AvaliableToolType } from "./types";
import ErrorLine from "./components/ErrorLine";
import { createKnowledgeEntityInputSchema } from "./tools/knowledge";
import { createKnowledgeEntityAction } from "./actions/knowledge";
import { z } from "zod";

interface UploadedFile {
  sessionId: string;
  fileName: string;
  uploadedAt: Date;
}

export default function Chat() {
  const chatSessionId = useRef(crypto.randomUUID()).current;
  const [declineReason, setDeclineReason] = useState<string>("");
  const [agentName, setAgentName] = useState<AvaliableAgent>("knowledge-analyst");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [autoScroll, setAutoScroll] = useState<boolean>(true); // 控制是否自动滚动追踪输出
  const chatContainerRef = useRef<HTMLDivElement>(null); // 聊天容器引用
  const [userScrolledUp, setUserScrolledUp] = useState<boolean>(false); // 检测用户是否手动向上滚动

  const { messages, sendMessage, status, stop, addToolResult } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: {
        agentName,
      },
    }),
  });

  // 检测用户滚动行为
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    
    const container = chatContainerRef.current;
    const isAtBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 5; // 5px 的容差
    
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
      sendMessage(undefined, {
        body: {
          fileSessionIds:
            uploadedFiles.length > 0
              ? uploadedFiles.map((file) => file.sessionId)
              : undefined,
        },
      });
    }
  };

  const handleRemoveFile = (sessionId: string) => {
    setUploadedFiles((prev) =>
      prev.filter((file) => file.sessionId !== sessionId)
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
          {messages.map((message) => (
            <div key={message.id} className="whitespace-pre-wrap">
              {/* {message.role === 'user' 
              ? <div className='text-gray-500 bg-blue-300/30 rounded-md p-3 mb-2'>User: </div> 
              : <div className='text-gray-500 bg-green-300/30 rounded-md p-3 mb-2'>AI: </div>} */}
              {message.parts.map((part, i) => {
                switch (part.type) {
                  case "text":
                    if (part.text.trim() === "") {
                      return null;
                    }
                    return (
                      <div key={`${message.id}-${i}`} className="ml-4">
                        <AnimatedMarkdown stream={part.text} />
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
                    if (part.state === "input-available") {
                      return (
                        <div className="ml-4" key={`${message.id}-${i}`}>
                          <div className="bg-blue-500/30 p-2 rounded">
                            是否进入考卷设计？
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await addToolResult({
                                  toolCallId: part.toolCallId,
                                  tool: "switchToExamDesigner",
                                  output: "success" satisfies AvaliabelRadioResult,
                                });
                                setAgentName("question-builder");
                                sendMessage();
                              }}
                            >
                              是
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await addToolResult({
                                  toolCallId: part.toolCallId,
                                  tool: "switchToExamDesigner",
                                  output: "user-declined",
                                });
                                sendMessage();
                              }}
                            >
                              否
                            </button>
                          </div>
                        </div>
                      );
                    }
                    if(part.state === 'output-error') {
                      return <ErrorLine key={`${message.id}-${i}`} error={"切换失败"} />;
                    }
                    return null;
                  case 'tool-createKnowledgeEntity' satisfies AvaliableToolType:
                    return (
                      <div className="ml-4" key={`${message.id}-${i}`}>
                        <details open className="bg-gray-500/30 p-2 rounded">
                        <summary className="bg-blue-500/30 p-2 rounded">
                          创建知识点如下：
                        </summary>
                          {/* {JSON.stringify(part.input, null, 2)} */}
                          {(part.input as z.infer<typeof createKnowledgeEntityInputSchema>)?.knowledgePoints?.map((item, index) => (
                            <details open key={index}>
                              <summary>{item.name}</summary>
                              <p>{item.description}</p>
                            </details>
                          ))}
                        </details>
                        {
                          part.state === 'input-available' && (
                            <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                setDeclineReason("");
                                // 调用server 创建知识点
                                const {success, data, error} = createKnowledgeEntityInputSchema.safeParse(part.input);
                                if(!success) {
                                  console.error('[createKnowledgeEntity] Invalid input:', error);
                                  await addToolResult({
                                    toolCallId: part.toolCallId,
                                    tool: "createKnowledgeEntity",
                                    output: `failed: ${error}`,
                                  });
                                  sendMessage();
                                  return;
                                }
                                const result = await createKnowledgeEntityAction(chatSessionId, data.knowledgePoints);
                                if(!result.success) {
                                  console.error('[createKnowledgeEntity] Failed to create knowledge entity:', result.error);
                                  await addToolResult({
                                    toolCallId: part.toolCallId,
                                    tool: "createKnowledgeEntity",
                                    output: `failed: ${result.error}`,
                                  });
                                  sendMessage();
                                  return;
                                }
                                console.log('[createKnowledgeEntity] Successfully created knowledge entity:', result.data);
                                await addToolResult({
                                  toolCallId: part.toolCallId,
                                  tool: "createKnowledgeEntity",
                                  output: `success: ${JSON.stringify(result.data)}`,
                                });
                                sendMessage();
                              }}
                            >
                              创建
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await addToolResult({
                                  toolCallId: part.toolCallId,
                                  tool: "createKnowledgeEntity",
                                  output: `decline: ${declineReason.toString()}`,
                                });
                                sendMessage();
                                setDeclineReason("");
                              }}
                            >
                              拒绝，并说明原因
                            </button>
                            <input
                              type="text"
                              value={declineReason}
                              onChange={(e) => setDeclineReason(e.target.value)}
                              className="flex-1 bg-white/300"
                            />
                          </div>
                          )
                        }
                      </div>
                    );
                }
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 右侧：用户操作区域 */}
      <div className="w-96 border-l border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 p-6 flex flex-col">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
          操作面板
        </h2>

        {/* 文件上传区域 */}
        <FileUpload onFileUploaded={handleFileUploaded} />

        {/* 文件状态显示 */}
        <FileStatus
          uploadedFiles={uploadedFiles}
          onRemoveFile={handleRemoveFile}
        />

        {/* 追踪输出选项 */}
        <div className="mt-6 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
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
                  chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
                  setUserScrolledUp(false);
                }
              }}
              className="mt-3 w-full text-xs bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded-md transition-colors"
            >
              回到底部 ↓
            </button>
          )}
        </div>

        {/* 开始工作按钮区域 */}
        <div className="mt-auto">
          <form onSubmit={handleStart}>
            {!canSendMessage && (
              <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md mb-4 text-center">
                请先上传并处理文件
              </div>
            )}
            {status === "submitted" && (
              <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded-md mb-4 text-center">
                正在连接...
              </div>
            )}
            {status === "streaming" && (
              <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded-md mb-4 text-center">
                正在生成...
                <button
                  type="button"
                  onClick={stop}
                  className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md transition-colors"
                >
                  停止
                </button>
              </div>
            )}
            {status === "error" && (
              <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md mb-4 text-center">
                发生错误
              </div>
            )}
            <button
              type="submit"
              disabled={
                !canSendMessage ||
                status === "submitted" ||
                status === "streaming"
              }
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md transition-colors"
            >
              {canSendMessage ? "开始工作" : "请上传文件"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

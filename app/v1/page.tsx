"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputSubmit,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { useChat } from "@ai-sdk/react";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { DefaultChatTransport } from "ai";
import { Separator } from "@/components/ui/separator";
import CustomReason from "./components/CustomReason";
import CustomMessage from "./components/CustomMessage";
import Loading from "./components/Loading";
import { HistoryData, ChatHistoryItem, AvaliableAgent } from "./types";
import HistorySelector from "./components/HistorySelector";
import CreateNewChat from "./components/CreateNewChat";
import ParserSelector from "./components/ParserSelector";
import YoloButton from "./components/YoloButton";
import { documentParsersSelection } from "./config";
import {
  getChatHistory,
  getChatSessionData,
  setChatHistoryIndex,
  mergeChatSessionData,
} from "./store";
import UploadFileButton from "./components/UploadFileButton";
import FileList from "./components/FileList";
import { PostAgentRequestBody, UIMessageV1 } from "./types/api";
import HandleToolCallDialog, {
  ToolResultHandler,
} from "./components/toolcall/HandleToolCallDialog";
import GeneratedQuestionRender from "./components/generation/GeneratedQuestionRender";
import ToolCallInputRender from "./components/toolcall/ToolCallInputRender";
import { Actions } from "@/components/ai-elements/actions";
import { Action } from "@/components/ai-elements/actions";
import { RefreshCcwIcon, CopyIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useFile } from "./utils";
import { Button } from "@/components/ui/button";
import { exportDoc } from "@/utils/export-doc";
import { useRouter, useSearchParams } from "next/navigation";

function ChatPageContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") || "";
  const router = useRouter();
  const setSessionId = useCallback((value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("sessionId", value);
    router.push(`/v1?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);
  const [historySessions, setHistorySessions] = useState<ChatHistoryItem[]>([]); // 会话历史sessionId
  const [userPrompt, setUserPrompt] = useState("");
  const { fileList, addFile, removeFile, setFileList } = useFile();
  const [agentName, setAgentName] =
    useState<AvaliableAgent>("knowledge-analyst");
  const [parser, setParser] = useState<string>(
    documentParsersSelection[0].value
  );
  const [yoloMode, setYoloMode] = useState(true);
  const {
    messages,
    sendMessage,
    status,
    regenerate,
    stop,
    setMessages,
    addToolResult,
  } = useChat<UIMessageV1>({
    transport: new DefaultChatTransport({
      api: "/v1/api/agent",
    }),
    experimental_throttle: 100,
  });
  //当sessionId变化时，从localforage中获取历史会话
  useEffect(() => {
    if (!sessionId) {
      return;
    }
    getChatSessionData(sessionId).then((value) => {
      if (value) {
        setMessages(value.messages);
        setFileList(value.files || []);
      }
    });
  }, [sessionId, setFileList, setMessages]);
  // 首次加载时，从localforage中获取历史会话
  useEffect(() => {
    getChatHistory().then((value) => {
      if (value) {
        setHistorySessions(value.list.slice(0, 10));
      }
    });
  }, []);
  //当status变化时，将当前会话保存到localforage
  useEffect(() => {
    if (status === "ready" && !!sessionId && messages.length > 0) {
      mergeChatSessionData(sessionId, {
        messages: messages,
      });
    }
  }, [status, sessionId, messages]);
  /**
   * 对话框消息发送封装
   */
  const sendPrompt = useCallback(
    (prompt: string, currentSessionId: string) => {
      prompt = prompt.trim();
      if (prompt === "") {
        return;
      }
      sendMessage(
        { text: prompt },
        {
          body: {
            sessionId: currentSessionId,
            agentName,
            fileHashIds: fileList.map((file) => file.hash),
          } satisfies Omit<PostAgentRequestBody, "messages">,
        }
      );
      setFileList([]);
    },
    [agentName, fileList, sendMessage, setFileList]
  );
  /**
   * 发送消息封装
   */
  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      // 如果没有sessionId，先创建一个
      if (!sessionId) {
        console.log("没有sessionId，创建新会话");
        const id = crypto.randomUUID();
        console.log("生成新sessionId:", id);

        // 更新本地状态
        setSessionId(id);

        const newHistoryItem: ChatHistoryItem = {
          sessionId: id,
          title: `会话 ${new Date().toLocaleString()}`,
        };
        const newHistoryData: HistoryData = {
          list: [newHistoryItem, ...historySessions],
        };

        // 更新历史记录
        setChatHistoryIndex(newHistoryData);
        setHistorySessions(newHistoryData.list.slice(0, 10));

        console.log("状态更新完成，准备发送消息");
        // 使用新的 sessionId 发送消息
        sendPrompt(userPrompt, id);
      } else {
        // 使用现有的 sessionId
        console.log("使用现有sessionId:", sessionId);
        sendPrompt(userPrompt, sessionId);
      }
      setUserPrompt("");
    },
    [historySessions, sendPrompt, sessionId, setSessionId, userPrompt]
  );
  const handleStop = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      stop();
    },
    [stop]
  );
  /**
   * 新建会话
   */
  const handleNewSession = useCallback(() => {
    setAgentName("knowledge-analyst");
    setSessionId("");
    setMessages([]);
    setFileList([]);
  }, [setFileList, setMessages, setSessionId]);
  /**
   * 历史会话切换
   */
  const handleHitorySessionChange = useCallback(
    (value: string) => {
      if (value && value !== sessionId) {
        setSessionId(value);
        const selectedSession = historySessions.find(
          (session) => session.sessionId === value
        );
        if (selectedSession) {
          setSessionId(selectedSession.sessionId);
        }
      }
    },
    [historySessions, sessionId, setSessionId]
  );
  /**
   * 处理器切换
   */
  const handleParserChange = useCallback((value: string) => {
    setParser(value);
  }, []);
  /**
   * 工具调用结果统一处理器
   */
  const handleToolResult: ToolResultHandler = useCallback(
    async ({
      toolCallId,
      tool,
      result: output,
      agentName: newAgentName,
      referencePaper,
      bodyOptions = {},
    }) => {
      console.log('handleToolResult', toolCallId, tool, output, newAgentName, referencePaper, bodyOptions);
      await addToolResult({
        toolCallId,
        tool,
        output: {
          result: output,
        },
      });
      if (newAgentName !== agentName) {
        setAgentName(newAgentName);
      }
      const body: Omit<
        PostAgentRequestBody,
        "messages" | "sessionId" | "fileHashIds"
      > = {
        agentName: newAgentName,
        knowledgePoints: bodyOptions.knowledgePoints
          ? await getChatSessionData(sessionId).then(
            (data) => data?.knowledgePoints
          )
          : undefined,
        refinedExamDesign: bodyOptions.refinedExamDesign
          ? await getChatSessionData(sessionId).then(
            (data) => data?.refinedExamDesign
          )
          : undefined,
        referencePaper: referencePaper
          ? await getChatSessionData(sessionId).then(
            (data) => data?.referencePaper
          )
          : undefined,
      };
      const timeout = setTimeout(() => {
        sendMessage(undefined, {
          body,
        });
      }, 200);
      return () => clearTimeout(timeout);
    },
    [addToolResult, agentName, sendMessage, sessionId]
  );
  const handleExport = exportDoc
  return (


    <ResizablePanelGroup direction="horizontal" className="w-full">
      <ResizablePanel defaultSize={50}>
        <Conversation className=" h-full overflow-hidden relative">
          <ConversationContent className="w-full">
            {messages
              .filter((message) =>
                message.parts.some(
                  (part) => part.type === "text" || part.type === "reasoning"
                )
              )
              .map((message, messageIndex) => (
                <Message
                  key={`${message.id}-${messageIndex}`}
                  className={`w-full [&>div]:max-w-[100%] ${message.id}`}
                  from={message.role}
                >
                  <MessageContent className="w-full">
                    {/* 处理AI的回答 */}

                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        // 思考过程
                        case "reasoning":
                          return (
                            <CustomReason
                              key={`${message.id}-${i}-reasoning`}
                              status={status}
                              part={part}
                            />
                          );
                        // 普通消息，包括用户和ai的输出
                        case "text":
                          if (part.text.trim() === "") {
                            return null;
                          }
                          return (
                            <CustomMessage
                              key={`${message.id}-${i}-text`}
                              part={part}
                            />
                          );
                        default:
                          return null;
                      }
                    })}
                    {message.role === "assistant" &&
                      messageIndex === messages.length - 1 &&
                      status === "ready" && (
                        <Actions>
                          <Action onClick={() => regenerate()} label="Retry">
                            <RefreshCcwIcon className="size-3" />
                          </Action>
                          <Action
                            onClick={() =>
                              navigator.clipboard.writeText(
                                message.parts
                                  .filter((part) => part.type === "text")
                                  .map((part) => part.text)
                                  .join("")
                              )
                            }
                            label="Copy"
                          >
                            <CopyIcon className="size-3" />
                          </Action>
                        </Actions>
                      )}
                    {message.metadata?.totalCount !== undefined && (
                      <>
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-muted-foreground">
                            生成进度：{message.metadata?.completedCount}/
                            {message.metadata?.totalCount}
                          </div>
                          <Progress
                            className="flex-1"
                            value={
                              (100 * (message.metadata?.completedCount ?? 0)) /
                              (message.metadata?.totalCount ?? 1)
                            }
                          />
                        </div>
                        {
                          (message.metadata?.totalCount > 0 && message.metadata?.totalCount === message.metadata?.completedCount) && (
                            <Button className="w-full mt-4" onClick={() => handleExport(message)}>
                              导出
                            </Button>
                          )
                        }
                      </>
                    )}
                  </MessageContent>
                </Message>
              ))}
            {/* 加载 */}
            {status === "submitted" && <Loading />}
            {/* 提示词输入 */}
            <PromptInput
              onSubmit={status === "ready" ? handleSubmit : handleStop}
              className={
                messages.length > 0
                  ? "w-full sticky bottom-4 bg-background/90 backdrop-blur-sm"
                  : "w-11/12 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              }
            >
              {/* 文件列表 */}
              <FileList fileList={fileList} onRemoveFile={removeFile} />
              <PromptInputTextarea
                className="my-2"
                placeholder="想说些什么？"
                onChange={(e) => setUserPrompt(e.target.value)}
                value={userPrompt}
              />
              <Separator />
              {/* 工具栏，包含Yolo Mode和Parser选择 */}
              <PromptInputToolbar className="m-2 space-x-1">
                <PromptInputTools className="space-x-0.5 flex-wrap w-full flex">
                  {/* Yolo Mode按钮 */}
                  <YoloButton yoloMode={yoloMode} setYoloMode={setYoloMode} />
                  {/* 解析器选择器 */}
                  <ParserSelector
                    handleParserChange={handleParserChange}
                    parser={parser}
                  />

                  {/* 历史会话选择器 - 只显示存储的对话 */}
                  {historySessions.length > 0 && (
                    <HistorySelector
                      historySessions={historySessions}
                      sessionId={sessionId}
                      handleHitorySessionChange={handleHitorySessionChange}
                    />
                  )}
                  {/* 新建会话按钮 */}
                  {messages.length > 0 && (
                    <CreateNewChat handleNewSession={handleNewSession} />
                  )}
                </PromptInputTools>
                <UploadFileButton
                  onUpload={(file) => addFile(sessionId, file, parser)}
                />
                <PromptInputSubmit
                  disabled={status === "ready" && !userPrompt}
                  status={status}
                />
              </PromptInputToolbar>
            </PromptInput>
            <ConversationScrollButton className="bottom-1/5" />
          </ConversationContent>
        </Conversation>
      </ResizablePanel>
      <ResizableHandle />
      {/* 右侧展示实际产出的结构化信息，试题等, 已被确认和存储的展示在右侧，未被确认的展示在对话框中 */}
      <ResizablePanel defaultSize={50}>
        <Conversation className=" h-full overflow-hidden relative">
          <ConversationContent className="w-full space-y-4">
            {/* 工具调用输入渲染 */}
            {messages
              .filter(
                (message) =>
                  message.role === "assistant" &&
                  message.parts.some((part) => part.type.startsWith("tool-"))
              )
              .map((message, index) => {
                return (
                  <ToolCallInputRender
                    key={`tool-call-input-${message.id}-${index}`}
                    message={message}
                  />
                );
              })}
            {/* 生成的试题渲染 */}
            {messages
              .filter(
                (message) =>
                  message.role === "assistant" &&
                  message.parts.some((part) => part.type === "data-question")
              )
              .map((message, index) => {
                return (
                  <GeneratedQuestionRender
                    key={`generated-question-${message.id}-${index}`}
                    message={message}
                  />
                );
              })}
            {/* 工具调用对话框 */}
            {messages
              .filter((message) => message.role === "assistant")
              .map((message, index) => {
                return (
                  <HandleToolCallDialog
                    yoloMode={yoloMode}
                    key={`tool-call-dialog-${message.id}-${index}`}
                    message={message}
                    handleToolResult={handleToolResult}
                    sessionId={sessionId}
                  />
                );
              })}
            <ConversationScrollButton />
          </ConversationContent>
        </Conversation>
      </ResizablePanel>
    </ResizablePanelGroup>


  );
}

export default function ChatPage() {
  return (
    <div className="w-full h-full flex-1 overflow-hidden">
      <Suspense fallback={<Loading />}>
        <ChatPageContent />
      </Suspense>
    </div>
  );
}
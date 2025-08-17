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
import { useCallback, useEffect, useState } from "react";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { DefaultChatTransport } from "ai";
import { Separator } from "@/components/ui/separator";
import CustomSources from "./components/CustomSources";
import CustomReason from "./components/CustomReason";
import CustomMessage from "./components/CustomMessage";
import Loading from "./components/Loading";
import { HistoryData, ChatHistoryItem } from "./types";
import HistorySelector from "./components/HistorySelector";
import CreateNewChat from "./components/CreateNewChat";
import ParserSelector from "./components/ParserSelector";
import YoloButton from "./components/YoloButton";
import { documentParsersSelection } from "./config";
import {
  getChatHistory,
  getChatSessionData,
  setChatHistoryIndex,
  setChatSessionData,
} from "./store";
import UploadFileButton from "./components/UploadFileButton";
import FileList from "./components/FileList";
import { useFile } from "./utils/file";

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string>(""); // 当前会话sessionId
  const [sessionTitle, setSessionTitle] = useState<string>(""); // 当前会话标题
  const [historySessions, setHistorySessions] = useState<ChatHistoryItem[]>([]); // 会话历史sessionId
  const [userPrompt, setUserPrompt] = useState("");
  const { fileList, addFile, removeFile, setFileList } = useFile();
  const [parser, setParser] = useState<string>(
    documentParsersSelection[0].value
  );
  const [yoloMode, setYoloMode] = useState(false);
  const { messages, sendMessage, status, regenerate, stop, setMessages } =
    useChat({
      transport: new DefaultChatTransport({
        api: "/v1/api/chat",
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
    console.log("status", status);
    console.log("sessionId", sessionId);
    console.log("messages", messages);
    if (status === "ready" && !!sessionId && messages.length > 0) {
      setChatSessionData(sessionId, {
        messages: messages,
      });
    }
  }, [status, sessionId, messages]);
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
            parser,
            yoloMode,
            sessionId: currentSessionId,
          },
        }
      );
    },
    [parser, sendMessage, yoloMode]
  );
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
        setSessionTitle(`会话 ${new Date().toLocaleString()}`);

        const newHistoryItem: ChatHistoryItem = {
          sessionId: id,
          title: `会话 ${new Date().toLocaleString()}`,
        };
        const newHistoryData: HistoryData<ChatHistoryItem> = {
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
    [historySessions, sendPrompt, sessionId, userPrompt]
  );
  const handleStop = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      stop();
    },
    [stop]
  );
  const handleNewSession = useCallback(() => {
    setSessionId("");
    setSessionTitle("");
    setMessages([]);
    setFileList([]);
  }, [setFileList, setMessages]);
  const handleHitorySessionChange = useCallback(
    (value: string) => {
      if (value && value !== sessionId) {
        setSessionId(value);
        const selectedSession = historySessions.find(
          (session) => session.sessionId === value
        );
        if (selectedSession) {
          setSessionTitle(selectedSession.title);
        }
      }
    },
    [historySessions, sessionId]
  );
  const handleParserChange = useCallback((value: string) => {
    setParser(value);
  }, []);

  return (
    <div className="app h-screen">
      <ResizablePanelGroup direction="horizontal" className="w-full">
        <ResizablePanel defaultSize={50}>
          <Conversation className=" h-full overflow-hidden scroll-smooth relative">
            <ConversationContent className="w-full">
              {messages.map((message, messageIndex) => (
                // 处理引用资料
                <div key={message.id}>
                  {message.role === "assistant" && (
                    <CustomSources message={message} />
                  )}
                  {/* 处理AI的回答 */}
                  <Message
                    className="w-full [&>div]:max-w-[100%]"
                    from={message.role}
                    key={message.id}
                  >
                    <MessageContent className="w-full">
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
                            return (
                              <CustomMessage
                                key={`${message.id}-${i}-text`}
                                message={message}
                                status={status}
                                part={part}
                                regenerate={regenerate}
                                isLastMessage={
                                  messageIndex === messages.length - 1
                                }
                              />
                            );
                          default:
                            return null;
                        }
                      })}
                    </MessageContent>
                  </Message>
                </div>
              ))}
              {/* 加载 */}
              {status === "submitted" && <Loading />}
              {/* 当前会话信息 */}
              {sessionTitle && (
                <div className="mx-2 mb-2 p-2 bg-muted/50 rounded-md text-sm">
                  <span className="font-medium">当前会话:</span> {sessionTitle}
                </div>
              )}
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
                <PromptInputToolbar className="m-2">
                  <PromptInputTools className="space-x-0.5">
                    {/* Yolo Mode按钮 */}
                    <YoloButton yoloMode={yoloMode} setYoloMode={setYoloMode} />
                    {/* 解析器选择器 */}
                    <ParserSelector
                      handleParserChange={handleParserChange}
                      parser={parser}
                    />
                    <UploadFileButton
                      onUpload={(file) => addFile(sessionId, file, parser)}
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
                  <ConversationScrollButton />
                  <PromptInputSubmit
                    disabled={status === "ready" && !userPrompt}
                    status={status}
                  />
                </PromptInputToolbar>
              </PromptInput>
            </ConversationContent>
          </Conversation>
        </ResizablePanel>
        <ResizableHandle />
        {/* 右侧展示实际产出的结构化信息，试题等 */}
        <ResizablePanel defaultSize={50}>
          <div className="flex items-cente h-full justify-center p-6">
            {messages
              .filter((message) => message.role === "assistant")
              .map((message) => {
                return (
                  <div key={message.id}>
                    {message.parts
                      .filter(
                        (part) =>
                          part.type.startsWith("data-") ||
                          part.type.startsWith("tool-")
                      )
                      .map((part, i) => {
                        return (
                          <div key={`${message.id}-${i}-${part.type}`}>
                            {JSON.stringify(part, null, 2)}
                          </div>
                        );
                      })}
                  </div>
                );
              })}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

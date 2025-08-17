import localforage from "localforage";
import { CHAT_HISTORY_KEY, DATABASE, KNOWLEDGE_HISTORY_KEY, QUESTION_HISTORY_KEY, CHAT_TABLE, KNOWLEDGE_TABLE, QUESTION_TABLE } from "../config";
import { ChatHistoryItem, HistoryData, ChatSessionData } from "../types";

// 对话记录，包括用户消息，agent消息，思考内容
const chatLocalForage = localforage.createInstance({
  driver: localforage.INDEXEDDB,
  name: DATABASE,
  storeName: CHAT_TABLE,
});
// 设置历史索引
export const setChatHistoryIndex = async (history: HistoryData<ChatHistoryItem>) => {
  await chatLocalForage.setItem(CHAT_HISTORY_KEY, history);
}
// 设置会话数据
export const setChatSessionData = async (sessionId: string, data: ChatSessionData) => {
  await chatLocalForage.setItem(sessionId, data);
}
// 获取历史索引
export const getChatHistory = async () => {
  return await chatLocalForage.getItem<HistoryData<ChatHistoryItem>>(CHAT_HISTORY_KEY);
}
// 获取会话数据
export const getChatSessionData = async (sessionId: string) => {
  return await chatLocalForage.getItem<ChatSessionData>(sessionId);
}

// 创建的知识点实体
export const knowledgeLocalForage = localforage.createInstance({
  driver: localforage.INDEXEDDB,
  name: DATABASE,
  storeName: KNOWLEDGE_TABLE,
});

export const setKnowledgeHistory = async (history: HistoryData) => {
  await knowledgeLocalForage.setItem(KNOWLEDGE_HISTORY_KEY, history);
}
export const getKnowledgeHistory = async() => {
  return await knowledgeLocalForage.getItem(KNOWLEDGE_HISTORY_KEY);
}


export const questionLocalForage = localforage.createInstance({
  driver: localforage.INDEXEDDB,
  name: DATABASE,
  storeName: QUESTION_TABLE,
});

export const setQuestionHistory = async (history: HistoryData) => {
  await questionLocalForage.setItem(QUESTION_HISTORY_KEY, history);
}
export const getQuestionHistory = async() => {
  return await questionLocalForage.getItem(QUESTION_HISTORY_KEY);
}
import localforage from "localforage";
import { CHAT_HISTORY_KEY, DATABASE, CHAT_TABLE } from "../config";
import { ChatHistoryItem, HistoryData, ChatSessionData } from "../types";
import pLimit from "p-limit";

const limit = pLimit(1)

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
// 获取历史索引
export const getChatHistory = async () => {
  return await chatLocalForage.getItem<HistoryData<ChatHistoryItem>>(CHAT_HISTORY_KEY);
}
// 设置会话数据
const setChatSessionData = async (sessionId: string, data: ChatSessionData) => {
  try {
    console.log('设置会话数据', sessionId, data);
    await chatLocalForage.setItem(sessionId, data);
  } catch (error) {
    console.error('Error setting chat session data:', error);
  }
}
// 获取会话数据
export const getChatSessionData = async (sessionId: string) => {
  try {
    return await chatLocalForage.getItem<ChatSessionData>(sessionId);
  } catch (error) {
    console.error('Error getting chat session data:', error);
    return undefined;
  }
}

// 会话锁映射，用于防止同一会话的并发操作
const sessionLocks = new Map<string, Promise<void>>();

export const mergeChatSessionData = async (sessionId: string, data: Partial<ChatSessionData>) => {
  // 使用 pLimit 确保全局串行化
  return limit(async () => {
    // 检查是否已有该会话的锁
    if (sessionLocks.has(sessionId)) {
      // 等待现有操作完成
      await sessionLocks.get(sessionId);
    }
    
    // 创建新的锁
    const lockPromise = (async () => {
      try {
        const oldData = await getChatSessionData(sessionId);
        console.log('mergeChatSessionData', sessionId, oldData, data);
        
        if (oldData) {
          return await setChatSessionData(sessionId, {
            ...oldData,
            ...data
          });
        }
        return await setChatSessionData(sessionId, {
          messages: [],
          ...data,
        });
      } finally {
        // 操作完成后移除锁
        sessionLocks.delete(sessionId);
      }
    })();
    
    // 存储锁
    sessionLocks.set(sessionId, lockPromise);
    
    // 等待操作完成
    return await lockPromise;
  });
}
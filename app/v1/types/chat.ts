import { UIMessage } from "ai";
import { HistoryItem } from ".";
import { UIFile } from "../components/FileList";

export interface ChatHistoryItem extends HistoryItem {
  title: string;
}
// 会话数据
export interface ChatSessionData {
  messages: UIMessage[];
  files?: UIFile[]
}
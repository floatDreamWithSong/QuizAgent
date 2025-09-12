import { HistoryItem, KnowledgePoint, Question } from ".";
import { UIFile } from "../components/FileList";
import { UIMessageV1 } from "./api";
import { RefinedExamDesignItem, RoughExamDesignItem } from "./exam-design";

export interface ChatHistoryItem extends HistoryItem {
  title: string;
}
// 会话数据
export interface ChatSessionData {
  messages: UIMessageV1[];
  files?: UIFile[]
  knowledgePoints?: KnowledgePoint[]
  roughDesignExam?: RoughExamDesignItem[]
  referencePaper?: string
  refinedExamDesign?: RefinedExamDesignItem[]
  questions?: Question[]
}
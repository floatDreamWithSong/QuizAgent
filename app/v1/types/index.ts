import z from 'zod';
import { documentParsers } from '../config';

export * from './chat';
export * from './question';
export * from './knowledge';

// 历史记录条目
export interface HistoryItem {
  sessionId: string;
  title: string;
}

// 历史记录
export interface HistoryData {
  list: HistoryItem[];
}

export const AvaliableAgents = {
  knowledgeAnalyst: 'knowledge-analyst',
  examDesigner: 'exam-designer',
  taskScheduler: 'task-scheduler',
} as const
export type AvaliableAgent = (typeof AvaliableAgents)[keyof typeof AvaliableAgents]

export type AvaliableFileProcessor = (typeof documentParsers)[number]

export interface ProcessedFile {
  filename: string,
  markdown: string,
  images: {
      img_name: string,
      url: string,
  }[],
}

export const AvaliableMIMETypes = {
  // 需要解析的文件类型
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  // 直接读取内容，不需要解析
  txt: 'text/plain',
  md: 'text/markdown',
} as const
export const AvaliableMIMETypesList = Object.values(AvaliableMIMETypes)
export const AvaliableMIMETypesShortnameList = Object.keys(AvaliableMIMETypes) as (keyof typeof AvaliableMIMETypes)[]
export const avaliableMIMETypeSchema = z.enum(AvaliableMIMETypesList)
export type AvaliableMIMEType = (typeof AvaliableMIMETypes)[keyof typeof AvaliableMIMETypes]
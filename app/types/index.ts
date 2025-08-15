import { KnowledgeToolSet } from "../tools/knowledge"
import { SwitchAgentToolSet } from "../tools/switchAgent"
import { ExamDesignToolSet } from "../tools/exam-design"

/**
 * 图像模型，主要是用来转化minerU提取到的图片的
 */
export const AvaliableVisualModels = [
  'Qwen/Qwen2.5-VL-72B-Instruct',
] as const 
/**
 * 知识点解析，需求规划，着重文本处理
 */
export const AvaliablePlannerModels = [
  'Qwen/Qwen3-235B-A22B-Thinking-2507',
  'ZhipuAI/GLM-4.5',
  'moonshotai/Kimi-K2-Instruct',
  'Qwen/Qwen3-235B-A22B-Instruct-2507'
] as const 
/**
 * 问题生成，着重指令遵循，逻辑推理
 */
export const AvaliableExecutorModels = [
  'Qwen/Qwen3-235B-A22B-Thinking-2507',
  'ZhipuAI/GLM-4.5',
  'moonshotai/Kimi-K2-Instruct',
  'Qwen/Qwen3-235B-A22B-Instruct-2507'
] as const 

export type AvaliableVisualModel = (typeof AvaliableVisualModels)[number]
export type AvaliablePlannerModel = (typeof AvaliablePlannerModels)[number]
export type AvaliableExecutorModel = (typeof AvaliableExecutorModels)[number]

export type AvaliableModel = AvaliableVisualModel | AvaliablePlannerModel | AvaliableExecutorModel

/**
 * 可用的文件解析方案
 */
export const FileProcessors = [
  'markitdown',
  'mineru',
] as const

export type FileProcessor = (typeof FileProcessors)[number]

export interface ProcessedFile {
  filename: string,
  markdown: string,
  images: {
      img_name: string,
      url: string,
  }[],
}

export interface UploadedFile {
  sessionId: string;
  fileName: string;
  uploadedAt: Date;
}
/**
 * agent分类
 */
export const AvaliableAgents = [
  'knowledge-analyst',
  'exam-designer', 
  'task-scheduler',
] as const

export type AvaliableAgent = (typeof AvaliableAgents)[number]
/**
 * 可用的工具类型
 */
export const AvaliableTools = {
  ...SwitchAgentToolSet,
  ...KnowledgeToolSet,
  ...ExamDesignToolSet,
}
export type AvaliableToolName = keyof typeof AvaliableTools

export type AvaliableToolType = `tool-${AvaliableToolName}`
/**
 * 一般调用结果
 */
export type AvaliabelRadioResult = 'success' | 'failed' | 'denied'
/**
 * 工作阶段标识
 */
export enum WorkflowStage {
  extractingKnowledgePoints = 'extractingKnowledgePoints',
  createdKnowledgeEntity = 'createdKnowledgeEntity',
  designedKnowledgePlan = 'designedKnowledgePlan',
  designedQuestionTypes = 'designedQuestionTypes',
  designedExam = 'designedExam',
  buildedQuestion = 'buildedQuestion',
}
/**
 * 问题类型
 */
export const QuestionType = {
  fillInTheBlank: 'fillInTheBlank',
  multipleChoice: 'multipleChoice',
  singleChoice: 'singleChoice',
  judgment: 'judgment',
  shortAnswer: 'shortAnswer',
} as const

export type QuestionType = (typeof QuestionType)[keyof typeof QuestionType]
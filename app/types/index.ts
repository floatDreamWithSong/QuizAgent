import { createKnowledgeEntity, extendKnowledgeEntity } from "../tools/knowledge"
import { switchToExamDesigner, switchToQuestionBuilder } from "../tools/switchAgent"
import { designQuestionTypeForExam, relateKnowledgePointForQuestion } from "../tools/exam-design"

export const AvaliableVisualModels = [
  'Qwen/Qwen2.5-VL-72B-Instruct',
] as const 

export const AvaliablePlannerModels = [
  'Qwen/Qwen3-235B-A22B-Thinking-2507',
  'ZhipuAI/GLM-4.5',
  'moonshotai/Kimi-K2-Instruct',
  'Qwen/Qwen3-235B-A22B-Instruct-2507'
] as const 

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

export const AvaliableAgents = [
  /**
   * 负责提取知识点
   * 工具：switch-to-exam-designer
   * 工具：create-knowledge-entity: 创建知识点entity
   */
  'knowledge-analyst',
  /**
   * 根据已有知识点entity，负责设计考卷的总体情况，包括：考察知识点的权重、题型、考察难度、数量等，每个题目要关联哪些知识点
   * 工具：design-knowledge-plan: 设计考卷的知识点考察情况
   * 工具：design-exam: 设计考卷的题型分布，每个题型都有关联的知识点
   * 工具：switch-to-question-builder: 切换到问题生成器
   */
  'exam-designer', 
  // 通过知识点，反向收集到需要创建的题目，然后创建多个question-builder，并行执行
  // 问题：在创建builder的时候，是否可以对参考原文、参考知识库进行rag，以完善这一方面的知识
  /**
   * 自主检索相关知识，最终生成题目
   * 工具：web-search: 自主检索网络相关知识
   * 工具：get-example-question: 获取例题，以便参考格式和设计思路
   */
  'question-builder',
] as const

export type AvaliableAgent = (typeof AvaliableAgents)[number]

export const AvaliableTools = {
  switchToExamDesigner,
  switchToQuestionBuilder,
  createKnowledgeEntity,
  extendKnowledgeEntity,
  designQuestionTypeForExam,
  relateKnowledgePointForQuestion,
}
export type AvaliableToolName = keyof typeof AvaliableTools

export type AvaliableToolType = `tool-${AvaliableToolName}`

export type AvaliabelRadioResult = 'success' | 'failed' | 'denied'

export enum WorkflowStage {
  extractingKnowledgePoints = 'extractingKnowledgePoints',
  createdKnowledgeEntity = 'createdKnowledgeEntity',
  designedKnowledgePlan = 'designedKnowledgePlan',
  designedQuestionTypes = 'designedQuestionTypes',
  designedExam = 'designedExam',
  buildedQuestion = 'buildedQuestion',
}
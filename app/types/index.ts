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

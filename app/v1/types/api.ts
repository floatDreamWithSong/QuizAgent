import { InferUITools, UIMessage } from "ai";
import { AvaliableAgent, AvaliableFileProcessor, AvaliableMIMEType, KnowledgePoint, QuestionSchema } from ".";
import { RefinedExamDesignItem } from "./exam-design";
import z from "zod";
import { AvaliableTools } from "../tools";

export interface ResponseBody<T> {
  success: boolean,
  data: T,
  msg?: string,
}

export interface PostAgentRequestBody{
  messages: UIMessageV1[],
  sessionId: string,
  agentName: AvaliableAgent,
  fileHashIds?: string[],
  knowledgePoints?: KnowledgePoint[], // 知识点信息，用于taskScheduler提取知识点材料
  refinedExamDesign?: RefinedExamDesignItem[] // 题目信息，用于questionBuilder生成题目
  referencePaper?: string, // 参考试卷的markdown内容
}

// 用户上传文件，可以选择将处理后的结果保存在云端，以便后续使用
// 比如做题目RAG等，需要云端保存必要数据
export interface UploadFile {
  file: File,
  name: string,
  size: number,
  mimetype: AvaliableMIMEType,
  hash: string, // 文件的hash值，用于判断文件是否已经存在，在不同的vector处理分支中，如果存在则不进行处理，前端Webwork计算
}
export interface UploadFileRequestBody extends UploadFile {
  processor: AvaliableFileProcessor,
  vector: boolean, // 是否向量化，这将会存储文件到向量数据库，否则只将文件解析内容存储到数据库
  returnContent?: boolean // 上传后是否返回文件信息，默认为false
}
export type UploadFileResponse = ResponseBody<{
  fileHashId: string,
  fileContent?: string
}>

export const messageMetadataSchema = z.object({
  totalCount: z.number().describe('总题目数').optional(),
  completedCount: z.number().describe('已生成题目数').optional(),
})

export type UIMessageV1 = UIMessage<z.infer<typeof messageMetadataSchema>,{
  "question": z.infer<typeof QuestionSchema>
},InferUITools<typeof AvaliableTools>>
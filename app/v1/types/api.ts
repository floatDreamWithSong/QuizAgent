import { UIMessage } from "ai";
import { AvaliableAgent, AvaliableFileProcessor, AvaliableMIMEType, KnowledgePoint, Question, QuestionForm } from ".";

export interface ResponseBody<T> {
  success: boolean,
  data: T,
  msg?: string,
}

export interface PostAgentRequestBody<T extends 'plan' | 'build'> {
  messages: UIMessage[],
  sessionId: string,
  agentName: AvaliableAgent,
  workingType: T, // 标识本次工作的大致任务类型，plan表示规划，build表示构建，用于严格约束请求参数的使用
  knowledgePoints: T extends 'build' ? KnowledgePoint[] : never, // 知识点信息，用于taskScheduler提取知识点材料
  questions: T extends 'build' ? Question<QuestionForm>[] : never // 题目信息，用于questionBuilder生成题目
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
}
export type UploadFileResponse = ResponseBody<{
  fileHashId: string,
}>
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ataaivpcbnhiawzuhneq.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0YWFpdnBjYm5oaWF3enVobmVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ3NTEyNDAsImV4cCI6MjA3MDMyNzI0MH0.3M2HVL40UYYh193hakcYPrJrPdxz1MjjGULTTf7sPM0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 定义数据库表的类型
export interface ProcessedFileRow {
  id: number
  created_at: string
  file_hash_id: string
  filename: string
  markdown: string
  images: Array<{
    img_name: string
    url: string
  }>
  session_id: string
  expires_at: string
  file_size: number
  mime_type: string
  processor: string
  vectorized: boolean
}

// 知识点数据库表类型
export interface KnowledgePointRow {
  id: number
  created_at: string
  updated_at: string
  kid: string // 知识点ID（用户定义的标识符）
  name: string // 知识点名称
  description: string // 知识点内容描述
  difficulty?: 'easy' | 'medium' | 'hard' | 'extreme' | null // 知识点难度等级
  weight?: 'low' | 'medium' | 'high' | 'extreme' | null // 知识点考察占比权重
  session_id: string // 会话ID，用于区分不同的会话
}

// 考试设计数据库表类型
export interface ExamDesignRow {
  id: number
  created_at: string
  updated_at: string
  session_id: string // 会话ID
  name: string // 考试设计名称
  description?: string // 考试设计描述
  total_questions: number // 总题目数量
  status: 'draft' | 'designed' | 'completed' // 设计状态
}

// 题目类型设计数据库表类型
export interface QuestionTypeRow {
  id: number
  created_at: string
  updated_at: string
  exam_design_id: number // 考试设计ID
  question_type: '计算型' | '证明型' | '文本知识型' // 题目类型
  question_form: '选择题' | '判断题' | '填空题' | '简答题' // 题目表现形式
  count: number // 题目数量
}

// 题目知识点关联数据库表类型
export interface QuestionKnowledgeRelationRow {
  id: number
  created_at: string
  updated_at: string
  exam_design_id: number // 考试设计ID
  question_order: number // 题目编号
  knowledge_point_kids: string[] // 关联的知识点kid列表
  session_id: string // 会话ID
}
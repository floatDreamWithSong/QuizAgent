import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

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

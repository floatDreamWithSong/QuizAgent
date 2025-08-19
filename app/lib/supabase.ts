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

import { ProcessedFile } from "@/app/types"
import { supabase } from "@/app/lib/supabase"

// 获取文件session
export const getFileSession = async (sessionId: string): Promise<ProcessedFile | undefined> => {
    try {
        console.log('getFileSession', sessionId)
        
        const { data, error } = await supabase
            .from('processed_file')
            .select('*')
            .eq('session_id', sessionId)
            .gt('expires_at', new Date().toISOString())
            .single()

        if (error) {
            console.error('Error getting file session:', error)
            return undefined
        }

        if (!data) {
            console.log('File session not found or expired')
            return undefined
        }

        console.log('getFileSession found:', data.filename)
        return {
            filename: data.filename,
            markdown: data.markdown,
            images: data.images || []
        }
    } catch (error) {
        console.error('Error in getFileSession:', error)
        return undefined
    }
}

// 设置文件session
export const setFileSession = async (sessionId: string, file: ProcessedFile, ttl: number): Promise<void> => {
    try {
        console.log('setFileSession', sessionId, file.filename)
        
        const expiresAt = new Date(Date.now() + ttl).toISOString()
        
        const { error } = await supabase
            .from('processed_file')
            .insert({
                session_id: sessionId,
                filename: file.filename,
                markdown: file.markdown,
                images: file.images,
                expires_at: expiresAt
            })

        if (error) {
            console.error('Error setting file session:', error)
            throw error
        }

        console.log('setFileSession success:', file.filename)
    } catch (error) {
        console.error('Error in setFileSession:', error)
        throw error
    }
}
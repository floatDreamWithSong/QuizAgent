import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/app/lib/supabase';
import { preProcess } from './document-process';
import { ResponseBody, UploadFileResponse } from '@/app/v1/types/api';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // 解析表单数据
    const file = formData.get('file') as File;
    const name = formData.get('name') as string;
    const size = parseInt(formData.get('size') as string);
    const mimetype = formData.get('mimetype') as string;
    const hash = formData.get('hash') as string;
    const processor = formData.get('processor') as string;
    const vector = formData.get('vector') === 'true';
    const returnContent = formData.get('returnContent') === 'true'

    // 验证必需字段
    if (!file || !name || !size || !mimetype || !hash || !processor) {
      return NextResponse.json<ResponseBody<null>>({
        success: false,
        data: null,
        msg: 'Missing required fields'
      }, { status: 400 });
    }

    // 检查文件是否已经存在（基于hash）
    const { data: existingFile } = await supabase
      .from('processed_files')
      .select('id, file_hash_id')
      .eq('file_hash_id', hash)
      .single();

    if (existingFile) {
      // 文件已存在，返回现有的fileHashId
      return NextResponse.json<ResponseBody<{ fileHashId: string }>>({
        success: true,
        data: {
          fileHashId: existingFile.file_hash_id
        }
      });
    }

    // 处理文件内容
    const processedFiles = await preProcess({
      files: [file],
      processor: processor as 'markitdown' | 'mineru'
    });

    if (processedFiles.length === 0) {
      return NextResponse.json<ResponseBody<null>>({
        success: false,
        data: null,
        msg: 'File processing failed'
      }, { status: 500 });
    }

    const processedFile = processedFiles[0];

    // 生成唯一的fileHashId
    const fileHashId = hash;

    // 存储到Supabase数据库
    const { data: insertedFile, error: insertError } = await supabase
      .from('processed_files')
      .insert({
        file_hash_id: fileHashId,
        filename: name,
        markdown: processedFile.markdown,
        images: processedFile.images,
        session_id: '', // 暂时为空，后续可以关联到具体会话
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30天后过期
        file_size: size,
        mime_type: mimetype,
        processor: processor,
        vectorized: vector
      })
      .select()
      .single();

    if (insertError) {
      console.error('Database insert error:', insertError);
      return NextResponse.json<ResponseBody<null>>({
        success: false,
        data: null,
        msg: 'Failed to save file to database'
      }, { status: 500 });
    }

    // 如果需要进行向量化处理
    if (vector) {
      // TODO: 这里可以添加向量化处理的逻辑
      // 比如调用向量化服务，将文件内容转换为向量并存储
      console.log('Vector processing requested for file:', fileHashId);
    }

    return NextResponse.json<UploadFileResponse>({
      success: true,
      data: {
        fileHashId,
        fileContent: returnContent ? processedFile.markdown :undefined
      }
    });

  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json<ResponseBody<null>>({
      success: false,
      data: null,
      msg: 'Internal server error'
    }, { status: 500 });
  }
}

import { useState, useCallback } from "react";
import { UIFile } from "../components/FileList";
import { avaliableMIMETypeSchema } from "../types";
import { getChatSessionData, mergeChatSessionData } from "../store";
import{calculateFileHashPre, uploadFilePre} from "@/app/v1/utils/fileProcessing";

// 管理一个会话中使用的文件
export const useFile = () => {
  const [fileList, setFileList] = useState<UIFile[]>([]);

  // 计算文件hash
  const calculateFileHash = useCallback((file: File): Promise<string> => {
    return calculateFileHashPre(file);
  }, []);

  // 上传文件到服务器
  const uploadFile = useCallback(async (
      file: File,
      hash: string,
      processor: string,
      vector: boolean = false) => {
    return uploadFilePre(file, hash, processor, vector);
  }, []);

  const addFile = useCallback(async (sessionId: string, file: File, processor: string = 'markitdown', vector: boolean = false) => {
    try {
      // 创建临时文件项，显示处理中状态
      const tempFile: UIFile = {
        file,
        name: file.name,
        size: file.size,
        mimetype: avaliableMIMETypeSchema.parse(file.type),
        isProcessing: true,
        hash: '',
      };

      setFileList(prev => [...prev, tempFile]);

      // 计算文件hash
      const hash = await calculateFileHash(file);
      
      // 更新文件项，添加hash
      setFileList(prev => prev.map(f => 
        f.file === file ? { ...f, hash } : f
      ));

      // 上传文件到服务器
      await uploadFile(file, hash, processor, vector);
      
      // 更新文件项，标记为处理完成
      setFileList(prev => prev.map(f => 
        f.file === file ? { ...f, isProcessing: false } : f
      ));
      // 更新会话中的文件hashId列表
      const sessionData = await getChatSessionData(sessionId);
      if (sessionData) {
        mergeChatSessionData(sessionId, {
          messages: sessionData.messages,
          files: [...(sessionData.files || []), {
            file,
            name: file.name,
            size: file.size,
            mimetype: avaliableMIMETypeSchema.parse(file.type),
            isProcessing: false,
            hash,
          }],
        });
      }
    } catch (error) {
      console.error('Error processing file:', error);
      // 移除失败的文件
      setFileList(prev => prev.filter(f => f.file !== file));
      throw error;
    }
  }, [calculateFileHash, uploadFile]);

  const removeFile = useCallback((index: number) => {
    setFileList(prev => prev.filter((_, i) => i !== index));
  }, []);

  return {
    fileList,
    addFile,
    removeFile,
    setFileList
  };
};
'use client';

import { useState } from 'react';
import { useFileUpload } from '@/app/hooks/useFileUpload';
import { FileProcessor, FileProcessors } from '@/app/types';

interface FileUploadProps {
  onFileUploaded: (fileSessionId: string, fileName: string) => void;
}

export default function FileUpload({ onFileUploaded }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processor, setProcessor] = useState<FileProcessor>('markitdown');
  const fileUploadMutation = useFileUpload();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    fileUploadMutation.mutate(
      { file: selectedFile, processor },
      {
        onSuccess: (data) => {
          onFileUploaded(data.fileSessionId, selectedFile.name);
          setSelectedFile(null);
          // 重置文件输入
          const fileInput = document.getElementById('file-input') as HTMLInputElement;
          if (fileInput) fileInput.value = '';
        },
      }
    );
  };

  const getSupportedFormats = (processor: FileProcessor) => {
    switch (processor) {
      case 'markitdown':
        return 'PDF, DOCX, XLSX, PPTX';
      case 'mineru':
        return 'PDF';
      default:
        return '';
    }
  };

  return (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4 bg-white dark:bg-gray-800">
      <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">文件上传</h3>
      
      {/* 处理器选择 */}
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          选择处理器:
        </label>
        <select
          value={processor}
          onChange={(e) => setProcessor(e.target.value as FileProcessor)}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        >
          {FileProcessors.map((proc) => (
            <option key={proc} value={proc}>
              {proc} - 支持格式: {getSupportedFormats(proc)}
            </option>
          ))}
        </select>
      </div>

      {/* 文件选择 */}
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          选择文件:
        </label>
        <input
          id="file-input"
          type="file"
          onChange={handleFileSelect}
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          accept={processor === 'mineru' ? '.pdf' : '.pdf,.docx,.xlsx,.pptx'}
        />
      </div>

      {/* 选中的文件信息 */}
      {selectedFile && (
        <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-md">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            已选择: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        </div>
      )}

      {/* 上传按钮 */}
      <button
        onClick={handleUpload}
        disabled={!selectedFile || fileUploadMutation.isPending}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {fileUploadMutation.isPending ? '上传中...' : '上传文件'}
      </button>

      {/* 错误信息 */}
      {fileUploadMutation.isError && (
        <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-md">
          <p className="text-sm text-red-800 dark:text-red-200">
            上传失败: {fileUploadMutation.error?.message}
          </p>
        </div>
      )}
    </div>
  );
}

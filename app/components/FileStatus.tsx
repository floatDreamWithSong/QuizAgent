'use client';

interface UploadedFile {
  sessionId: string;
  fileName: string;
  uploadedAt: Date;
}

interface FileStatusProps {
  uploadedFiles: UploadedFile[];
  onRemoveFile: (sessionId: string) => void;
}

export default function FileStatus({ uploadedFiles, onRemoveFile }: FileStatusProps) {
  if (uploadedFiles.length === 0) {
    return null;
  }

  return (
    <div className="border border-green-300 dark:border-green-600 rounded-lg p-4 mb-6 bg-green-50 dark:bg-green-900/30">
      <h3 className="text-lg font-semibold mb-3 text-green-800 dark:text-green-200">已上传文件</h3>
      
      <div className="space-y-2">
        {uploadedFiles.map((file) => (
          <div
            key={file.sessionId}
            className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 border border-green-200 dark:border-green-700 rounded-md"
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-800 dark:text-gray-200">
                {file.fileName}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {file.uploadedAt.toLocaleTimeString()}
              </span>
            </div>
            
            <button
              onClick={() => onRemoveFile(file.sessionId)}
              className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              title="移除文件"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      
      <div className="mt-3 p-2 bg-green-100 dark:bg-green-800/30 border border-green-200 dark:border-green-700 rounded-md">
        <p className="text-sm text-green-800 dark:text-green-200">
          ✓ 文件已成功处理，可以开始对话
        </p>
      </div>
    </div>
  );
}

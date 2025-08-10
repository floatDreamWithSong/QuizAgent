'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';
import FileUpload from './components/FileUpload';
import FileStatus from './components/FileStatus';
import AnimatedMarkdown from './components/AnimatedMarkdown';

interface UploadedFile {
  sessionId: string;
  fileName: string;
  uploadedAt: Date;
}

export default function Chat() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  
  const { messages, sendMessage, status,stop } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    })
  });

  const handleFileUploaded = (sessionId: string, fileName: string) => {
    const newFile: UploadedFile = {
      sessionId,
      fileName,
      uploadedAt: new Date(),
    };
    setUploadedFiles(prev => [...prev, newFile]);
  };

  const handleStart = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (canSendMessage) {
      sendMessage(undefined,{
        body: {
          fileSessionIds: uploadedFiles.length > 0 ? uploadedFiles.map(file => file.sessionId) : undefined,
        }
      });
    }
  }

  const handleRemoveFile = (sessionId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.sessionId !== sessionId));
  };

  const canSendMessage = uploadedFiles.length > 0;
  
  return (
    <div className="flex h-screen">
      {/* 左侧：AI输出区域 */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4" style={
          {
            scrollBehavior: 'smooth',
            scrollbarWidth: 'thin',
          }
        }>
          
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <p className="text-lg mb-2">欢迎使用AI助手</p>
                <p className="text-sm">上传文件并点击开始工作来开始对话</p>
              </div>
            </div>
          )}
          
          {/* 聊天消息 */}
          {messages.map(message => (
            <div key={message.id} className="whitespace-pre-wrap">
              {/* {message.role === 'user' 
              ? <div className='text-gray-500 bg-blue-300/30 rounded-md p-3 mb-2'>User: </div> 
              : <div className='text-gray-500 bg-green-300/30 rounded-md p-3 mb-2'>AI: </div>} */}
              {message.parts.map((part, i) => {
                switch (part.type) {
                  case 'text':
                    if(part.text.trim() === '') {
                      return null;
                    }
                    return <div key={`${message.id}-${i}`} className="ml-4">
                      <AnimatedMarkdown stream={part.text} />
                    </div>;
                  case 'reasoning':
                    return <div className='italic bg-gray-500/30 ml-4 p-2 rounded' key={`${message.id}-${i}`}>{part.text}</div>;
                  // case 'tool-weather':
                  // case 'tool-convertFahrenheitToCelsius':
                  //   return (
                  //     <pre key={`${message.id}-${i}`}>
                  //       {JSON.stringify(part, null, 2)}
                  //     </pre>
                  //   );
                }
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 右侧：用户操作区域 */}
      <div className="w-96 border-l border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 p-6 flex flex-col">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">操作面板</h2>
        
        {/* 文件上传区域 */}
        <FileUpload onFileUploaded={handleFileUploaded} />
        
        {/* 文件状态显示 */}
        <FileStatus 
          uploadedFiles={uploadedFiles}
          onRemoveFile={handleRemoveFile}
        />
        
        {/* 开始工作按钮区域 */}
        <div className="mt-auto">
          <form onSubmit={handleStart}>
            {!canSendMessage && (
              <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md mb-4 text-center">
                请先上传并处理文件
              </div>
            )}
            {
              status === 'submitted' && (
                <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded-md mb-4 text-center">
                  正在连接...
                </div>
              )
            }
            {
              status === 'streaming' && (
                <div className="text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-2 rounded-md mb-4 text-center">
                  正在生成...
                <button 
                  type='button' 
                  onClick={stop}
                  className='w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md transition-colors'
                >
                  停止
                </button>
                </div>
              )
            }
            {
              status === 'error' && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md mb-4 text-center">
                  发生错误
                </div>
              )
            }
            <button 
              type='submit' 
              disabled={!canSendMessage || status === 'submitted' || status === 'streaming'}
              className='w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md transition-colors'
            >
              {canSendMessage ? '开始工作' : '请上传文件'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
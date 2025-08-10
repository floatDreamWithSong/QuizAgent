import { useMutation } from '@tanstack/react-query';
import { FileProcessor } from '@/app/types';

interface FileUploadParams {
  file: File;
  processor: FileProcessor;
}

interface FileUploadResponse {
  success: boolean;
  fileSessionId: string;
}

const uploadFile = async ({ file, processor }: FileUploadParams): Promise<FileUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('processor', processor);
  
  const response = await fetch('/api/file', {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }
  
  return response.json();
};

export const useFileUpload = () => {
  return useMutation({
    mutationFn: uploadFile,
    onSuccess: (data) => {
      console.log('File uploaded successfully:', data);
    },
    onError: (error) => {
      console.error('File upload failed:', error);
    },
  });
};

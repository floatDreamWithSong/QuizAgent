import { UploadFileResponse } from "../types/api";

// 计算文件hash
export const calculateFileHashPre = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const worker = new Worker('/file-hash.js');

            worker.onmessage = (e) => {
                if (e.data.hash) {
                    resolve(e.data.hash);
                }
            };

            worker.onerror = (error) => {
                reject(error);
            };

            worker.postMessage({ file, chunkSize: 2 * 1024 * 1024 }); // 2MB chunks
        });
    };

    // 上传文件到服务器
   export const uploadFilePre = async (
       file: File,
       hash: string,
       processor: string,
       vector: boolean = false, returnContent: boolean = false) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', file.name);
        formData.append('size', file.size.toString());
        formData.append('mimetype', file.type);
        formData.append('hash', hash);
        formData.append('processor', processor);
        formData.append('vector', vector.toString());
        if(returnContent) formData.append('returnContent', 'true')

        try {
            const response = await fetch('/v1/api/file', {
                method: 'POST',
                body: formData,
            });
            return (await response.json()) as UploadFileResponse;

        } catch (error) {
            console.error('File upload error:', error);
            throw error;
        }
    };

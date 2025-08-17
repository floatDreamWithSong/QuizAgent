import { PromptInputButton } from "@/components/ai-elements/prompt-input";
import { UploadIcon } from "lucide-react";
import { AvaliableMIMETypesList } from "../types";

export default function UploadFileButton({
  onUpload,
}: {
  onUpload: (file: File) => void;
}) {

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 选择文件后立即上传
      onUpload(file);
      // 清空input值，允许重复选择同一文件
      e.target.value = '';
    }
  };

  return (
    <div className="relative">
      <PromptInputButton asChild>
        <label htmlFor="file-upload" className="cursor-pointer">
          <UploadIcon className="w-4 h-4" />
        </label>
      </PromptInputButton>
      <input 
        id="file-upload"
        type="file" 
        onChange={handleFileSelect}
        className="hidden"
        accept={AvaliableMIMETypesList.join(',')}
      />
    </div>
  );
}

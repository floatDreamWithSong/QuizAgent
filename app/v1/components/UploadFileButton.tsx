import { PromptInputButton } from "@/components/ai-elements/prompt-input";
import { UploadIcon } from "lucide-react";
import { AvaliableMIMETypesList, AvaliableMIMETypesShortnameList } from "../types";
import { toast } from "sonner";

export default function UploadFileButton({
  onUpload,
}: {
  onUpload: (file: File) => void;
}) {

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(!file.type){
        toast.error(`文件类型错误，接受到的文件类型为:${file.type}，预期类型为:${AvaliableMIMETypesShortnameList.join(',')}`)
        return
      }
      // 选择文件后立即上传
      onUpload(file);
      // 清空input值，允许重复选择同一文件
      e.target.value = '';
    }
  };

  return (
    <div className="relative">
      <PromptInputButton variant={'outline'} asChild>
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

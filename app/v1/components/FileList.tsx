import { FileIcon, Loader2Icon, XIcon } from "lucide-react";
import { AvaliableMIMEType } from "../types";
import { UploadFile } from "../types/api";

export interface UIFile extends UploadFile {
  isProcessing: boolean;
}

export default function FileList({
  fileList,
  onRemoveFile,
}: {
  fileList: UIFile[];
  onRemoveFile: (index: number) => void;
}) {
  const handleIconClick = (
    e: React.MouseEvent<SVGSVGElement>,
    index: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Icon clicked for index:", index);
    onRemoveFile(index);
  };

  if (fileList.length === 0) {
    return null;
  }

  return (
    <div className="w-full p-2">
      <div
        className="flex flex-nowrap gap-2 pb-2 overflow-x-auto rounded-md"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "gray transparent",
        }}
      >
        {fileList.map((file, index) => (
          <div
            key={index}
            className="flex-shrink-0 bg-secondary rounded-md px-3 py-2 "
          >
            <div className="flex items-center space-x-2">
              {
                file.isProcessing ? <Loader2Icon className="animate-spin" size={16} /> : <FileIcon size={16} />
              }
              <span className="text-sm truncate max-w-32" title={file.name}>
                {file.name}
              </span>
              <XIcon
                size={16}
                className="text-gray-400 hover:text-red-400 cursor-pointer flex-shrink-0 transition-colors duration-200"
                onClick={(e) => handleIconClick(e, index)}
                data-index={index}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { Input } from "@/components/ui/input";
import { useCallback, useState } from "react";
import { useEffectOnce } from "../../utils/once";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import UploadReferFileButton from "../UploadReferFileButton";
import { useReferenceFile } from "../../utils/referenceFile";
export default function HumanConfirm({
  isOpen,
  onConfirm,
  onReject,
  title = "请确认是否继续执行该操作",
  description,
  yoloMode,
  onUpload,
}: {
  isOpen: boolean;
  onConfirm: () => void;
  onReject: (reason: string) => void;
  title?: string;
  description: string;
  yoloMode: boolean;
  onUpload?: (file: File) => void;
}) {
  const [reason, setReason] = useState<string>("");
  const { isUploading } = useReferenceFile();
  const handleConfirm = useCallback(() => {
    onConfirm();
  }, [onConfirm]);
  const handleReject = useCallback(() => {
    onReject(reason);
  }, [onReject, reason]);
  useEffectOnce(() => {
    if (yoloMode && isOpen) {
      console.log("before useEffect", yoloMode, isOpen);
      onConfirm();
    }
  }, yoloMode && isOpen);
  return (
    <>
      {!yoloMode && isOpen && (
        <Card className="space-y-3">
          <CardHeader>
            <CardTitle >
              {title}
            </CardTitle>
            <CardDescription >{description}...</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {onUpload && (
              <div className="mt-4">
                <span className="mb-2 block">参考试卷上传（可选）:</span>
                {isUploading ? (
                  <div>上传中...</div>
                ) : (
                  <UploadReferFileButton onUpload={onUpload} />
                )}
              </div>
            )}
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="若拒绝，请输入拒绝原因"
            />
            <div className="flex justify-end gap-2">
              <Button onClick={handleConfirm}>确认</Button>
              <Button variant="outline" onClick={handleReject}>
                拒绝
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}

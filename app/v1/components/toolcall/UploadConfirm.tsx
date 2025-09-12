import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import {useCallback, useState} from "react";
import { useEffectOnce } from "../../utils/once";
import {useReferenceFile} from "@/app/v1/utils/referenceFile";
import UploadReferFileButton from "@/app/v1/components/UploadReferFileButton";

export default function UploadConfirm({
                                         isOpen,
                                         onConfirm,
                                         onReject,
                                         onUpload,
                                         title = "请确认是否继续执行该操作",
                                         description,
                                         yoloMode,
                                     }: {
    isOpen: boolean;
    onConfirm: () => void;
    onReject: (reason: string) => void;
    onUpload: (file: File) => void;
    title?: string;
    description: string;
    yoloMode: boolean;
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
        <AlertDialog open={!yoloMode && isOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                    {/* 将文件上传区域移出 AlertDialogDescription */}
                    <div className="mt-4">
                        <span className="mb-2 block">参考试卷上传（可选）:</span>
                        {isUploading ? (
                            <div>上传中...</div>
                        ) :(
                            <UploadReferFileButton onUpload={onUpload} />
                        )}
                    </div>
                    <Input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="拒绝原因"
                    />
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={handleReject}>拒绝</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirm}>确认</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};


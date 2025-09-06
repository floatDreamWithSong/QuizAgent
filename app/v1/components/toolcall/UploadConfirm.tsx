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
import {useCallback, useRef, useState} from "react";
import { useEffectOnce } from "../../utils/once";
import UploadFileButton from "../UploadFileButton";
import { supabase } from "@/app/lib/supabase";

export default function UploadConfirm({
                                         isOpen,
                                         onConfirm,
                                         onReject,
                                         title = "请确认是否继续执行该操作",
                                         description,
                                         yoloMode,
                                     }: {
    isOpen: boolean;
    onConfirm: (referencePaper?: string) => void;
    onReject: (reason: string) => void;
    title?: string;
    description: string;
    yoloMode: boolean;
}) {
    const [reason, setReason] = useState<string>("");
    const [isUploading, setIsUploading] = useState(false);
    const [referencePaper, setReferencePaper] = useState<string | undefined>(undefined);

    const handleConfirm = useCallback(() => {
        onConfirm(referencePaper);
    }, [onConfirm, referencePaper]);

    const handleReject = useCallback(() => {
        onReject(reason);
    }, [onReject, reason]);

    //使用useCallback包装回调函数
    const handleFileUpload = useCallback(async (file: File) => {
        console.log('[UploadConfirm] Selected file:', file);
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        // 调用文件上传接口
        const res = await fetch("/api/file", { method: "POST", body: formData });
        const data = await res.json();
        // 查询解析后的markdown
        const { data: refFile } = await supabase
            .from("processed_files")
            .select("markdown")
            .eq("file_hash_id", data.data.fileHashId)
            .single();
        if (!refFile) {
            console.warn(`[UploadConfirm] No file found for hash ${data.data.fileHashId}`);
            setIsUploading(false);
            return;
        }
        console.log('[UploadConfirm] Reference paper markdown:', refFile.markdown); // 添加日志输出
        setReferencePaper(refFile.markdown);
        setIsUploading(false);
    }, []);
    // 使用ref确保回调稳定性
    const handleFileUploadRef = useRef(handleFileUpload);
    handleFileUploadRef.current = handleFileUpload;

    useEffectOnce(() => {
        if (yoloMode && isOpen) {
            console.log("before useEffect", yoloMode, isOpen);
            onConfirm(undefined);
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
                        ) : referencePaper ? (
                            <div className="text-sm text-green-600">参考试卷已上传</div>
                        ) : (
                            <UploadFileButton onUpload={handleFileUploadRef.current} />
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


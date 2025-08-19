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
import { useCallback, useState } from "react";
import { useEffectOnce } from "../../utils/once";
export default function HumanConfirm({
  isOpen,
  onConfirm,
  onReject,
  title = "请确认是否继续执行该操作",
  description,
  yoloMode,
}: {
  isOpen: boolean;
  onConfirm: () => void;
  onReject: (reason: string) => void;
  title?: string;
  description: string;
  yoloMode: boolean;
}) {
  const [reason, setReason] = useState<string>("");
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
          <AlertDialogDescription>{description}</AlertDialogDescription>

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
}

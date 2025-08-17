import { PromptInputButton } from "@/components/ai-elements/prompt-input";
import { Sparkle } from "lucide-react";

export default function YoloButton({
  yoloMode,
  setYoloMode,
}: {
  yoloMode: boolean;
  setYoloMode: (yoloMode: boolean) => void;
}) {
  return (
    <PromptInputButton
    variant={yoloMode ? "default" : "ghost"}
    onClick={() => setYoloMode(!yoloMode)}
  >
    <Sparkle size={16} />
    <span>Yolo Mode {yoloMode ? "开启" : "关闭"}</span>
  </PromptInputButton>
  )
}
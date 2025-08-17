import { PromptInputButton } from "@/components/ai-elements/prompt-input";
import { Plus } from "lucide-react";

export default function CreateNewChat({
  handleNewSession,
}: {
  handleNewSession: () => void;
}) {
  return (
    <PromptInputButton
    variant="outline"
    onClick={handleNewSession}
  >
    <Plus size={16} />
    <span>新会话</span>
  </PromptInputButton>
  )
}
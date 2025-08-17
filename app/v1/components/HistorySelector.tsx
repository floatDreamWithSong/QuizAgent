import { PromptInputModelSelect, PromptInputModelSelectTrigger, PromptInputModelSelectValue, PromptInputModelSelectContent, PromptInputModelSelectItem } from "@/components/ai-elements/prompt-input";
import { HistoryItem } from "../types";

export default function HistorySelector({
  historySessions,
  sessionId,
  handleHitorySessionChange,
}: {
  historySessions: HistoryItem[];
  sessionId: string;
  handleHitorySessionChange: (value: string) => void;
}) {
  if (historySessions.length === 0) {
    return null;
  }
  return (
    <PromptInputModelSelect
    onValueChange={handleHitorySessionChange}
    value={sessionId}
  >
    <PromptInputModelSelectTrigger className="max-w-48">
      <PromptInputModelSelectValue placeholder="选择会话" />
    </PromptInputModelSelectTrigger>
    <PromptInputModelSelectContent>
      {historySessions.map((session) => (
        <PromptInputModelSelectItem
          key={session.sessionId}
          value={session.sessionId}
        >
          {session.title}
        </PromptInputModelSelectItem>
      ))}
    </PromptInputModelSelectContent>
  </PromptInputModelSelect>
  )
}
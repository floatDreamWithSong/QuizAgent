import { Actions, Action } from "@/components/ai-elements/actions";
import { Response } from "@/components/ai-elements/response";
import { UIDataTypes, UIMessage, UIMessagePart, UITools } from "ai";
import { RefreshCcwIcon, CopyIcon } from "lucide-react";
export default function CustomMessage({
  message,
  status,
  part,
  regenerate,
  isLastMessage,
}: {
  message: UIMessage;
  status: string;
  part: UIMessagePart<UIDataTypes, UITools>;
  regenerate: () => void;
  isLastMessage: boolean;
}) {
  if (part.type !== "text") {
    return null;
  }
  return (
    <div className="animate-in fade-in-0 duration-500">
      <Response className="w-full mb-2">{part.text}</Response>
      {message.role === "assistant" &&
        isLastMessage &&
        status === "ready" && (
          <Actions>
            <Action onClick={() => regenerate()} label="Retry">
              <RefreshCcwIcon className="size-3" />
            </Action>
            <Action
              onClick={() => navigator.clipboard.writeText(part.text)}
              label="Copy"
            >
              <CopyIcon className="size-3" />
            </Action>
          </Actions>
        )}
    </div>
  );
}

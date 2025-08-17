import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { UIDataTypes, UIMessagePart, UITools } from "ai";

export default function CustomReason({
  status,
  part,
}: {
  status: string;
  part: UIMessagePart<UIDataTypes, UITools>;
}) {
  if (part.type !== "reasoning") {
    return null;
  }
  return (
    <Reasoning
      className="w-full bg-black/20 rounded-md tracking-tighter p-2"
      isStreaming={status === "streaming"}
    >
      <ReasoningTrigger />
      <ReasoningContent>{part.text}</ReasoningContent>
    </Reasoning>
  );
}

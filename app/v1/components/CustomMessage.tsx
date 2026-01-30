import { Response } from "@/components/ai-elements/response";
import { Separator } from "@/components/ui/separator";
import { UIDataTypes, UIMessagePart, UITools } from "ai";
export default function CustomMessage({
  part,
}: {
  part: UIMessagePart<UIDataTypes, UITools>;
}) {
  if (part.type !== "text") {
    return null;
  }
  return (
    <div className="animate-in fade-in-0 duration-500 mb-4">
      <Response className="w-full mb-2">{part.text}</Response>
      <Separator className="bg-primary"  />
    </div>
  );
}

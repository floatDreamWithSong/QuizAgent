import { PromptInputModelSelect, PromptInputModelSelectTrigger, PromptInputModelSelectValue, PromptInputModelSelectContent, PromptInputModelSelectItem } from "@/components/ai-elements/prompt-input";
import { documentParsersSelection } from "../config";

export default function ParserSelector({
  handleParserChange,
  parser,
}: {
  handleParserChange: (value: string) => void;
  parser: string;
}) {
  return (
    <PromptInputModelSelect
    onValueChange={handleParserChange}
    value={parser}
  >
    <PromptInputModelSelectTrigger>
      <PromptInputModelSelectValue />
    </PromptInputModelSelectTrigger>
    <PromptInputModelSelectContent>
      {documentParsersSelection.map((parser) => (
        <PromptInputModelSelectItem
          key={parser.value}
          value={parser.value}
        >
          {parser.name}
        </PromptInputModelSelectItem>
      ))}
    </PromptInputModelSelectContent>
  </PromptInputModelSelect>
  )
}
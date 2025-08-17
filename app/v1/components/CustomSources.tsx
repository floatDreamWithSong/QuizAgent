import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/source";
import { UIDataTypes, UIMessage, UITools } from "ai";

export default function CustomSources({message}: {message: UIMessage<unknown, UIDataTypes, UITools>}) {
  return (
    <Sources>
      {message.parts.map((part, i) => {
        switch (part.type) {
          case "source-url":
            return (
              <div key={`${message.id}-${i}-source`}>
                <SourcesTrigger
                  count={
                    message.parts.filter((part) => part.type === "source-url")
                      .length
                  }
                />
                <SourcesContent key={`${message.id}-${i}`}>
                  <Source
                    key={`${message.id}-${i}`}
                    href={part.url}
                    title={part.url}
                  />
                </SourcesContent>
              </div>
            );
        }
      })}
    </Sources>
  );
}

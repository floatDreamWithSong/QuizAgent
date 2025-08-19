import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/components/ai-elements/source";

export default function CustomSources({ ref_list }: { ref_list: string[] }) {
  return (
    <Sources>
      <SourcesTrigger count={ref_list.length} />
      <SourcesContent>
        {ref_list.map((ref, index) => (
          <Source key={index} title={ref} />
        ))}
      </SourcesContent>
    </Sources>
  );
}

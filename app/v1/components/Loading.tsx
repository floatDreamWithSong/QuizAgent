import { BrainIcon } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex items-center mb-4">
      <BrainIcon className="animate-pulse" />
      {Array.from({ length: 3 }).map((_, index) => (
        <span
          key={index}
          className="animate-pulse ml-1 font-bold"
          style={{
            animationDelay: `${index * 0.3}s`,
          }}
        >
          ·
        </span>
      ))}
    </div>
  );
}

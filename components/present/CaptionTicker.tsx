import { cn } from "@/lib/cn";
import type { Caption } from "@/lib/rooms/types";

const VISIBLE_CHARACTERS = 220;

interface CaptionTickerProps {
  captions: Caption[];
  interim: string;
  large?: boolean;
  className?: string;
}

/** The last couple of lines of speech, sized for a projector. */
export default function CaptionTicker({ captions, interim, large, className }: CaptionTickerProps) {
  const text = recentText(captions, interim);
  if (!text) return null;

  return (
    <div
      className={cn(
        "rounded-xl bg-black/80 px-5 py-3 text-center font-bold leading-relaxed text-white backdrop-blur",
        large ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl",
        className,
      )}
      dir="auto"
    >
      {text}
    </div>
  );
}

function recentText(captions: Caption[], interim: string): string {
  const text = [...captions.slice(-2).map((caption) => caption.text), interim]
    .filter(Boolean)
    .join(" ");

  if (text.length <= VISIBLE_CHARACTERS) return text;

  const tail = text.slice(-VISIBLE_CHARACTERS);
  return `…${tail.slice(tail.indexOf(" ") + 1)}`;
}

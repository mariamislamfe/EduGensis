/* eslint-disable @next/next/no-img-element -- slides are local data URLs */
import { cn } from "@/lib/cn";

interface SlideViewProps {
  text: string;
  image?: string;
  label: string;
  className?: string;
}

/** A slide in a 16:9 frame: the rendered picture if there is one, otherwise its text. */
export default function SlideView({ text, image, label, className }: SlideViewProps) {
  const lines = text.split("\n").filter(Boolean);

  return (
    <figure
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-xl border border-line bg-white [container-type:inline-size]",
        className,
      )}
    >
      {image ? (
        <img src={image} alt={text || label} className="h-full w-full object-contain" />
      ) : (
        <div className="flex h-full flex-col justify-center gap-[2.5%] overflow-hidden bg-white p-[6%] text-neutral-900">
          {lines.length === 0 ? (
            <p className="text-center text-neutral-400">{label}</p>
          ) : (
            <>
              <p dir="auto" className="text-[clamp(1rem,3.2cqw,2.6rem)] font-bold leading-tight">
                {lines[0]}
              </p>
              {lines.slice(1, 9).map((line, index) => (
                <p key={index} dir="auto" className="text-[clamp(0.8rem,1.9cqw,1.5rem)] leading-snug text-neutral-700">
                  {line}
                </p>
              ))}
            </>
          )}
        </div>
      )}
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}

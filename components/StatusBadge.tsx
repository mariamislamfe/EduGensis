import { cn } from "@/lib/cn";

export type Status = "live" | "paused" | "ended" | "offline";

const LABELS: Record<Status, string> = {
  live: "مباشر",
  paused: "متوقف مؤقتًا",
  ended: "الحصة انتهت",
  offline: "بيعيد الاتصال…",
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold",
        status === "live" ? "border-live/30 bg-live/10 text-live" : "border-line text-muted",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2 rounded-full",
          status === "live" ? "animate-live-dot bg-live" : "bg-muted",
        )}
      />
      {LABELS[status]}
    </span>
  );
}

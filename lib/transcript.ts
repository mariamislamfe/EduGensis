import type { Caption } from "@/lib/rooms/types";

export function formatTranscript(title: string, captions: Caption[]): string {
  const header = title ? `${title}\n${"=".repeat(title.length)}\n\n` : "";
  const lines = captions.map((caption) => `[${formatTime(caption.at)}] ${caption.text}`);
  return header + lines.join("\n") + "\n";
}

export function downloadTranscript(title: string, captions: Caption[]) {
  const blob = new Blob([formatTranscript(title, captions)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${title || "transcript"}-${new Date().toISOString().slice(0, 10)}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

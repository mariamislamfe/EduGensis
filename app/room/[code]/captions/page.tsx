import type { Metadata } from "next";
import CaptionsRoom from "@/components/room/CaptionsRoom";

export const metadata: Metadata = { title: "الترجمة المكتوبة" };

export default async function CaptionsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <CaptionsRoom code={code.toUpperCase()} />;
}

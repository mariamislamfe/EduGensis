import type { Metadata } from "next";
import ListenRoom from "@/components/room/ListenRoom";

export const metadata: Metadata = { title: "استماع للشرائح" };

export default async function ListenPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <ListenRoom code={code.toUpperCase()} />;
}

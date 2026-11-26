import { getRoomState } from "@/lib/server/rooms";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const room = getRoomState(code.toUpperCase());

  if (!room) return Response.json({ error: "not_found" }, { status: 404 });

  return Response.json({
    code: room.code,
    title: room.title,
    live: room.live,
    ended: room.ended,
  });
}

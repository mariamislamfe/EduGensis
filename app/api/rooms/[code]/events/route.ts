import { teacherEventSchema } from "@/lib/rooms/types";
import { getRoomState, isRoomKey, publish } from "@/lib/server/rooms";

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();

  if (!getRoomState(code)) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  if (!isRoomKey(code, request.headers.get("x-room-key"))) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const event = teacherEventSchema.safeParse(body);

  if (!event.success) {
    return Response.json({ error: "invalid_event" }, { status: 400 });
  }

  publish(code, event.data);
  return new Response(null, { status: 204 });
}

import { createRoomSchema } from "@/lib/rooms/types";
import { createRoom } from "@/lib/server/rooms";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const input = createRoomSchema.safeParse(body);

  if (!input.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const credentials = createRoom(input.data.title, input.data.language);
  return Response.json(credentials, { status: 201 });
}

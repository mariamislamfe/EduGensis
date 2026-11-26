import type { Status } from "@/components/StatusBadge";
import type { ConnectionStatus } from "@/hooks/useRoomStream";
import type { RoomState } from "@/lib/rooms/types";

export function roomStatus(room: RoomState, connection: ConnectionStatus): Status {
  if (room.ended) return "ended";
  if (connection !== "connected") return "offline";
  return room.live ? "live" : "paused";
}

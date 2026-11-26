import "server-only";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from "@/lib/rooms/code";
import { reduceRoom } from "@/lib/rooms/reducer";
import type {
  RoomCredentials,
  RoomState,
  StreamMessage,
  TeacherEvent,
} from "@/lib/rooms/types";

type Listener = (message: StreamMessage) => void;

interface Room {
  key: string;
  state: RoomState;
  updatedAt: number;
  listeners: Set<Listener>;
}

const ROOM_TTL_MS = 12 * 60 * 60 * 1000;

// Stored on globalThis so all route handlers (and dev reloads) share one map.
const registry = globalThis as typeof globalThis & {
  classroomRooms?: Map<string, Room>;
};
const rooms = (registry.classroomRooms ??= new Map<string, Room>());

export function createRoom(title: string, language: string): RoomCredentials {
  removeIdleRooms();

  const code = generateUniqueCode();
  const key = randomBytes(24).toString("base64url");

  rooms.set(code, {
    key,
    updatedAt: Date.now(),
    listeners: new Set(),
    state: {
      code,
      title,
      language,
      live: false,
      ended: false,
      slide: null,
      captions: [],
      interim: "",
    },
  });

  return { code, key };
}

export function getRoomState(code: string): RoomState | null {
  return rooms.get(code)?.state ?? null;
}

export function isRoomKey(code: string, key: string | null): boolean {
  const room = rooms.get(code);
  if (!room || !key) return false;

  const expected = Buffer.from(room.key);
  const received = Buffer.from(key);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function publish(code: string, event: TeacherEvent) {
  const room = rooms.get(code);
  if (!room) return;

  room.state = reduceRoom(room.state, event);
  room.updatedAt = Date.now();
  room.listeners.forEach((listener) => listener(event));
}

export function subscribe(code: string, listener: Listener): () => void {
  const room = rooms.get(code);
  if (!room) return () => {};

  room.listeners.add(listener);
  return () => {
    room.listeners.delete(listener);
  };
}

function generateUniqueCode(): string {
  let code: string;
  do {
    code = Array.from(
      { length: ROOM_CODE_LENGTH },
      () => ROOM_CODE_ALPHABET[randomInt(ROOM_CODE_ALPHABET.length)],
    ).join("");
  } while (rooms.has(code));
  return code;
}

function removeIdleRooms() {
  const cutoff = Date.now() - ROOM_TTL_MS;
  for (const [code, room] of rooms) {
    if (room.updatedAt < cutoff && room.listeners.size === 0) rooms.delete(code);
  }
}

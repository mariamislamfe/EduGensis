export const ROOM_CODE_LENGTH = 5;

// No 0/O or 1/I, so codes are easy to read aloud and type.
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeRoomCode(value: string): string {
  return value
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, ROOM_CODE_LENGTH);
}

export function isValidRoomCode(value: string): boolean {
  if (value.length !== ROOM_CODE_LENGTH) return false;
  return [...value].every((char) => ROOM_CODE_ALPHABET.includes(char));
}

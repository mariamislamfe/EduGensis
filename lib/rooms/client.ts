import type { CreateRoomInput, RoomCredentials, TeacherEvent } from "./types";

export async function createRoom(input: CreateRoomInput): Promise<RoomCredentials> {
  const response = await fetch("/api/rooms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) throw new Error(`Could not create room (${response.status})`);
  return response.json();
}

export async function roomExists(code: string): Promise<boolean> {
  const response = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
  return response.ok;
}

/**
 * Sends teacher events one at a time so they arrive in order. Interim
 * captions and slide changes are superseded by newer ones of the same kind,
 * so stale ones are dropped from the queue instead of being sent late.
 */
export class RoomPublisher {
  private queue: TeacherEvent[] = [];
  private sending = false;

  constructor(private readonly credentials: RoomCredentials) {}

  send(event: TeacherEvent) {
    if (isReplaceable(event)) {
      const kind = kindOf(event);
      this.queue = this.queue.filter((queued) => kindOf(queued) !== kind);
    }

    this.queue.push(event);
    void this.flush();
  }

  private async flush() {
    if (this.sending) return;
    this.sending = true;

    while (this.queue.length > 0) {
      const event = this.queue.shift()!;
      try {
        await this.post(event);
      } catch {
        // A dropped event is recovered by the next one of the same kind.
      }
    }

    this.sending = false;
  }

  private async post(event: TeacherEvent) {
    const { code, key } = this.credentials;
    await fetch(`/api/rooms/${code}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Room-Key": key },
      body: JSON.stringify(event),
      keepalive: event.type === "end",
    });
  }
}

function kindOf(event: TeacherEvent): string {
  if (event.type === "caption") return event.caption.final ? "caption" : "interim";
  return event.type;
}

function isReplaceable(event: TeacherEvent): boolean {
  const kind = kindOf(event);
  return kind === "interim" || kind === "slide" || kind === "live";
}

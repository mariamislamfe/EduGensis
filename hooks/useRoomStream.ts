"use client";

import { useEffect, useRef, useState } from "react";
import { roomExists } from "@/lib/rooms/client";
import { reduceRoom } from "@/lib/rooms/reducer";
import type { RoomState, StreamMessage } from "@/lib/rooms/types";

export type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "not-found";

const RETRY_DELAY_MS = 3000;

/** Subscribes to a room and keeps a live copy of its state. */
export function useRoomStream(code: string, onMessage?: (message: StreamMessage) => void) {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");

  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    let source: EventSource | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;

    const connect = () => {
      source = new EventSource(`/api/rooms/${code}/stream`);

      source.onopen = () => setStatus("connected");

      source.onmessage = (event) => {
        const message = JSON.parse(event.data) as StreamMessage;
        setRoom((current) =>
          message.type === "snapshot" ? message.room : current && reduceRoom(current, message),
        );
        onMessageRef.current?.(message);
      };

      source.onerror = async () => {
        if (disposed) return;
        setStatus("reconnecting");

        // The browser retries on its own unless the server refused the request.
        if (source?.readyState !== EventSource.CLOSED) return;
        source.close();

        const exists = await roomExists(code).catch(() => true);
        if (disposed) return;

        if (exists) retryTimer = setTimeout(connect, RETRY_DELAY_MS);
        else setStatus("not-found");
      };
    };

    connect();

    return () => {
      disposed = true;
      clearTimeout(retryTimer);
      source?.close();
    };
  }, [code]);

  return { room, status };
}

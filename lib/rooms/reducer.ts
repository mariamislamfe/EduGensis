import { MAX_CAPTIONS, type RoomState, type StreamMessage } from "./types";

/**
 * Applies a single stream message to a room. Shared by the server store and
 * the student clients so both sides always agree on the room state.
 */
export function reduceRoom(room: RoomState, message: StreamMessage): RoomState {
  switch (message.type) {
    case "snapshot":
      return message.room;

    case "slide":
      return { ...room, slide: message.slide };

    case "caption": {
      const { caption } = message;
      if (!caption.final) return { ...room, interim: caption.text };
      if (!caption.text) return { ...room, interim: "" };

      return {
        ...room,
        captions: [...room.captions, caption].slice(-MAX_CAPTIONS),
        interim: "",
      };
    }

    case "live":
      return { ...room, live: message.live, interim: message.live ? room.interim : "" };

    case "end":
      return { ...room, live: false, ended: true, interim: "" };
  }
}

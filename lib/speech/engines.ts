import { BrowserSpeaker, isBrowserSpeechSupported } from "./browser-speaker";
import { BrowserTranscriber, isBrowserTranscriptionSupported } from "./browser-transcriber";
import type { Speaker, Transcriber, TranscriberEvents } from "./types";

/**
 * Single place where speech engines are created. To use another engine,
 * implement `Transcriber` / `Speaker` from `./types` and return it here.
 */
export function createTranscriber(events: TranscriberEvents): Transcriber {
  return new BrowserTranscriber(events);
}

export function createSpeaker(): Speaker {
  return new BrowserSpeaker();
}

export function isTranscriptionSupported(): boolean {
  return isBrowserTranscriptionSupported();
}

export function isSpeechSupported(): boolean {
  return isBrowserSpeechSupported();
}

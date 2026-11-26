/**
 * Speech engine contracts. The app only talks to these interfaces, so a
 * different recognizer or voice (a hosted service, an on-device model, ...)
 * can replace the browser engines without touching any UI code.
 * See `lib/speech/engines.ts` for where engines are chosen.
 */

export interface TranscriptChunk {
  text: string;
  /** False while the phrase is still being recognized and may change. */
  final: boolean;
}

export type TranscriberError = "unsupported" | "permission" | "network" | "unknown";

export interface TranscriberEvents {
  onChunk: (chunk: TranscriptChunk) => void;
  onListeningChange: (listening: boolean) => void;
  onError: (error: TranscriberError) => void;
}

export interface Transcriber {
  start(language: string): void;
  stop(): void;
}

export interface SpeechSegment {
  text: string;
  /** BCP 47 tag, e.g. "ar-EG". */
  language: string;
}

export interface SpeakOptions {
  rate?: number;
  voiceId?: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  language: string;
}

export interface Speaker {
  /** Resolves when everything was spoken or speech was cancelled. */
  speak(segments: SpeechSegment[], options?: SpeakOptions): Promise<void>;
  cancel(): void;
  listVoices(): Promise<VoiceOption[]>;
}

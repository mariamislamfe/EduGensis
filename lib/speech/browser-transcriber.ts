import type { Transcriber, TranscriberEvents } from "./types";

// The Web Speech API is not part of TypeScript's DOM typings yet.
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}

interface RecognitionResultEvent {
  readonly resultIndex: number;
  readonly results: ArrayLike<RecognitionResult>;
}

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionConstructor = new () => Recognition;

function getRecognitionConstructor(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as Record<string, RecognitionConstructor | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function isBrowserTranscriptionSupported(): boolean {
  return getRecognitionConstructor() !== null;
}

const RESTART_DELAY_MS = 250;
const NETWORK_RETRY_DELAY_MS = 2000;

/**
 * Continuous speech recognition on top of the browser's SpeechRecognition.
 * Browsers end a recognition session after a pause or a time limit, so the
 * session is restarted until `stop()` is called.
 */
export class BrowserTranscriber implements Transcriber {
  private recognition: Recognition | null = null;
  private active = false;
  private language = "ar-EG";
  private restartDelay = RESTART_DELAY_MS;
  private restartTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly events: TranscriberEvents) {}

  start(language: string) {
    if (!getRecognitionConstructor()) {
      this.events.onError("unsupported");
      return;
    }

    this.stop();
    this.language = language;
    this.active = true;
    this.listen();
    this.events.onListeningChange(true);
  }

  stop() {
    const wasActive = this.active;
    this.active = false;
    clearTimeout(this.restartTimer);

    if (this.recognition) {
      this.recognition.onend = null;
      this.recognition.stop();
      this.recognition = null;
    }

    if (wasActive) this.events.onListeningChange(false);
  }

  private listen() {
    const Recognition = getRecognitionConstructor()!;
    const recognition = new Recognition();

    recognition.lang = this.language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      this.restartDelay = RESTART_DELAY_MS;
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript.trim();

        if (result.isFinal) {
          if (text) this.events.onChunk({ text, final: true });
        } else {
          interim += `${text} `;
        }
      }

      this.events.onChunk({ text: interim.trim(), final: false });
    };

    recognition.onerror = ({ error }) => {
      if (error === "no-speech" || error === "aborted") return;

      if (error === "not-allowed" || error === "service-not-allowed") {
        this.events.onError("permission");
        this.stop();
        return;
      }

      if (error === "network") {
        this.restartDelay = NETWORK_RETRY_DELAY_MS;
        this.events.onError("network");
        return;
      }

      this.events.onError("unknown");
    };

    recognition.onend = () => {
      if (!this.active) return;
      this.restartTimer = setTimeout(() => {
        if (this.active) this.listen();
      }, this.restartDelay);
    };

    this.recognition = recognition;
    recognition.start();
  }
}

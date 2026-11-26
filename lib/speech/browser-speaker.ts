import { splitForSpeech } from "./text";
import type { SpeakOptions, Speaker, SpeechSegment, VoiceOption } from "./types";

export function isBrowserSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

const VOICES_TIMEOUT_MS = 1500;

/**
 * Text-to-speech on top of the browser's speechSynthesis. Long text is split
 * into short utterances because some browsers silently stop speaking after
 * roughly fifteen seconds of a single utterance.
 */
export class BrowserSpeaker implements Speaker {
  private generation = 0;

  async speak(segments: SpeechSegment[], options: SpeakOptions = {}) {
    if (!isBrowserSpeechSupported()) return;

    this.cancel();
    const generation = this.generation;
    const voices = window.speechSynthesis.getVoices();

    for (const segment of segments) {
      for (const text of splitForSpeech(segment.text)) {
        if (generation !== this.generation) return;
        await this.say(text, segment.language, voices, options);
      }
    }
  }

  cancel() {
    this.generation++;
    if (isBrowserSpeechSupported()) window.speechSynthesis.cancel();
  }

  async listVoices(): Promise<VoiceOption[]> {
    if (!isBrowserSpeechSupported()) return [];

    const voices = await loadVoices();
    return voices.map((voice) => ({
      id: voice.voiceURI,
      name: voice.name,
      language: voice.lang,
    }));
  }

  private say(
    text: string,
    language: string,
    voices: SpeechSynthesisVoice[],
    options: SpeakOptions,
  ): Promise<void> {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = options.rate ?? 1;

      const voice = pickVoice(voices, language, options.voiceId);
      if (voice) utterance.voice = voice;

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  language: string,
  preferredId?: string,
): SpeechSynthesisVoice | undefined {
  const base = language.split("-")[0].toLowerCase();
  const matchesLanguage = (voice: SpeechSynthesisVoice) =>
    voice.lang.toLowerCase().replace("_", "-").startsWith(base);

  const preferred = voices.find((voice) => voice.voiceURI === preferredId);
  if (preferred && matchesLanguage(preferred)) return preferred;

  return (
    voices.find((voice) => voice.lang.toLowerCase() === language.toLowerCase()) ??
    voices.find(matchesLanguage)
  );
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);

  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener("voiceschanged", done);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", done);
    setTimeout(done, VOICES_TIMEOUT_MS);
  });
}

import { INTERFACE_LANGUAGE } from "./languages";
import { detectLanguage } from "./text";
import type { SpeechSegment } from "./types";

interface SpeakableSlide {
  index: number;
  total: number;
  text: string;
}

export function slideLabel({ index, total }: Omit<SpeakableSlide, "text">): string {
  return `شريحة ${index + 1} من ${total}`;
}

/** What gets read out for a slide: its position, then its content. */
export function slideSpeech(slide: SpeakableSlide, lectureLanguage: string): SpeechSegment[] {
  const text = slide.text.trim();

  return [
    { text: `${slideLabel(slide)}.`, language: INTERFACE_LANGUAGE },
    text
      ? { text, language: detectLanguage(text, lectureLanguage) }
      : { text: "الشريحة دي مفيهاش كلام مكتوب.", language: INTERFACE_LANGUAGE },
  ];
}

const ARABIC_LETTERS = /[؀-ۿݐ-ݿࢠ-ࣿ]/g;
const LATIN_LETTERS = /[a-z]/gi;
const MAX_UTTERANCE_LENGTH = 180;

/** Picks a speech language for a block of text based on the script it uses. */
export function detectLanguage(text: string, fallback: string): string {
  const arabic = text.match(ARABIC_LETTERS)?.length ?? 0;
  const latin = text.match(LATIN_LETTERS)?.length ?? 0;

  if (arabic === 0 && latin === 0) return fallback;
  if (arabic >= latin) return fallback.startsWith("ar") ? fallback : "ar-EG";
  return fallback.startsWith("en") ? fallback : "en-US";
}

/** Turns slide text (bullets, line breaks, symbols) into something that reads well aloud. */
export function prepareForSpeech(text: string): string {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^[\s•▪◦●○■□➢➤►\-–—*·]+/, "").trim())
    .filter(Boolean)
    .map((line) => (/[.!?؟:;،,]$/.test(line) ? line : `${line}.`))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits text into chunks short enough to be spoken reliably. */
export function splitForSpeech(text: string): string[] {
  const sentences = prepareForSpeech(text).match(/[^.!?؟]+[.!?؟]*/g) ?? [];
  const chunks: string[] = [];

  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;

    if (sentence.length <= MAX_UTTERANCE_LENGTH) {
      chunks.push(sentence);
      continue;
    }

    let current = "";
    for (const word of sentence.split(" ")) {
      if (current && current.length + word.length + 1 > MAX_UTTERANCE_LENGTH) {
        chunks.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}

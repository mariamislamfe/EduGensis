import type { Deck, ProgressHandler } from "./types";

export type { Deck, Slide } from "./types";

export const ACCEPTED_DECK_TYPES = ".pdf,.pptx";

export class UnsupportedDeckError extends Error {}

export async function loadDeck(file: File, onProgress?: ProgressHandler): Promise<Deck> {
  const title = file.name.replace(/\.[^.]+$/, "");
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "pdf") {
    const { readPdf } = await import("./pdf");
    return { title, slides: await readPdf(file, onProgress) };
  }

  if (extension === "pptx") {
    const { readPptx } = await import("./pptx");
    return { title, slides: await readPptx(file, onProgress) };
  }

  throw new UnsupportedDeckError(extension ?? "");
}

export interface Slide {
  /** Readable text on the slide, one line per paragraph. */
  text: string;
  /** Rendered picture of the slide as a data URL, when the format allows it. */
  image?: string;
}

export interface Deck {
  title: string;
  slides: Slide[];
}

export type ProgressHandler = (done: number, total: number) => void;

import JSZip from "jszip";
import type { ProgressHandler, Slide } from "./types";

const SLIDE_FILE = /^ppt\/slides\/slide(\d+)\.xml$/;

/**
 * Extracts the text of every slide in a .pptx file, in presentation order.
 * PowerPoint files can't be rendered faithfully in the browser, so slides
 * from this format are shown as text.
 */
export async function readPptx(file: File, onProgress?: ProgressHandler): Promise<Slide[]> {
  const zip = await JSZip.loadAsync(file);
  const paths = (await readSlideOrder(zip)) ?? slidePathsByNumber(zip);
  const slides: Slide[] = [];

  for (const [index, path] of paths.entries()) {
    const xml = await zip.file(path)?.async("string");
    slides.push({ text: xml ? extractText(xml) : "" });
    onProgress?.(index + 1, paths.length);
  }

  return slides;
}

function extractText(xml: string): string {
  const doc = new DOMParser().parseFromString(xml, "application/xml");

  return Array.from(doc.getElementsByTagName("a:p"))
    .map((paragraph) =>
      Array.from(paragraph.getElementsByTagName("a:t"))
        .map((run) => run.textContent ?? "")
        .join("")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}

/** Reads slide order from presentation.xml, which may differ from file names. */
async function readSlideOrder(zip: JSZip): Promise<string[] | null> {
  const presentation = await zip.file("ppt/presentation.xml")?.async("string");
  const relations = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (!presentation || !relations) return null;

  const parser = new DOMParser();
  const targets = new Map<string, string>();

  for (const rel of Array.from(
    parser.parseFromString(relations, "application/xml").getElementsByTagName("Relationship"),
  )) {
    const id = rel.getAttribute("Id");
    const target = rel.getAttribute("Target");
    if (id && target) targets.set(id, `ppt/${target.replace(/^\/?(ppt\/)?/, "")}`);
  }

  const paths = Array.from(
    parser.parseFromString(presentation, "application/xml").getElementsByTagName("p:sldId"),
  )
    .map((slide) => targets.get(slide.getAttribute("r:id") ?? ""))
    .filter((path): path is string => Boolean(path && zip.file(path)));

  return paths.length > 0 ? paths : null;
}

function slidePathsByNumber(zip: JSZip): string[] {
  return Object.keys(zip.files)
    .filter((path) => SLIDE_FILE.test(path))
    .sort((a, b) => Number(a.match(SLIDE_FILE)![1]) - Number(b.match(SLIDE_FILE)![1]));
}

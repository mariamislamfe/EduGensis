import type { PDFPageProxy } from "pdfjs-dist";
import type { TextItem } from "pdfjs-dist/types/src/display/api";
import type { ProgressHandler, Slide } from "./types";

type PdfJs = typeof import("pdfjs-dist");

// PDF.js is served from /public (see scripts/copy-pdf-assets.mjs) and loaded
// as a native module, which keeps it out of the app bundle.
const PDFJS_BASE = "/vendor/pdfjs";
const SLIDE_WIDTH = 1280;
const JPEG_QUALITY = 0.82;

let pdfjsPromise: Promise<PdfJs> | null = null;

function loadPdfJs(): Promise<PdfJs> {
  pdfjsPromise ??= import(/* webpackIgnore: true */ `${PDFJS_BASE}/pdf.min.mjs`).then(
    (pdfjs: PdfJs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}/pdf.worker.min.mjs`;
      return pdfjs;
    },
  );
  return pdfjsPromise;
}

export async function readPdf(file: File, onProgress?: ProgressHandler): Promise<Slide[]> {
  const pdfjs = await loadPdfJs();
  const pdf = await pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    cMapUrl: `${PDFJS_BASE}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PDFJS_BASE}/standard_fonts/`,
  }).promise;

  const slides: Slide[] = [];

  try {
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      slides.push({
        text: await readPageText(page),
        image: await renderPage(page),
      });
      page.cleanup();
      onProgress?.(number, pdf.numPages);
    }
  } finally {
    await pdf.destroy();
  }

  return slides;
}

async function renderPage(page: PDFPageProxy): Promise<string> {
  const { width } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: SLIDE_WIDTH / width });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);

  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: context, viewport }).promise;
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

async function readPageText(page: PDFPageProxy): Promise<string> {
  const content = await page.getTextContent();
  let text = "";

  for (const item of content.items) {
    if (!("str" in item)) continue;
    const { str, hasEOL } = item as TextItem;
    text += str + (hasEOL ? "\n" : "");
  }

  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

// Copies the PDF.js runtime into /public so it can be loaded as a native ES
// module in the browser, outside of the Next.js bundle.
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "pdfjs-dist");
const target = join(root, "public", "vendor", "pdfjs");

if (!existsSync(source)) {
  console.warn("pdfjs-dist is not installed, skipping asset copy.");
  process.exit(0);
}

mkdirSync(target, { recursive: true });

for (const file of ["pdf.min.mjs", "pdf.worker.min.mjs"]) {
  cpSync(join(source, "build", file), join(target, file));
}

for (const folder of ["cmaps", "standard_fonts"]) {
  cpSync(join(source, folder), join(target, folder), { recursive: true });
}

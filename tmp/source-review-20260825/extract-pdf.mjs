import fs from 'node:fs';
import { getDocument } from 'file:///C:/Users/User%20PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pdfjs-dist/legacy/build/pdf.mjs';

const source = 'C:/Users/User PC/Downloads/232-115-288_232-115-305_ProjectProposal.pdf';
const bytes = new Uint8Array(fs.readFileSync(source));
const document = await getDocument({ data: bytes, useWorkerFetch: false }).promise;

for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
  const page = await document.getPage(pageNumber);
  const content = await page.getTextContent();
  console.log(`\n--- Page ${pageNumber} ---`);
  console.log(content.items.map((item) => item.str).join(' | '));
}

console.log(`\nPages: ${document.numPages}`);

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.js';
import fs from 'fs';

async function test() {
  const data = new Uint8Array(fs.readFileSync('debug_cvs/original.pdf'));
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const page = await pdf.getPage(1);
  const content = await page.getTextContent();
  console.log('Total items:', content.items.length);
  const sample = content.items.slice(0, 10).map(i => ({ str: i.str, font: i.fontName, x: i.transform[4], y: i.transform[5] }));
  console.log(sample);
}

test().catch(console.error);

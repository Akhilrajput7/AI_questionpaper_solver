import { PDFParse } from "pdf-parse";
import { recognizeImages } from "./imageORC";

const MAX_OCR_PAGES = 20;

export async function extractPdfText(buffer: Buffer, language: string): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    const text = result.text.trim();
    if (text.replace(/\s/g, "").length >= 80) return text;

    if (result.total > MAX_OCR_PAGES) {
      throw new Error(`This scanned PDF has ${result.total} pages. OCR currently supports up to ${MAX_OCR_PAGES} scanned pages at a time; split the document and retry.`);
    }
    const pageCount = Math.min(result.total, MAX_OCR_PAGES);
    if (pageCount === 0) throw new Error("The PDF has no readable pages.");
    const screenshots = await parser.getScreenshot({
      partial: Array.from({ length: pageCount }, (_, index) => index + 1),
      desiredWidth: 1400,
    });
    const ocrPages = await recognizeImages(
      screenshots.pages.map((page) => Buffer.from(page.data)),
      language,
    );
    const ocrText = ocrPages.join("\n\n").trim();
    if (!ocrText) throw new Error("No readable text was found. Try a clearer scan.");
    return ocrText;
  } finally {
    await parser.destroy();
  }
}

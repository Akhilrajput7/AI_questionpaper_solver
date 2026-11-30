import Tesseract from "tesseract.js";
import sharp from "sharp";
import { OCR_LANGUAGES } from "../utils/language";

const ocrLanguages = Object.keys(OCR_LANGUAGES).filter((language) => language !== "auto");
const allowedOcrLanguages = new Set([...ocrLanguages, "auto"]);

async function prepareImage(image: Buffer): Promise<Buffer> {
  const metadata = await sharp(image).metadata();
  if (!metadata.width || !metadata.height || metadata.width * metadata.height > 80_000_000) {
    throw new Error("This image is too large to process safely. Resize it and try again.");
  }
  return sharp(image)
    .rotate()
    .resize({ width: 3_000, height: 3_000, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
}

export async function recognizeImages(images: Buffer[], language: string): Promise<string[]> {
  if (!allowedOcrLanguages.has(language)) throw new Error("Choose a supported document language.");
  const worker = await Tesseract.createWorker(language === "auto" ? ocrLanguages : [language], 1, {
    logger: () => undefined,
    ...(process.env.TESSERACT_LANG_PATH ? { langPath: process.env.TESSERACT_LANG_PATH } : {}),
  });
  try {
    const text: string[] = [];
    for (const image of images) {
      const normalizedImage = await prepareImage(image);
      const result = await worker.recognize(normalizedImage);
      text.push(result.data.text.trim());
    }
    return text;
  } finally {
    await worker.terminate();
  }
}

export async function recognizeImage(image: Buffer, language: string): Promise<string> {
  const [text] = await recognizeImages([image], language);
  return text;
}

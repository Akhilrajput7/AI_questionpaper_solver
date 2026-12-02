import { extractPdfText } from "@/app/lib/pdfExtractor";
import { recognizeImage } from "@/app/lib/imageORC";
import { detectDocumentLanguage, parseQuestions } from "@/app/lib/questionParser";
import { MAX_UPLOAD_BYTES, SUPPORTED_OCR_LANGUAGES, validateUpload } from "@/app/utils/validators";

export const maxDuration = 300;

function isValidFileSignature(buffer: Buffer, type: string): boolean {
  if (type === "application/pdf") return buffer.subarray(0, 5).toString() === "%PDF-";
  if (type === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  return false;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const sourceLanguage = formData.get("sourceLanguage");
    if (!(file instanceof File)) return Response.json({ error: "Choose a file to upload." }, { status: 400 });
    const validationError = validateUpload(file);
    if (validationError) return Response.json({ error: validationError }, { status: 400 });
    if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: "Files must be 15 MB or smaller." }, { status: 413 });
    if (sourceLanguage !== null && (typeof sourceLanguage !== "string" || !SUPPORTED_OCR_LANGUAGES.includes(sourceLanguage))) {
      return Response.json({ error: "Choose a supported document language for OCR." }, { status: 400 });
    }
    const language = typeof sourceLanguage === "string" ? sourceLanguage : "auto";
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!isValidFileSignature(buffer, file.type)) {
      return Response.json({ error: "The file content does not match its file type." }, { status: 400 });
    }

    const extractedText = file.type === "application/pdf"
      ? await extractPdfText(buffer, language)
      : await recognizeImage(buffer, language);
    if (extractedText.replace(/\s/g, "").length < 20) {
      return Response.json({ error: "The document did not contain enough readable text. Try a clearer image." }, { status: 422 });
    }
    if (extractedText.length > 250_000) {
      return Response.json({ error: "This document is too long to process at once. Split it into smaller files." }, { status: 413 });
    }
    const detectedLanguage = await detectDocumentLanguage(extractedText);
    const questions = await parseQuestions(extractedText, detectedLanguage);
    if (!questions.length) {
      return Response.json({ error: "No questions could be identified. Try a clearer scan or another document." }, { status: 422 });
    }
    return Response.json({ questions, language: detectedLanguage });
  } catch (error) {
    console.error("Question extraction failed:", error);
    const message = error instanceof Error ? error.message : "Question extraction failed.";
    const isConfigurationError = message.includes("GROQ_API_KEY");
    const isDocumentError = /scanned PDF has|PDF has no readable pages|no readable text was found|too large to process safely|response was too large to complete|more than 60 questions|document language/i.test(message);
    return Response.json(
      { error: isConfigurationError || isDocumentError ? message : "Could not read and identify questions. Check the file and try again." },
      { status: isConfigurationError ? 503 : isDocumentError ? 422 : 500 },
    );
  }
}

import { generateSolutionsPdf } from "@/app/lib/pdfGenerator";
import type { Language, SolvedQuestion } from "@/app/lib/types";
import { normalizeLanguage, normalizeSolution, validateQuestions } from "@/app/utils/validators";

export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return Response.json({ error: "Invalid request." }, { status: 400 });
    const data = body as Record<string, unknown>;
    if (!Array.isArray(data.solutions) || data.solutions.length > 60 || data.solutions.length === 0) {
      return Response.json({ error: "There are no solutions to export." }, { status: 400 });
    }
    const questions = validateQuestions(data.solutions.map((item) => (
      item && typeof item === "object" ? (item as Record<string, unknown>).question : null
    )));
    const solutions: SolvedQuestion[] = data.solutions.map((item, index) => {
      if (!item || typeof item !== "object") throw new Error(`Solution ${index + 1} is invalid.`);
      const candidate = item as Record<string, unknown>;
      return normalizeSolution(questions[index], candidate.answer, candidate.explanation, candidate.answerLengths);
    });
    const language: Language = normalizeLanguage(data.language);
    const pdf = await generateSolutionsPdf(solutions, language);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="solvewise-solutions.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF generation failed:", error);
    const message = error instanceof Error ? error.message : "Could not generate the PDF.";
    return Response.json({ error: message }, { status: 400 });
  }
}

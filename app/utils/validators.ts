import type { AnswerLengths, AnswerVariant, Language, Question, QuestionCategory, SolvedQuestion } from "../lib/types";
import { LANGUAGES, OCR_LANGUAGES } from "./language";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_QUESTIONS = 60;
export const MAX_QUESTION_TEXT = 5_000;

const categoryMap: Record<string, QuestionCategory> = {
  mcq: "MCQ",
  multiplechoice: "MCQ",
  multiple_choice: "MCQ",
  descriptive: "Descriptive",
  essay: "Descriptive",
  numerical: "Numerical",
  calculation: "Numerical",
  shortanswer: "Short answer",
  short_answer: "Short answer",
  short: "Short answer",
};

const languages = LANGUAGES;
export const SUPPORTED_OCR_LANGUAGES = Object.keys(OCR_LANGUAGES);
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const allowedExtensions = new Set(["pdf", "jpg", "jpeg", "png"]);

export function validateUpload(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.has(extension) || !allowedTypes.has(file.type)) {
    return "Upload a PDF, JPG, JPEG, or PNG file.";
  }
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > MAX_UPLOAD_BYTES) return "Files must be 15 MB or smaller.";
  return null;
}

export function normalizeLanguage(value: unknown): Language {
  if (value === undefined) return "English";
  if (languages.includes(value as Language)) return value as Language;
  throw new Error("Choose a supported answer language.");
}

function cleanString(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function normalizeQuestions(input: unknown): Question[] {
  if (!Array.isArray(input)) throw new Error("The AI returned an invalid question list.");
  if (input.length > MAX_QUESTIONS) throw new Error(`This document contains more than ${MAX_QUESTIONS} questions. Split it into smaller files.`);
  const questions = input.map((item, index): Question | null => {
    if (!item || typeof item !== "object") return null;
    const candidate = item as Record<string, unknown>;
    const rawText = candidate.text ?? candidate.question;
    if (typeof rawText === "string" && rawText.trim().length > MAX_QUESTION_TEXT) {
      throw new Error(`Question ${index + 1} is too long to process.`);
    }
    const text = cleanString(rawText, MAX_QUESTION_TEXT);
    if (!text) return null;
    const categoryKey = cleanString(candidate.category, 40).toLowerCase().replace(/[\s-]/g, "");
    const category = categoryMap[categoryKey] ?? "Short answer";
    if (Array.isArray(candidate.options) && candidate.options.length > 20) {
      throw new Error(`Question ${index + 1} has too many answer options.`);
    }
    const options = Array.isArray(candidate.options)
      ? candidate.options.map((option) => cleanString(option, 500)).filter(Boolean)
      : [];
    return {
      id: `q-${index + 1}`,
      number: cleanString(candidate.number, 32) || String(index + 1),
      category,
      text,
      options,
    };
  });
  const valid = questions.filter((question): question is Question => question !== null);
  if (!valid.length) throw new Error("No readable questions were found in this document.");
  return valid;
}

export function validateQuestions(input: unknown): Question[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_QUESTIONS) {
    throw new Error(`Send between 1 and ${MAX_QUESTIONS} questions.`);
  }
  return input.map((item, index) => {
    if (!item || typeof item !== "object") throw new Error(`Question ${index + 1} is invalid.`);
    const candidate = item as Record<string, unknown>;
    if (typeof candidate.text !== "string" || candidate.text.trim().length > MAX_QUESTION_TEXT) {
      throw new Error(`Question ${index + 1} is empty or too long.`);
    }
    const text = cleanString(candidate.text, MAX_QUESTION_TEXT);
    if (!text) throw new Error(`Question ${index + 1} is empty or too long.`);
    const category = categoryMap[
      cleanString(candidate.category, 40).toLowerCase().replace(/[\s-]/g, "")
    ];
    if (!category) throw new Error(`Question ${index + 1} has an invalid category.`);
    if (Array.isArray(candidate.options) && candidate.options.length > 20) {
      throw new Error(`Question ${index + 1} has too many answer options.`);
    }
    const options = Array.isArray(candidate.options)
      ? candidate.options.map((option) => cleanString(option, 500)).filter(Boolean)
      : [];
    return {
      id: cleanString(candidate.id, 80) || `q-${index + 1}`,
      number: cleanString(candidate.number, 32) || String(index + 1),
      category,
      text,
      options,
    };
  });
}

export function normalizeSolution(
  question: Question,
  answer: unknown,
  explanation: unknown,
  rawAnswerLengths?: unknown,
): SolvedQuestion {
  const normalizeVariant = (raw: unknown): AnswerVariant => {
    if (!raw || typeof raw !== "object") {
      throw new Error(`The AI response for question ${question.number} was incomplete.`);
    }
    const candidate = raw as Record<string, unknown>;
    if (
      typeof candidate.answer !== "string" ||
      typeof candidate.explanation !== "string" ||
      candidate.answer.trim().length > 12_000 ||
      candidate.explanation.trim().length > 12_000
    ) {
      throw new Error(`The AI response for question ${question.number} was invalid or too long.`);
    }
    const cleanAnswer = cleanString(candidate.answer, 12_000);
    const cleanExplanation = cleanString(candidate.explanation, 12_000);
    if (!cleanAnswer || !cleanExplanation) {
      throw new Error(`The AI response for question ${question.number} was incomplete.`);
    }
    return { answer: cleanAnswer, explanation: cleanExplanation };
  };

  let answerLengths: AnswerLengths;
  if (rawAnswerLengths === undefined) {
    const legacy = normalizeVariant({ answer, explanation });
    answerLengths = { short: legacy, medium: legacy, long: legacy };
  } else {
    if (!rawAnswerLengths || typeof rawAnswerLengths !== "object") {
      throw new Error(`The AI response for question ${question.number} was incomplete.`);
    }
    const candidate = rawAnswerLengths as Record<string, unknown>;
    answerLengths = {
      short: normalizeVariant(candidate.short),
      medium: normalizeVariant(candidate.medium),
      long: normalizeVariant(candidate.long),
    };
  }
  return {
    question,
    answer: answerLengths.medium.answer,
    explanation: answerLengths.medium.explanation,
    answerLengths,
  };
}

export function isLanguage(value: unknown): value is Language {
  return languages.includes(value as Language);
}

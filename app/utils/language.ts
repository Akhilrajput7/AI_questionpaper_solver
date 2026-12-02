import type { Language, QuestionCategory } from "../lib/types";

export const LANGUAGES: Language[] = [
  "English",
  "Hindi",
  "Arabic",
  "Spanish",
  "French",
  "German",
  "Portuguese",
];

export const OCR_LANGUAGES: Record<string, string> = {
  auto: "Auto-detect (recommended)",
  eng: "English",
  hin: "Hindi",
  ara: "Arabic",
  spa: "Spanish",
  fra: "French",
  deu: "German",
  por: "Portuguese",
};

export const LANGUAGE_LOCALES: Record<Language, string> = {
  English: "en",
  Hindi: "hi",
  Arabic: "ar",
  Spanish: "es",
  French: "fr",
  German: "de",
  Portuguese: "pt",
};

export const LANGUAGE_LABELS: Record<
  Language,
  {
    question: string;
    answer: string;
    explanation: string;
    answerLengths: { short: string; medium: string; long: string };
    title: string;
    footer: string;
    summary: (count: number) => string;
    categories: Record<QuestionCategory, string>;
  }
> = {
  English: {
    question: "Question",
    answer: "Answer",
    explanation: "Explanation",
    answerLengths: { short: "Short", medium: "Medium", long: "Long" },
    title: "Question Paper Solutions",
    footer: "Generated with SolveWise · Review solutions as part of your learning",
    summary: (count) => `${count} questions · answers in English`,
    categories: { MCQ: "MCQ", Descriptive: "Descriptive", Numerical: "Numerical", "Short answer": "Short answer" },
  },
  Hindi: {
    question: "प्रश्न",
    answer: "उत्तर",
    explanation: "व्याख्या",
    answerLengths: { short: "संक्षिप्त", medium: "मध्यम", long: "विस्तृत" },
    title: "प्रश्नपत्र के समाधान",
    footer: "SolveWise द्वारा तैयार · समाधानों को सीखने के लिए देखें",
    summary: (count) => `${count} प्रश्न · उत्तर हिंदी में`,
    categories: { MCQ: "MCQ", Descriptive: "वर्णनात्मक", Numerical: "संख्यात्मक", "Short answer": "लघु उत्तरीय" },
  },
  Arabic: {
    question: "السؤال",
    answer: "الإجابة",
    explanation: "الشرح",
    answerLengths: { short: "قصير", medium: "متوسط", long: "مفصل" },
    title: "حلول ورقة الأسئلة",
    footer: "تم الإنشاء باستخدام SolveWise · راجع الحلول للتعلم",
    summary: (count) => `${count} سؤال · الإجابات باللغة العربية`,
    categories: { MCQ: "MCQ", Descriptive: "وصفي", Numerical: "حسابي", "Short answer": "إجابة قصيرة" },
  },
  Spanish: {
    question: "Pregunta",
    answer: "Respuesta",
    explanation: "Explicación",
    answerLengths: { short: "Breve", medium: "Mediana", long: "Detallada" },
    title: "Soluciones del examen",
    footer: "Generado con SolveWise · Revisa las soluciones para aprender",
    summary: (count) => `${count} preguntas · respuestas en español`,
    categories: { MCQ: "MCQ", Descriptive: "Descriptiva", Numerical: "Numérica", "Short answer": "Respuesta corta" },
  },
  French: {
    question: "Question",
    answer: "Réponse",
    explanation: "Explication",
    answerLengths: { short: "Courte", medium: "Moyenne", long: "Détaillée" },
    title: "Solutions du sujet",
    footer: "Généré avec SolveWise · Consultez les solutions pour apprendre",
    summary: (count) => `${count} questions · réponses en français`,
    categories: { MCQ: "MCQ", Descriptive: "Descriptive", Numerical: "Numérique", "Short answer": "Réponse courte" },
  },
  German: {
    question: "Frage",
    answer: "Antwort",
    explanation: "Erklärung",
    answerLengths: { short: "Kurz", medium: "Mittel", long: "Ausführlich" },
    title: "Lösungen zum Aufgabenblatt",
    footer: "Erstellt mit SolveWise · Nutze die Lösungen zum Lernen",
    summary: (count) => `${count} Fragen · Antworten auf Deutsch`,
    categories: { MCQ: "MCQ", Descriptive: "Beschreibend", Numerical: "Rechenaufgabe", "Short answer": "Kurzantwort" },
  },
  Portuguese: {
    question: "Questão",
    answer: "Resposta",
    explanation: "Explicação",
    answerLengths: { short: "Curta", medium: "Média", long: "Detalhada" },
    title: "Soluções da prova",
    footer: "Gerado com SolveWise · Consulte as soluções para aprender",
    summary: (count) => `${count} questões · respostas em português`,
    categories: { MCQ: "MCQ", Descriptive: "Descritiva", Numerical: "Numérica", "Short answer": "Resposta curta" },
  },
};

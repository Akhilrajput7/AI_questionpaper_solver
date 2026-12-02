import { createElement } from "react";
import { Font, renderToBuffer, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import path from "node:path";
import type { Language, SolvedQuestion } from "./types";
import { LANGUAGE_LABELS } from "../utils/language";

const fontPath = (name: string) => path.join(process.cwd(), "public", "fonts", name);

Font.register({ family: "Noto Sans", src: fontPath("NotoSans-Regular.ttf") });
Font.register({ family: "Noto Sans Arabic", src: fontPath("NotoSansArabic-Regular.ttf") });
Font.register({ family: "Noto Sans Devanagari", src: fontPath("NotoSansDevanagari-Regular.ttf") });

const styles = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 52, paddingHorizontal: 48, fontSize: 10, lineHeight: 1.55, color: "#172033" },
  title: { fontSize: 22, marginBottom: 14, color: "#312e81" },
  subtitle: { fontSize: 9, color: "#64748b", marginBottom: 24 },
  card: { marginBottom: 18, padding: 14, border: "1 solid #e2e8f0", borderRadius: 8 },
  eyebrow: { fontSize: 8, color: "#4f46e5", marginBottom: 7 },
  question: { fontSize: 10, marginBottom: 6 },
  option: { fontSize: 9, marginLeft: 10, marginBottom: 2, color: "#475569" },
  label: { fontSize: 8, marginTop: 8, marginBottom: 3, color: "#047857" },
  answer: { fontSize: 9, marginBottom: 2 },
  footer: { position: "absolute", bottom: 24, left: 48, right: 48, fontSize: 8, color: "#94a3b8", textAlign: "center" },
});

function getFont(language: Language): string {
  if (language === "Hindi") return "Noto Sans Devanagari";
  if (language === "Arabic") return "Noto Sans Arabic";
  return "Noto Sans";
}

export async function generateSolutionsPdf(solutions: SolvedQuestion[], language: Language): Promise<Buffer> {
  const fontFamily = getFont(language);
  const rtl = language === "Arabic";
  const labels = LANGUAGE_LABELS[language];
  const document = createElement(
    Document,
    { title: labels.title, author: "SolveWise" },
    createElement(
      Page,
      { size: "A4", style: [styles.page, { fontFamily }] },
      createElement(Text, { style: [styles.title, { textAlign: rtl ? "right" : "left" }] }, labels.title),
      createElement(
        Text,
        { style: [styles.subtitle, { textAlign: rtl ? "right" : "left" }] },
        labels.summary(solutions.length),
      ),
      ...solutions.map(({ question, answerLengths }) =>
        createElement(
          View,
          { key: question.id, style: styles.card },
          createElement(Text, { style: [styles.eyebrow, { textAlign: rtl ? "right" : "left" }] }, `${labels.question} ${question.number} · ${labels.categories[question.category]}`),
          createElement(Text, { style: [styles.question, { textAlign: rtl ? "right" : "left" }] }, question.text),
          ...question.options.map((option, index) =>
            createElement(Text, { key: `${question.id}-option-${index}`, style: [styles.option, { textAlign: rtl ? "right" : "left" }] }, option),
          ),
          ...(["short", "medium", "long"] as const).flatMap((length) => [
            createElement(Text, { key: `${question.id}-${length}-title`, style: [styles.label, { textAlign: rtl ? "right" : "left" }] }, `${labels.answerLengths[length]} ${labels.answer}`),
            createElement(Text, { key: `${question.id}-${length}-answer`, style: [styles.answer, { textAlign: rtl ? "right" : "left" }] }, answerLengths[length].answer),
            createElement(Text, { key: `${question.id}-${length}-explanation-label`, style: [styles.label, { textAlign: rtl ? "right" : "left" }] }, labels.explanation),
            createElement(Text, { key: `${question.id}-${length}-explanation`, style: { textAlign: rtl ? "right" : "left" } }, answerLengths[length].explanation),
          ]),
        ),
      ),
      createElement(Text, { style: styles.footer, fixed: true }, labels.footer),
    ),
  );
  return renderToBuffer(document);
}
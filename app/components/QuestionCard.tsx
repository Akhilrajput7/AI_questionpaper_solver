"use client";

import { useState } from "react";
import { Check, Clipboard, LoaderCircle, RotateCw } from "lucide-react";
import type { Language, SolvedQuestion } from "../lib/types";
import { LANGUAGE_LABELS, LANGUAGE_LOCALES } from "../utils/language";

type Props = {
  item: SolvedQuestion;
  language: Language;
  onRegenerate: () => void;
  regenerating: boolean;
};

export default function QuestionCard({ item, language, onRegenerate, regenerating }: Props) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const { question } = item;
  const labels = LANGUAGE_LABELS[language];

  async function copyAnswer() {
    setCopyError("");
    try {
      const copiedText = (["short", "medium", "long"] as const)
        .map((length) => {
          const variant = item.answerLengths[length];
          return `${labels.answerLengths[length]} ${labels.answer}:\n${variant.answer}\n\n${labels.explanation}:\n${variant.explanation}`;
        })
        .join("\n\n");
      await navigator.clipboard.writeText(copiedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      setCopyError(error instanceof Error ? "Clipboard is unavailable or access was denied." : "Could not copy this answer.");
    }
  }

  return (
    <article lang={LANGUAGE_LOCALES[language]} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-100 text-sm font-bold text-indigo-700">{question.number}</span>
          <div>
            <p className="text-sm font-bold text-slate-800">{labels.question} {question.number}</p>
            <p className="text-xs text-slate-500">{labels.categories[question.category]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyAnswer}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100"
            aria-label={`${labels.answer} for ${labels.question} ${question.number}`}
          >
            {copied ? <Check size={14} /> : <Clipboard size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            disabled={regenerating}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 disabled:cursor-wait disabled:opacity-60"
          >
            {regenerating ? <LoaderCircle className="animate-spin" size={14} /> : <RotateCw size={14} />}
            {regenerating ? "Working…" : "Regenerate"}
          </button>
        </div>
      </div>
      <div className="grid gap-6 px-5 py-5 sm:px-6 sm:py-6 lg:grid-cols-[.8fr_1.2fr] lg:gap-8" dir={language === "Arabic" ? "rtl" : "auto"}>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.13em] text-slate-400">{labels.question}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-800">{question.text}</p>
          {question.options.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {question.options.map((option, index) => (
                <li key={`${index}-${option}`} className="whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">{option}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-slate-100 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="space-y-4">
            {(["short", "medium", "long"] as const).map((length) => {
              const variant = item.answerLengths[length];
              return (
                <section key={length} className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                  <h3 className="text-sm font-bold text-emerald-800">
                    {labels.answerLengths[length]} {labels.answer}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm font-semibold leading-7 text-slate-900">{variant.answer}</p>
                  <div className="mt-4 border-t border-emerald-100 pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[.13em] text-emerald-800">{labels.explanation}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{variant.explanation}</p>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
      {copyError && <p className="border-t border-rose-100 px-5 py-2 text-xs text-rose-600 sm:px-6" role="alert">{copyError}</p>}
    </article>
  );
}

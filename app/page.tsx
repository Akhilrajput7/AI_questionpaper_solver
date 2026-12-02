"use client";

import { useState } from "react";
import {
  ArrowDown,
  CheckCircle2,
  FileText,
  Globe2,
  GraduationCap,
  Sparkles,
  Upload,
} from "lucide-react";
import FileUpload from "./components/FileUpload";
import QuestionCard from "./components/QuestionCard";
import SolutionHeader from "./components/SolutionHeader";
import type { Language, Question, SolvedQuestion } from "./lib/types";
import { OCR_LANGUAGES } from "./utils/language";
import { isLanguage } from "./utils/validators";

type Status = "idle" | "extracting" | "solving" | "done";

async function readApiResponse(response: Response): Promise<Record<string, unknown>> {
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response. Please retry.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The server returned an invalid response. Please retry.");
  }
  return data as Record<string, unknown>;
}

function isSolvedQuestion(value: unknown): value is SolvedQuestion {
  if (!value || typeof value !== "object") return false;
  const solution = value as Record<string, unknown>;
  if (!solution.question || typeof solution.question !== "object") return false;
  const question = solution.question as Record<string, unknown>;
  if (typeof question.id !== "string" || !solution.answerLengths || typeof solution.answerLengths !== "object") {
    return false;
  }
  const answerLengths = solution.answerLengths as Record<string, unknown>;
  return (["short", "medium", "long"] as const).every((length) => {
    const variant = answerLengths[length];
    if (!variant || typeof variant !== "object") return false;
    const answer = variant as Record<string, unknown>;
    return typeof answer.answer === "string" && answer.answer.trim().length > 0
      && typeof answer.explanation === "string" && answer.explanation.trim().length > 0;
  });
}

export default function Home() {
  const [status, setStatus] = useState<Status>("idle");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [solutions, setSolutions] = useState<SolvedQuestion[]>([]);
  const [language, setLanguage] = useState<Language>("English");
  const [sourceLanguage, setSourceLanguage] = useState("auto");
  const [error, setError] = useState("");
  const [activeRegeneration, setActiveRegeneration] = useState<string | null>(null);

  const busy = status === "extracting" || status === "solving";

  async function solveFile(file: File) {
    setError("");
    setSolutions([]);
    setQuestions([]);
    try {
      setStatus("extracting");
      const form = new FormData();
      form.append("file", file);
      form.append("sourceLanguage", sourceLanguage);
      const extraction = await fetch("/api/extract-questions", { method: "POST", body: form });
      const extractionData = await readApiResponse(extraction);
      if (!extraction.ok) {
        throw new Error(typeof extractionData.error === "string" ? extractionData.error : "Could not read this document.");
      }
      if (!isLanguage(extractionData.language)) throw new Error("Could not detect the paper language.");
      if (!Array.isArray(extractionData.questions) || extractionData.questions.length === 0) {
        throw new Error("No questions were returned from this document.");
      }
      const extracted: Question[] = extractionData.questions;
      const detectedLanguage = extractionData.language;
      setLanguage(detectedLanguage);
      setQuestions(extracted);

      setStatus("solving");
      const solving = await fetch("/api/solve-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: extracted, language: detectedLanguage }),
      });
      const solvingData = await readApiResponse(solving);
      if (!solving.ok) {
        throw new Error(typeof solvingData.error === "string" ? solvingData.error : "Could not generate solutions.");
      }
      if (
        !Array.isArray(solvingData.solutions) ||
        solvingData.solutions.length !== extracted.length ||
        !solvingData.solutions.every((solution, index) =>
          isSolvedQuestion(solution) && solution.question.id === extracted[index].id)
      ) {
        throw new Error("The server returned incomplete solutions. Please retry.");
      }
      setSolutions(solvingData.solutions);
      setStatus("done");
    } catch (reason) {
      setStatus("idle");
      setQuestions([]);
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    }
  }

  async function regenerate(item: SolvedQuestion) {
    setError("");
    setActiveRegeneration(item.question.id);
    try {
      const response = await fetch("/api/generate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: item.question, language }),
      });
      const data = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Could not regenerate this answer.");
      }
      const regeneratedSolution = data.solution;
      if (!isSolvedQuestion(regeneratedSolution) || regeneratedSolution.question.id !== item.question.id) {
        throw new Error("The server returned an incomplete answer. Please retry.");
      }
      setSolutions((current) =>
        current.map((solution) =>
          solution.question.id === item.question.id ? regeneratedSolution : solution,
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not regenerate this answer.");
    } finally {
      setActiveRegeneration(null);
    }
  }

  function reset() {
    setStatus("idle");
    setQuestions([]);
    setSolutions([]);
    setError("");
  }

  return (
    <main id="top" className="min-h-screen bg-[#f7f8fc] text-slate-900">

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="flex flex-col justify-center">
          <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-100 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-sm">
            <span className="size-2 rounded-full bg-emerald-500" />
            Turn any question paper into a study guide
          </div>
          <h1 className="max-w-2xl text-4xl font-bold leading-[1.1] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[62px]">
            Understand every
            <span className="block text-indigo-600">question, faster.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Upload a question paper and get clear, step-by-step solutions. From scanned pages to
            multilingual answers, your next study session starts here.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" />PDF & image support</span>
            <span className="inline-flex items-center gap-2"><Globe2 size={16} className="text-emerald-600" />Multiple answer languages</span>
            <span className="inline-flex items-center gap-2"><GraduationCap size={17} className="text-emerald-600" />Explanations included</span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[30px] bg-indigo-100/70 blur-2xl" />
          <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/70 sm:p-7">
            {status === "done" ? (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-600">Solutions ready</p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight">Your study guide is ready</h2>
                  <p className="mt-1 text-sm text-slate-500">{solutions.length} questions solved in {language}</p>
                </div>
                <button onClick={reset} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  New paper
                </button>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <h2 className="text-xl font-bold tracking-tight">Start with your question paper</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">Choose a file. Questions and answers will use the paper&apos;s detected language.</p>
                </div>
                <FileUpload onFileSelect={solveFile} disabled={busy} />
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                
                 
                </div>
                {busy && (
                  <div className="mt-5 rounded-xl bg-indigo-50 p-4" role="status" aria-live="polite">
                    <div className="flex items-center justify-between text-sm font-semibold text-indigo-800">
                      <span>{status === "extracting" ? "Reading your question paper…" : "Preparing your solutions…"}</span>
                      <span className="animate-pulse"><Sparkles size={16} /></span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                      <div className={`h-full rounded-full bg-indigo-600 transition-all duration-700 ${status === "extracting" ? "w-1/2" : "w-4/5"}`} />
                    </div>
                    <p className="mt-2 text-xs text-indigo-700">Large papers are processed in smaller batches for reliable results.</p>
                  </div>
                )}
              </>
            )}
            {error && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700" role="alert">{error}</p>}
            {status === "done" && (
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2"><FileText size={16} />Question-by-question solutions</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 size={16} />Complete</span>
              </div>
            )}
          </div>
          <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-lg sm:flex">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Upload size={17} /></span>
            <div><p className="text-xs font-bold text-slate-800">Simple workflow</p><p className="text-[11px] text-slate-500">Upload · solve · learn</p></div>
          </div>
        </div>
      </section>

      {status === "done" && (
        <section className="mx-auto max-w-5xl scroll-mt-8 px-5 pb-20 sm:px-8" id="solutions">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.14em] text-indigo-600">Your results</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">Questions & solutions</h2>
            </div>
            <SolutionHeader questions={questions} solutions={solutions} language={language} />
          </div>
          <div className="space-y-4">
            {solutions.map((item) => (
              <QuestionCard
                key={item.question.id}
                item={item}
                language={language}
                onRegenerate={() => regenerate(item)}
                regenerating={activeRegeneration === item.question.id}
              />
            ))}
          </div>
          <div className="mt-8 text-center">
            <a href="#solutions" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">
              Back to top <ArrowDown className="rotate-180" size={15} />
            </a>
          </div>
        </section>
      )}
      {questions.length > 0 && status !== "done" && (
        <section className="mx-auto max-w-7xl px-5 pb-10 text-center sm:px-8" aria-live="polite">
          <p className="text-sm text-slate-500">Identified {questions.length} questions. Preparing explanations…</p>
        </section>
      )}
    </main>
  );
}

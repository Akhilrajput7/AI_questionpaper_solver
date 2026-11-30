import { CheckCircle2 } from "lucide-react";
import DownloadPDF from "./DownloadPDF";
import type { Language, Question, SolvedQuestion } from "../lib/types";

export default function SolutionHeader({
  questions,
  solutions,
  language,
}: {
  questions: Question[];
  solutions: SolvedQuestion[];
  language: Language;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500">
        <CheckCircle2 size={16} className="text-emerald-600" />
        {solutions.length} of {questions.length} solved
      </span>
      <DownloadPDF solutions={solutions} language={language} />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import type { Language, SolvedQuestion } from "../lib/types";

export default function DownloadPDF({
  solutions,
  language,
}: {
  solutions: SolvedQuestion[];
  language: Language;
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    setDownloading(true);
    setError("");
    try {
      const response = await fetch("/api/download-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solutions, language }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not create the PDF.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "solvewise-solutions.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create the PDF.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={download}
        disabled={!solutions.length || downloading}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-wait disabled:opacity-60"
      >
        {downloading ? <LoaderCircle className="animate-spin" size={16} /> : <Download size={16} />}
        {downloading ? "Preparing PDF…" : "Download study guide"}
      </button>
      {error && <p className="max-w-xs text-right text-xs text-rose-600" role="alert">{error}</p>}
    </div>
  );
}

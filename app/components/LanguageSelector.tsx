"use client";

import { LANGUAGES } from "../utils/language";
import type { Language } from "../lib/types";

type Props = {
  value: Language;
  onChange: (language: Language) => void;
  disabled?: boolean;
};

export default function LanguageSelector({ value, onChange, disabled = false }: Props) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">Answer language</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Language)}
        disabled={disabled}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
      >
        {LANGUAGES.map((language) => <option key={language} value={language}>{language}</option>)}
      </select>
    </label>
  );
}

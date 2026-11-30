"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileImage, FileText, LoaderCircle, UploadCloud } from "lucide-react";
import { MAX_UPLOAD_BYTES, validateUpload } from "../utils/validators";

type Props = {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
};

export default function FileUpload({ onFileSelect, disabled = false }: Props) {
  const [error, setError] = useState("");
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
    maxSize: MAX_UPLOAD_BYTES,
    maxFiles: 1,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    disabled,
    onDrop: (accepted, rejected) => {
      setError("");
      if (rejected.length) {
        const code = rejected[0].errors[0]?.code;
        setError(code === "file-too-large" ? "Files must be 15 MB or smaller." : "Choose a PDF, JPG, JPEG, or PNG file.");
        return;
      }
      const file = accepted[0];
      if (!file) return;
      const validationError = validateUpload(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      onFileSelect(file);
    },
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`rounded-2xl border-2 border-dashed px-5 py-7 text-center transition sm:py-8 ${
          isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/40"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input {...getInputProps()} aria-label="Upload question paper" />
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-100 text-indigo-700">
          {disabled ? <LoaderCircle className="animate-spin" size={23} /> : <UploadCloud size={24} />}
        </span>
        <p className="mt-4 text-sm font-bold text-slate-800">
          {isDragActive ? "Drop your file here" : "Drag your question paper here"}
        </p>
        <p className="mt-1 text-xs text-slate-500">PDF, JPG, JPEG or PNG · up to 15 MB</p>
        <button
          type="button"
          onClick={open}
          disabled={disabled}
          className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Choose a file
        </button>
      </div>
      <div className="mt-3 flex items-center justify-center gap-4 text-[11px] font-medium text-slate-400">
        <span className="inline-flex items-center gap-1"><FileText size={13} />PDF</span>
        <span className="inline-flex items-center gap-1"><FileImage size={13} />Images</span>
        <span>Secure processing</span>
      </div>
      {error && <p className="mt-3 text-center text-xs text-rose-600" role="alert">{error}</p>}
    </div>
  );
}

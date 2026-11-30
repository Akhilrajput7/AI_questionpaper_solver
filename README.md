# SolveWise — AI Question Paper Solver

SolveWise turns question-paper PDFs and images into categorized questions, worked answers, and a downloadable study guide. It uses Next.js route handlers for document processing and Groq requests; the API key is never sent to the browser.

## Requirements

- Node.js 20 or newer
- A Groq API key
- Network access from the server to Groq and, for OCR, Tesseract language data (unless language data is hosted locally)

## Setup

Install dependencies and configure the server environment:

```bash
npm install
```

Set `GROQ_API_KEY` in `.env.local` (or your hosting provider's server-side environment settings). Optionally set `GROQ_MODEL` to a Groq chat model that supports JSON mode; the default is `openai/gpt-oss-120b`. To host Tesseract language data yourself, set `TESSERACT_LANG_PATH` to its server-side URL or directory.

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For production, run `npm run build` followed by `npm run start`.

## Workflow and limits

1. Upload a PDF, JPG/JPEG, or PNG (maximum 15 MB).
2. Keep OCR language detection on automatic, or select a manual OCR language hint if a scan needs help. The detected paper language is used for extracted questions and generated answers.
3. Review extracted questions and their categories, answers, and explanations.
4. Copy an individual answer, regenerate it, or download the complete PDF.

Searchable PDFs use their embedded text. Scanned PDFs use OCR and support up to 20 pages per upload; split larger scanned documents before uploading. The solver handles up to 60 questions per file in batches. OCR language data is downloaded by Tesseract on demand unless `TESSERACT_LANG_PATH` is configured; automatic OCR requires data for all supported OCR languages at that path.

PDF exports embed Noto Sans, Noto Sans Arabic, or Noto Sans Devanagari for the detected paper language. Their SIL Open Font License notices are in `public/fonts`.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

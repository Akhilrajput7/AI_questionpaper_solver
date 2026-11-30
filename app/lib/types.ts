export type QuestionCategory = "MCQ" | "Descriptive" | "Numerical" | "Short answer";

export type Question = {
  id: string;
  number: string;
  category: QuestionCategory;
  text: string;
  options: string[];
};

export type SolvedQuestion = {
  question: Question;
  answer: string;
  explanation: string;
};

export type Language =
  | "English"
  | "Hindi"
  | "Arabic"
  | "Spanish"
  | "French"
  | "German"
  | "Portuguese";

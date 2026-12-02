export type QuestionCategory = "MCQ" | "Descriptive" | "Numerical" | "Short answer";

export type Question = {
  id: string;
  number: string;
  category: QuestionCategory;
  text: string;
  options: string[];
};

export type AnswerVariant = {
  answer: string;
  explanation: string;
};

export type AnswerLengths = {
  short: AnswerVariant;
  medium: AnswerVariant;
  long: AnswerVariant;
};

export type SolvedQuestion = {
  question: Question;
  answer: string;
  explanation: string;
  answerLengths: AnswerLengths;
};

export type Language =
  | "English"
  | "Hindi"
  | "Arabic"
  | "Spanish"
  | "French"
  | "German"
  | "Portuguese";

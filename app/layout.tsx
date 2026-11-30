import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SolveWise — AI Question Paper Solver",
  description: "Upload a question paper and get clear multilingual solutions with step-by-step explanations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

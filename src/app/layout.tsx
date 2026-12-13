import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CricketLang Studio — ক্রিকেট প্রোগ্রামিং ভাষা ও ৬-ধাপের কম্পাইলার",
  description:
    "CricketLang: A dialect-inspired programming language with Pratt Parser, Semantic Analyzer, Three-Address Code (TAC) IR, ES6 Emitter, and CricketVM.",
  keywords: [
    "CricketLang",
    "Compiler Design",
    "CSE 3202",
    "Pratt Parser",
    "Three Address Code",
    "TAC IR",
    "Sylhet",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-workbench-base text-workbench-ink font-sans selection:bg-workbench-emerald selection:text-white antialiased">
        {children}
      </body>
    </html>
  );
}

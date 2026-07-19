import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AnalysisProvider } from "@/context/AnalysisContext";

export const metadata: Metadata = {
  title: "HireSense AI — Smart Resume Screening",
  description:
    "Upload resumes, match against job descriptions, and find the best candidate instantly with AI-powered analysis.",
  keywords: ["resume screening", "AI hiring", "candidate ranking", "HR tool"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AnalysisProvider>
          <Navbar />
          <main style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
            {children}
          </main>
        </AnalysisProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "TokenPilot | Optimize Your AI Spending",
  description:
    "Analyze your LLM API spending, discover cheaper models, and optimize your AI infrastructure with TokenPilot.",
  keywords: [
    "LLM Cost Optimizer",
    "AI API Pricing",
    "LLM Cost Analysis",
    "AI Infrastructure",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
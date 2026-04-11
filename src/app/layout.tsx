import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LayoutProvider } from "@/context/LayoutContext";
import AppShell from "@/components/layout/AppShell";
import CinematicGraphBackground from "@/components/layout/CinematicGraphBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmartNotes AI — Turn Your Notes into a Living Knowledge Graph",
  description:
    "AI-powered note-taking with automatic concept extraction, semantic linking, and interactive knowledge graph visualization. Learn smarter, connect ideas faster.",
  keywords: [
    "AI notes",
    "knowledge graph",
    "concept linking",
    "smart notes",
    "learning",
    "AI study tool",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} dark`}
    >
      <body style={{ fontFamily: "var(--font-inter, 'Inter', sans-serif)" }}>
        <CinematicGraphBackground />
        <LayoutProvider>
          <AppShell>
            {children}
          </AppShell>
        </LayoutProvider>
      </body>
    </html>
  );
}

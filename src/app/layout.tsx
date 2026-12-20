import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NEXORA AI — Intelligent Assistant",
    template: "%s | NEXORA AI",
  },
  description:
    "NEXORA AI is a premium AI assistant for chat, code, writing, analysis, and voice. Built with Next.js, Supabase, and OpenAI.",
  applicationName: "NEXORA AI",
  keywords: ["AI assistant", "chatbot", "NEXORA", "Next.js", "OpenAI", "Supabase"],
  authors: [{ name: "NEXORA AI" }],
  creator: "NEXORA AI",
  openGraph: {
    type: "website",
    title: "NEXORA AI — Intelligent Assistant",
    description:
      "A premium AI assistant for chat, code, writing, analysis, and voice.",
    siteName: "NEXORA AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXORA AI — Intelligent Assistant",
    description:
      "A premium AI assistant for chat, code, writing, analysis, and voice.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#080808] text-white antialiased">
        {children}
      </body>
    </html>
  );
}

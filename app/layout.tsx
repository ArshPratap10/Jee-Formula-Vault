import type { Metadata } from "next";
import {
  Newsreader,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { VaultProvider } from "@/components/VaultProvider";

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "JEE Formula Vault — Eduniti Physics Active Recall",
  description:
    "Rapid JEE Physics formula active-recall revision across all Class 11th & 12th chapters with instant answer reveal, full chapter sheets, and Mistake Vault.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="bg-obsidian-canvas flex min-h-full flex-col font-[family-name:var(--font-sans)] text-zinc-100 selection:bg-amber-400/25 selection:text-amber-100">
        <VaultProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
        </VaultProvider>
      </body>
    </html>
  );
}

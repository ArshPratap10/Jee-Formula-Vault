import type { Metadata } from "next";
import {
  Space_Grotesk,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { VaultProvider } from "@/components/VaultProvider";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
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
    "Rapid JEE Physics formula active-recall revision across all Class 11th & 12th chapters with instant answer reveal, cropped sheet verification, and Mistake Vault.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="bg-academic-canvas flex min-h-full flex-col font-[family-name:var(--font-jakarta)] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-100">
        <VaultProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
        </VaultProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["700"], variable: "--mono" });

export const metadata: Metadata = {
  title: "Scordemy",
  description: "Scordemy admin and student web shell",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${figtree.className} ${mono.variable}`}>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const figtree = localFont({
  src: "./fonts/figtree-latin.woff2",
  weight: "400 800",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono-700.woff2",
  weight: "700",
  display: "swap",
  variable: "--mono",
});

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

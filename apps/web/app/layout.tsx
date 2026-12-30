import type { Metadata } from "next";
import localFont from "next/font/local";
import { MobileBlock } from "../components/mobile-block";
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${figtree.className} ${mono.variable}`}>
        <MobileBlock />
        {children}
      </body>
    </html>
  );
}

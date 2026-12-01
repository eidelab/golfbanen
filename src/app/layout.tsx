import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const zodiak = localFont({
  src: [
    { path: "../fonts/Zodiak-Variable.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/Zodiak-VariableItalic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-zodiak",
  display: "swap",
});

const switzer = localFont({
  src: [
    { path: "../fonts/Switzer-Variable.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/Switzer-VariableItalic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-switzer",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://golfbanen.no"),
  title: { default: "Golfbanen.no — Alle golfbaner i Norge, vurdert", template: "%s · Golfbanen.no" },
  description:
    "En redaksjonell oversikt over golfbanene i Norge, med banekart, vanskelighetsgrad og vurderinger av kvalitet, natur og vedlikehold.",
  openGraph: { siteName: "Golfbanen.no", locale: "nb_NO", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0e1411" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb" className={`${zodiak.variable} ${switzer.variable}`}>
      <body>
        <a href="#innhold" className="eyebrow sr-only z-[60] bg-bone px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Hopp til innhold
        </a>
        <Header />
        <main id="innhold">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

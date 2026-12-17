import type { Metadata } from "next";
import { Outfit, Instrument_Sans } from "next/font/google";
import LiteMode from "@/components/LiteMode";
import "./globals.css";

const title = Outfit({ subsets: ["latin"], variable: "--f-title", weight: ["500", "600", "700"] });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = { title: "L'envol · Emprunt d'ordinateur", description: "Demandez un ordinateur en quelques minutes." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${title.variable} ${body.variable}`}>
      <body>
        <LiteMode />
        {children}
      </body>
    </html>
  );
}

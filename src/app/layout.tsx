import type { Metadata } from "next";
import { Instrument_Serif, Inter, Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "../styles/index.css";

const instrumentSerif = Instrument_Serif({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: "400",
});

const publicSans = Public_Sans({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-public-sans",
});

const inter = Inter({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  description: "Unified member and partner application flows for Island Innovators.",
  robots: {
    follow: false,
    index: false,
  },
  title: "Island Innovators Applications",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${publicSans.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}

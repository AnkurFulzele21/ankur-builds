import type { ReactNode } from "react";
import { Instrument_Serif, Plus_Jakarta_Sans, Space_Mono, Syne } from "next/font/google";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export default function AIWrappedLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${instrumentSerif.variable} ${syne.variable} ${plusJakarta.variable} ${spaceMono.variable} ai-wrapped-theme min-h-[100dvh] bg-[#05060A] font-cyber-ui text-[#F4F7FF] antialiased`}
    >
      {children}
    </div>
  );
}

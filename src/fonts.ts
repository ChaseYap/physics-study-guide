import { Archivo, Source_Serif_4 } from "next/font/google";

/**
 * Brand fonts. Swap these two imports to rebrand; tokens.css maps them to
 * --font-display and --font-text, which every component reads.
 */
export const displayFont = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-brand-display",
  display: "swap",
});

// Regular only: the site sets no italics, and without the optical-size axis
// the file is smaller and closer to the metrics next/font uses to size the
// fallback, so text barely rewraps when the font arrives on a slow phone.
export const textFont = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal"],
  variable: "--font-brand-text",
  display: "swap",
});

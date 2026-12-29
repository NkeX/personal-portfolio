import { Manrope, Oswald } from "next/font/google";

// Downloaded at build time and served from this site, so visitors never contact Google.
const text = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-text", display: "swap" });
const title = Oswald({ subsets: ["latin", "cyrillic"], variable: "--font-title", display: "swap" });

export const fontVariables = `${text.variable} ${title.variable}`;

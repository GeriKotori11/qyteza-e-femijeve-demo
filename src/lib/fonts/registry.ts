import { Gabarito, Geist_Mono } from "next/font/google";

// The font of the product.
const gabarito = Gabarito({
  subsets: ["latin"],
  variable: "--font-gabarito",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  preload: false,
  variable: "--font-geist-mono",
});

export const fontVars = `${gabarito.variable} ${geistMono.variable}`;

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components.css";

export const metadata: Metadata = {
  title: "KUIX",
  description: "KUIX is a design and development studio.",
};

// Allo, SIL Open Font License (see app/fonts/Allo-OFL.txt), with its rounded
// corners sharpened by scripts/sharpen-allo.py (from AlloVariableFriendly).
// Variable: wght 100–900, opsz 9–32 (the browser follows the size).
const allo = localFont({
  src: "./fonts/AlloVariableSharp.woff2",
  variable: "--font-allo",
  weight: "100 900",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#F2F1EC", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={allo.variable}>
      <body>{children}</body>
    </html>
  );
}

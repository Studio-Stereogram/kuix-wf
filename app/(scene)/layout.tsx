import type { Metadata, Viewport } from "next";
import "./scene.css";

// A bare document for screen recordings: the homepage header's splat scene
// on its own, with no text, header or other UI.
export const metadata: Metadata = {
  title: "KUIX — scene",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F3F2EC", width: "device-width", initialScale: 1 };

export default function SceneLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

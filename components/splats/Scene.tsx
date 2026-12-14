"use client";
import { SplatBackdrop } from "./SplatBackdrop";
import { kuixCentred } from "@/lib/splats/generate";

// The /scene page, for screen recordings: the header's shapes, drawn in
// towards the middle of the frame (lib/splats/generate.ts, kuixCentred),
// with no text, the same Loupe halo and the same paper grain as the homepage
// header. A title set into the scene lived here until 1e008c7; it is in the
// history if it is wanted again.
export function Scene() {
  return (
    <main className="scene" aria-label="KUIX splat scene">
      <SplatBackdrop scene={kuixCentred} halo="loupe" />
    </main>
  );
}

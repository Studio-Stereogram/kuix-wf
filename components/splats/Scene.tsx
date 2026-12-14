"use client";
import { SplatBackdrop } from "./SplatBackdrop";
import { defaultScene } from "@/lib/splats/compose";

// The homepage header's backdrop, objects only: the same scene (the default
// KUIX header scene), the same Loupe halo and the same paper grain over it,
// filling the whole window. Used for screen recordings.
export function Scene() {
  return (
    <main className="scene" aria-label="KUIX splat scene">
      <SplatBackdrop scene={defaultScene} halo="loupe" />
    </main>
  );
}

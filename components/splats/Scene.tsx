"use client";
import { useEffect, useState } from "react";
import { SplatBackdrop } from "./SplatBackdrop";
import { kuixCentred } from "@/lib/splats/generate";

// The /scene page, for screen recordings: the header's shapes, drawn in
// towards the middle of the frame (lib/splats/generate.ts, kuixCentred),
// with no text, the same Loupe halo and the same paper grain as the homepage
// header. A title set into the scene lived here until 1e008c7; it is in the
// history if it is wanted again.
//
// For recordings, ?dpr=2 (any value from 1 to 3) fixes the pixel density, so
// a 1920x1080 window renders at 3840x2160 with the same layout.
export function Scene() {
  const [dpr, setDpr] = useState<number | undefined>(undefined);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const v = Number(new URLSearchParams(window.location.search).get("dpr"));
    if (v >= 1 && v <= 3) setDpr(v);
    setReady(true);
  }, []);
  return (
    <main className="scene" aria-label="KUIX splat scene">
      {ready && <SplatBackdrop scene={kuixCentred} halo="loupe" dpr={dpr} />}
    </main>
  );
}

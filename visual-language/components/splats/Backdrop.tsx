"use client";
// The 3D splat backdrop, placed: it fills the block it sits in (by default
// the first screen under the bar), behind the content, fades into the paper
// at its foot and carries the paper grain over it. Put it as the first
// child of a position: relative block whose content has z-index 1 (.hero,
// .wrap and .section already do).
//
// One backdrop per page. It pauses when off screen and holds still for
// prefers-reduced-motion.
import type { CSSProperties } from "react";
import { defaultScene } from "@/lib/splats/compose";
import type { Halo } from "@/lib/splats/halos";
import type { SplatScene } from "@/lib/splats/spec";
import { SplatBackdrop } from "./SplatBackdrop";

export function Backdrop({
  scene = defaultScene,
  halo = "loupe",
  band = false,
  height,
}: {
  /** A scene: a preset from lib/splats, compose(seed), or JSON from the scene builder. */
  scene?: SplatScene;
  /** Pointer halo. Loupe is the house default; Push disperses the shapes. */
  halo?: Halo;
  /** In a band mid-page: fades in at the top as well as out at the foot. */
  band?: boolean;
  /** CSS height; defaults to the first screen under the bar. */
  height?: string;
}) {
  const style = height ? ({ "--backdrop-h": height } as CSSProperties) : undefined;
  return (
    <div className={`backdrop ${band ? "backdrop-band" : ""}`} style={style} aria-hidden>
      <SplatBackdrop scene={scene} halo={halo} />
    </div>
  );
}

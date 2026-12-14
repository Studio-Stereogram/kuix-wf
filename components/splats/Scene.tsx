"use client";
import { SplatBackdrop } from "./SplatBackdrop";
import { SplatTitle } from "./SplatTitle";
import { kuixCentred } from "@/lib/splats/generate";

// The /scene page, for screen recordings: the header's shapes, drawn in
// towards the middle of the frame (lib/splats/generate.ts, kuixCentred), with the title set into the scene on the focus plane,
// so some shapes pass in front of it and some behind. Same Loupe halo and
// paper grain as the homepage header. Its type (Geist Mono) is its own and
// does not follow the site's design system.
export function Scene() {
  return (
    <main className="scene">
      <h1 className="sr-only">custom gaussian splats</h1>
      <SplatBackdrop scene={kuixCentred} halo="loupe" depth>
        <SplatTitle text="custom gaussian splats" />
      </SplatBackdrop>
    </main>
  );
}

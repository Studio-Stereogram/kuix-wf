"use client";
import { SplatBackdrop } from "@/components/splats/SplatBackdrop";
import { defaultScene } from "@/lib/splats/compose";
import { Feed } from "./Feed";

// The homepage: the feed, opening over the splat backdrop (the default KUIX
// header scene, with the Loupe halo). Scenes are composed in the scene
// builder (builder/), not here.
export function Home() {
  return <Feed backdrop={<SplatBackdrop scene={defaultScene} halo="loupe" />} />;
}

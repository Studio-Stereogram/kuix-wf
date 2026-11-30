import type { SplatScene } from "./spec";

// One knob over texture and dispersion: drift, every shape's scatter, dither,
// organic variation, depth blur and haze, scaled together. 1 keeps the scene
// as it is, 0 is calm and solid, 2 is loose and grainy. Composition, sizes
// and colours are untouched.
export const INTENSITY = { min: 0, max: 2, neutral: 1 };

const cap = (v: number, max: number) => Math.min(max, Math.max(0, v));

export function withIntensity(scene: SplatScene, k: number): SplatScene {
  if (k === INTENSITY.neutral) return scene;
  return {
    ...scene,
    drift: cap(scene.drift * k, 0.3),
    shapes: scene.shapes.map((s) => ({ ...s, scatter: cap((s.scatter ?? 0.5) * k, 1) })),
    style: {
      ...scene.style,
      dither: cap(scene.style.dither * k, 1),
      organic: cap(scene.style.organic * k, 1),
      blur: cap(scene.style.blur * k, 1.2),
      haze: cap(scene.style.haze * k, 0.3),
    },
  };
}

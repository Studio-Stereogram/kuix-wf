import { kuixHeader } from "./generate";
import { rng, type Rng } from "./random";
import { forms as allForms, type Form, type PaletteName, type ShapeSpec, type SplatScene } from "./spec";

// The default scene everywhere (the homepage, the scene builder, and any
// other use):
// the KUIX header, rebuilt from the kuix.hu profile header.
export const defaultScene: SplatScene = kuixHeader;

// Random compositions with rules, so a seed gives a scene that holds up:
// - depth: one large foreground shape, one or two in the middle ground and
//   one or two small ones far back, each layer at its own clear depth;
// - breathing room: shapes are placed one by one and tried again if they
//   would crowd one already placed (some overlap is allowed between shapes
//   far apart in depth, which reads as depth);
// - colour: warm (orange, ruby) and cool (green, blue) together, never all
//   one temperature; the foreground and the first middle-ground shape
//   contrast;
// - the text: foreground and middle-ground shapes stay on the sides, one
//   side each to start, so the frame is balanced; only far-back shapes may
//   drift into the central text column, and there only above or below the
//   headline, where being far back already makes them small, hazy and soft.

const warm: PaletteName[] = ["orange", "ruby"];
const cool: PaletteName[] = ["green", "blue"];

type Layer = "front" | "middle" | "back";
const layers: Record<Layer, { z: [number, number]; size: [number, number]; scatter: [number, number] }> = {
  front: { z: [-0.1, 0.5], size: [0.78, 0.98], scatter: [0.3, 0.7] },
  middle: { z: [-1.9, -0.9], size: [0.45, 0.64], scatter: [0.25, 0.7] },
  back: { z: [-3.8, -2.6], size: [0.24, 0.4], scatter: [0.3, 0.9] },
};

// Chunky forms read best large; the slimmer ones are kept for smaller roles.
const heroForms: Form[] = ["cube", "donut", "torus", "pyramid", "cylinder"];

function turn(r: Rng, f: Form): [number, number, number] {
  switch (f) {
    case "donut":
    case "torus":
      return [r.range(50, 74), r.range(-20, 20), r.range(-40, 40)];
    case "pyramid":
    case "cylinder":
      return [r.range(10, 34), r.range(-60, 60), r.range(-18, 18)];
    case "capsule":
      return [r.range(-40, 40), r.range(-60, 60), r.range(-50, 50)];
    default:
      return [r.range(24, 40), r.range(-50, 50), r.range(-20, 20)];
  }
}

// Where a shape lands on a wide screen, in half screen heights from the
// centre, and roughly how far it reaches (shapes are about 1 unit across
// their own centre, scaled by size, smaller further back).
const ASPECT = 1.6;
const CAMERA = 10;
function footprint(s: ShapeSpec) {
  const near = CAMERA / (CAMERA - s.at[2]);
  return { x: s.at[0] * ASPECT, y: s.at[1], r: s.size * 0.85 * near };
}

function crowds(a: ShapeSpec, b: ShapeSpec) {
  const fa = footprint(a);
  const fb = footprint(b);
  const gap = Math.hypot(fa.x - fb.x, fa.y - fb.y);
  // Far apart in depth, a little overlap is fine; close in depth, keep air.
  const apart = Math.abs(a.at[2] - b.at[2]) > 1.6;
  return gap < (fa.r + fb.r) * (apart ? 0.62 : 1.0);
}

export function compose(seed: number, from: readonly Form[] = allForms): SplatScene {
  const r = rng(seed * 7919 + 101);
  const pickForm = (pool: readonly Form[]) => {
    const usable = pool.filter((f) => from.includes(f));
    return r.pick(usable.length ? usable : from);
  };

  // Temperatures: the foreground takes one, the first middle ground the
  // other, the rest alternate from there, so the scene is never one-sided.
  const heroWarm = r.next() < 0.5;
  const temp = (warmTurn: boolean) => r.pick(warmTurn ? warm : cool);
  const side = r.next() < 0.5 ? -1 : 1;

  const plan: { layer: Layer; side: number; center?: boolean }[] = [
    { layer: "front", side },
    { layer: "middle", side: -side },
  ];
  if (r.next() < 0.55) plan.push({ layer: "middle", side: r.next() < 0.5 ? side : -side });
  plan.push({ layer: "back", side: r.next() < 0.5 ? -1 : 1, center: r.next() < 0.6 });
  if (r.next() < 0.6) plan.push({ layer: "back", side: r.next() < 0.5 ? -1 : 1, center: r.next() < 0.4 });

  const shapes: ShapeSpec[] = [];
  plan.forEach((p, i) => {
    const L = layers[p.layer];
    const form = p.layer === "front" ? pickForm(heroForms) : pickForm(from);
    const isWarm = i === 0 ? heroWarm : i === 1 ? !heroWarm : (i % 2 === 0) === heroWarm;
    for (let attempt = 0; attempt < 40; attempt++) {
      let x: number;
      let y: number;
      if (p.layer === "back" && p.center) {
        // Into the text column, but above or below the headline.
        x = r.range(-0.5, 0.5);
        y = (r.next() < 0.5 ? -1 : 1) * r.range(0.58, 0.95);
      } else if (p.layer === "front") {
        x = p.side * r.range(0.82, 1.06);
        y = r.range(-0.75, 0.55);
      } else {
        x = p.side * r.range(0.68, 1.02);
        y = (r.next() < 0.5 ? -1 : 1) * r.range(0.3, 0.98);
      }
      const shape: ShapeSpec = {
        form,
        palette: temp(isWarm),
        at: [x, y, r.range(L.z[0], L.z[1])],
        size: r.range(L.size[0], L.size[1]),
        rotate: turn(r, form),
        scatter: r.range(L.scatter[0], L.scatter[1]),
      };
      if (!shapes.some((s) => crowds(s, shape))) {
        shapes.push(shape);
        return;
      }
    }
  });

  return {
    ...kuixHeader,
    name: `Seed ${seed}`,
    seed,
    // Loose splats drift up and outwards, away from the text.
    wind: [side * r.range(0.2, 0.6), r.range(0.5, 1), r.range(-0.3, 0.3)],
    drift: r.range(0.04, 0.08),
    accent: r.range(0.008, 0.02),
    shapes,
  };
}

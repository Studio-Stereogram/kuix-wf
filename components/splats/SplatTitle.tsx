"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { hexRgb } from "@/lib/splats/palettes";

// A title that lives inside the splat scene, on the focus plane (z 0): the
// shapes in front of it cover it and the ones behind it are hidden by it.
// It is drawn first and writes depth; the splats test against that.
//
// The letters are set in Geist Mono, very tightly tracked, into a texture:
// red is the sharp glyph, green a blurred copy that marks the air around it.
// The shader then treats the type the way the splats treat their shapes:
// - sprayed: every pixel is drawn or skipped, never half transparent, so the
//   title writes clean depth and carries the same dithered grain;
// - a fill that flows through the brand ramp (deep teal to orange), pushed
//   around by slow noise, with a light band sweeping across now and then;
// - overspray: specks thrown off the edges that drift downwind and shimmer;
// - chromatic fringes, orange on one side and teal on the other, that widen
//   with the wobble;
// - the loupe: under the pointer the spray clears, the fringes close and the
//   letters turn solid and sharp, like the splats in the Loupe halo.

const FOV = 30;
const CAMERA = 10;
const FAMILY = "Scene Mono";

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vNdc;
  void main() {
    vUv = uv;
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vNdc = p.xy / p.w;
    gl_Position = p;
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uType;
  uniform float uTime, uHover, uAspect, uMotion, uPx;
  uniform vec2 uPointer, uTexel;
  uniform vec3 uRamp[6];
  varying vec2 vUv;
  varying vec2 vNdc;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
    return s;
  }
  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0) * 5.0;
    int i = int(floor(t));
    float f = smoothstep(0.0, 1.0, fract(t));
    vec3 c = uRamp[0];
    for (int k = 0; k < 5; k++) if (k == i) c = mix(uRamp[k], uRamp[k + 1], f);
    if (i >= 5) c = uRamp[5];
    return c;
  }

  void main() {
    float t = uTime * uMotion;
    // The loupe: 1 at the pointer, falling off over a wide soft field.
    vec2 d = (vNdc - uPointer) * vec2(uAspect, 1.0);
    float lens = uHover * exp(-2.2 * dot(d, d) / 0.3);

    // A slow liquid wobble, calmed under the loupe.
    vec2 w = vec2(fbm(vUv * vec2(6.0, 3.0) + t * 0.12), fbm(vUv * vec2(6.0, 3.0) + 4.0 - t * 0.1)) - 0.5;
    vec2 uv = vUv + w * uTexel * 9.0 * (1.0 - lens);

    // Chromatic split along a slowly turning direction.
    float ang = 0.6 + sin(t * 0.21) * 0.5;
    vec2 dir = vec2(cos(ang), sin(ang)) * uTexel * mix(4.5, 0.8, lens) * (0.8 + 0.4 * sin(t * 0.7));
    float aR = texture2D(uType, uv + dir).r;
    float aG = texture2D(uType, uv).r;
    float aB = texture2D(uType, uv - dir).r;
    float core = aG;
    float any = max(aG, max(aR, aB));

    // The air around the letters, shifted downwind so the overspray trails.
    vec2 wind = vec2(0.35, 1.0) * uTexel * 26.0;
    float air = texture2D(uType, uv - wind * fract(t * 0.05 + hash(floor(gl_FragCoord.xy / 3.0)) * 0.3)).g;

    // Pixel-stable chance, re-rolled a few times a second for the specks.
    vec2 cell = floor(gl_FragCoord.xy / uPx);
    float h = hash(cell);
    float hs = hash(cell + floor(t * 10.0) * 13.0);

    // Inside: dense, thinned in organic patches; solid under the loupe.
    float patchy = smoothstep(0.25, 0.75, fbm(vUv * vec2(14.0, 6.0) - t * 0.05));
    float fill = mix(0.97 - 0.22 * patchy, 1.0, lens);
    bool inside = core > 0.5 && h < fill;
    // Fringe: a coloured edge where only one of the shifted copies lands.
    bool fringe = !inside && any > 0.5 && h < mix(0.7, 0.15, lens);
    // Overspray: sparse specks in the air, thinning with distance.
    float spray = smoothstep(0.18, 0.7, air) * (1.0 - smoothstep(0.3, 0.8, core)) * 0.3 * (1.0 - 0.8 * lens);
    bool speck = !inside && !fringe && hs < spray * spray * 1.6;
    if (!inside && !fringe && !speck) discard;

    // Colour: the brand ramp, flowing.
    float flow = fbm(vUv * vec2(2.4, 1.2) + vec2(t * 0.06, -t * 0.03));
    vec3 col = ramp(clamp(vUv.x * 0.75 + flow * 0.7 - 0.12, 0.0, 1.0));
    // Grain in the colour, like the splats' organic variation.
    col *= 0.9 + 0.2 * hash(cell + 3.0);
    // A light band sweeping across every few seconds.
    float sweep = fract(t * 0.09);
    float band = exp(-pow((vUv.x + vUv.y * 0.35 - sweep * 1.8 + 0.3) * 9.0, 2.0));
    col = mix(col, vec3(1.0, 0.98, 0.9), band * 0.55 * float(inside));
    // Under the loupe: more contrast and saturation.
    vec3 g = vec3(dot(col, vec3(0.299, 0.587, 0.114)));
    col = mix(col, clamp(g + (col - g) * 1.35 - 0.04, 0.0, 1.0), lens);
    if (fringe) col = aR > aB ? uRamp[5] : uRamp[0];
    if (speck) col = ramp(hash(cell + 9.0) * 0.6 + vUv.x * 0.4);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Brand ramp, deep teal through green and yellow to orange: stops from the
// splat palettes (lib/splats/palettes.ts). Display values, like the splats:
// the shader writes them out as they are.
const RAMP = ["#0B6463", "#028C7E", "#9DBD5A", "#DC9934", "#E6542B", "#A44344"];

type Set = { canvas: HTMLCanvasElement; aspect: number; textWidth: number };

// Sets the title into a canvas: red the sharp type, green a blurred copy.
function setType(lines: string[], weight: number, tracking: number): Set {
  const size = 220;
  const lineH = size * 0.9;
  const c = document.createElement("canvas");
  const g = c.getContext("2d")!;
  const font = `${weight} ${size}px "${FAMILY}", ui-monospace, monospace`;
  g.font = font;
  (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${tracking * size}px`;
  const textWidth = Math.max(...lines.map((l) => g.measureText(l).width + tracking * size));
  const pad = size * 0.7;
  c.width = Math.ceil(textWidth + pad * 2);
  c.height = Math.ceil(lineH * lines.length + pad * 2);
  const draw = (blur: number, colour: string) => {
    g.font = font;
    (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${tracking * size}px`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.filter = blur ? `blur(${blur}px)` : "none";
    g.fillStyle = colour;
    lines.forEach((l, i) => {
      // Canvas adds the tracking after the last letter too; half of it back.
      g.fillText(l, c.width / 2 - (tracking * size) / 2, pad + lineH * (i + 0.5));
    });
  };
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "lighter";
  draw(size * 0.14, "#00ff00");
  draw(0, "#ff0000");
  g.globalCompositeOperation = "source-over";
  g.filter = "none";
  return { canvas: c, aspect: c.width / c.height, textWidth: textWidth / c.width };
}

export function SplatTitle({ text, live }: { text: string; live: boolean }) {
  const { size, viewport, gl } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const [fonts, setFonts] = useState(false);

  useEffect(() => {
    let alive = true;
    const go = () => alive && setFonts(true);
    document.fonts.load(`600 100px "${FAMILY}"`).then(go, go);
    return () => {
      alive = false;
    };
  }, []);

  // Wide screens get two lines (the last word on its own); tall ones a word
  // per line.
  const lines = useMemo(() => {
    const words = text.split(" ");
    return aspect >= 1.05 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : words;
  }, [aspect, text]);
  const set = useMemo(() => (fonts ? setType(lines, 780, -0.1) : null), [fonts, lines]);
  const texture = useMemo(() => {
    if (!set) return null;
    const t = new THREE.CanvasTexture(set.canvas);
    t.colorSpace = THREE.NoColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = gl.capabilities.getMaxAnisotropy();
    return t;
  }, [set, gl]);
  useEffect(() => () => texture?.dispose(), [texture]);

  const uniforms = useMemo(
    () => ({
      uType: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uAspect: { value: 1 },
      uMotion: { value: 1 },
      uPx: { value: 1 },
      uPointer: { value: new THREE.Vector2(9, 9) },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uRamp: { value: RAMP.map((h) => new THREE.Vector3(...hexRgb(h))) },
    }),
    [],
  );

  // The title's width on screen: most of the frame on a wide screen, nearly
  // all of it on a tall one. The plane is the whole canvas, padding included.
  const halfH = CAMERA * Math.tan((FOV * Math.PI) / 360);
  const halfW = halfH * aspect;
  const want = Math.min(halfW * 2 * (aspect >= 1.05 ? 0.7 : 0.88), halfH * 2 * 1.1);
  const planeW = set ? want / set.textWidth : 1;
  const planeH = set ? planeW / set.aspect : 1;

  const hover = useRef({ x: 9, y: 9, on: 0, last: -10 });
  useEffect(() => {
    const move = () => (hover.current.last = performance.now());
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((three, delta) => {
    const u = uniforms;
    if (texture && u.uType.value !== texture && set) {
      u.uType.value = texture;
      u.uTexel.value.set(1 / set.canvas.width, 1 / set.canvas.height);
    }
    u.uTime.value = three.clock.elapsedTime;
    u.uMotion.value = live ? 1 : 0;
    u.uAspect.value = aspect;
    // Specks and dither cells are about one CSS pixel.
    u.uPx.value = viewport.dpr;
    const k = hover.current;
    const active = performance.now() - k.last < 2500;
    k.on += ((active ? 1 : 0) - k.on) * (1 - Math.exp(-delta * 3));
    k.x += (three.pointer.x - k.x) * (1 - Math.exp(-delta * 8));
    k.y += (three.pointer.y - k.y) * (1 - Math.exp(-delta * 8));
    u.uHover.value = k.on;
    u.uPointer.value.set(k.x, k.y);
  });

  if (!texture) return null;
  return (
    <mesh position={[0, 0, 0]} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[planeW, planeH]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthWrite depthTest />
    </mesh>
  );
}

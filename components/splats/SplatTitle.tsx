"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { hexRgb } from "@/lib/splats/palettes";

// A title that lives inside the splat scene, on the focus plane (z 0): the
// shapes in front of it cover it and the ones behind it are hidden by it.
// It is drawn first and writes depth; the splats test against that.
//
// The letters are set in Geist Mono, very tightly tracked, into a texture
// and drawn flat in the ink colour.

const FOV = 30;
const CAMERA = 10;
const FAMILY = "Scene Mono";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Flat: the type in one ink colour, no effects. Edges are smoothed over
// about one screen pixel; the faintest edge pixels are dropped so they do not
// write depth in front of the splats behind.
const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uType;
  uniform vec3 uInk;
  varying vec2 vUv;
  void main() {
    float d = texture2D(uType, vUv).r;
    float w = fwidth(d) * 0.7;
    float a = smoothstep(0.5 - w, 0.5 + w, d);
    if (a < 0.35) discard;
    gl_FragColor = vec4(uInk, a);
  }
`;

// The feed's ink, as display values like the splats.
const INK = "#23261A";

type Set = { canvas: HTMLCanvasElement; aspect: number; textWidth: number; textHeight: number };

// Sets the title into a canvas, white on black.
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
  draw(0, "#ff0000");
  g.globalCompositeOperation = "source-over";
  g.filter = "none";
  return { canvas: c, aspect: c.width / c.height, textWidth: textWidth / c.width, textHeight: (lineH * lines.length) / c.height };
}

export function SplatTitle({ text }: { text: string }) {
  const { size, gl } = useThree();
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

  // Line breaks written into the text are kept as they are. Otherwise wide
  // screens get two lines (the last word on its own) and tall ones a word per
  // line.
  const lines = useMemo(() => {
    if (text.includes("\n")) return text.split("\n");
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
      uInk: { value: new THREE.Vector3(...hexRgb(INK)) },
    }),
    [],
  );

  // The title's width on screen: most of the frame on a wide screen, nearly
  // all of it on a tall one. The plane is the whole canvas, padding included.
  const halfH = CAMERA * Math.tan((FOV * Math.PI) / 360);
  const halfW = halfH * aspect;
  const want = Math.min(halfW * 2 * (aspect >= 1.05 ? 0.7 : 0.88), halfH * 2 * 1.1);
  // A short title would grow too tall: the type itself never takes more than
  // 62% of the frame's height.
  const tall = set ? (want / set.textWidth / set.aspect) * set.textHeight : 0;
  const fit = set && tall > halfH * 2 * 0.62 ? (halfH * 2 * 0.62) / tall : 1;
  const planeW = set ? (want * fit) / set.textWidth : 1;
  const planeH = set ? planeW / set.aspect : 1;

  useFrame(() => {
    if (texture && uniforms.uType.value !== texture) uniforms.uType.value = texture;
  });

  if (!texture) return null;
  return (
    <mesh position={[0, 0, 0]} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[planeW, planeH]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite depthTest />
    </mesh>
  );
}

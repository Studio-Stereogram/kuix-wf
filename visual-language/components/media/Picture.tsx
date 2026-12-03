"use client";
// A round picture of a person (or a letter, or nothing: a tinted disc).
// It grows from nothing when it arrives. With halftone it first appears as a
// screen of square ink cells on the mark's grid, grown from nothing, which
// then gives way to the photo.
import { useEffect, useRef, useState } from "react";
import { clamp, expoOut, reducedMotion, useSeen, vars } from "../motion/reveal";

const INK = "35,38,26";

export function Picture({
  src,
  size = 40,
  bg,
  halftone = false,
  play,
  className,
  children,
}: {
  src?: string;
  size?: number;
  /** Disc colour behind the photo, or of the disc itself: a pastel token, e.g. "var(--sage)". */
  bg?: string;
  halftone?: boolean;
  /** Leave out to arrive on screen; pass a boolean to decide from outside. */
  play?: boolean;
  className?: string;
  /** Text (initials, "+") when there is no photo. */
  children?: React.ReactNode;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const own = useSeen(root, play === undefined);
  const on = play ?? own;
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    const im = img.current;
    if (!halftone || !on || !c || !im || !src) return;
    if (reducedMotion()) return void (im.style.opacity = "1");
    let raf = 0;
    let dead = false;
    const source = new Image();
    source.onload = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.round(size * d);
      const n = Math.max(8, Math.round(size / 3));
      c.width = c.height = px;
      const off = document.createElement("canvas");
      off.width = off.height = n;
      const og = off.getContext("2d");
      const g = c.getContext("2d");
      if (!og || !g) return void (im.style.opacity = "1");
      og.drawImage(source, 0, 0, n, n);
      const data = og.getImageData(0, 0, n, n).data;
      const cell = px / n;
      const t0 = performance.now();
      const step = (now: number) => {
        if (dead) return;
        const p = Math.min(1, (now - t0) / 1400);
        const grow = expoOut(Math.min(1, p / 0.6));
        const fade = clamp((p - 0.5) / 0.5);
        g.clearRect(0, 0, px, px);
        g.fillStyle = `rgb(${INK})`;
        g.beginPath();
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            const i = (y * n + x) * 4;
            const lum = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
            const r = cell * 0.56 * (1 - lum * 0.9) * grow;
            if (r > 0.2) g.rect((x + 0.5) * cell - r, (y + 0.5) * cell - r, r * 2, r * 2);
          }
        g.fill();
        c.style.opacity = String(1 - fade);
        im.style.opacity = String(fade);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    source.onerror = () => void (im.style.opacity = "1");
    source.src = src;
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [halftone, on, src, size]);

  return (
    <span ref={root} className={`av ${children ? "av-text" : ""} ${className ?? ""}`} data-on={on || undefined} style={vars({ "--s": `${size}px`, ...(bg ? { "--bg": bg } : {}) })} aria-hidden>
      {src && !failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} src={src} alt="" width={size} height={size} style={halftone ? { opacity: 0 } : undefined} onError={() => setFailed(true)} />
      )}
      {src && halftone && <canvas ref={canvas} />}
      {children}
    </span>
  );
}

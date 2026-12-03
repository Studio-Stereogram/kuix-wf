"use client";
// The two motion primitives of the KUIX language, and the hooks behind them.
//
// - T: text. Split into the lines it actually breaks into at the current
//   width; each line sits in its own clipped box and slides up into it, one
//   after the other. Text never fades. [Brackets] in the string mark the lead,
//   set in full ink and a heavier weight.
// - Rv: a surface (panel, picture, icon, group) uncovered by a wipe, or a
//   hairline drawn across.
//
// Both arrive the first time they are themselves on screen, never because a
// parent is, so nothing plays out of sight. Under a <Reveal ready={false}>
// nothing arrives until the page says it is ready (the build-up in Shell).
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const expoOut = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const vars = (v: Record<string, string | number>) => v as CSSProperties;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// ready: the page's build-up has finished and things may start arriving.
// Outside a provider everything is ready at once.
export const RevealContext = createContext<{ ready: boolean }>({ ready: true });
export function Reveal({ ready, children }: { ready: boolean; children: ReactNode }) {
  return <RevealContext.Provider value={{ ready }}>{children}</RevealContext.Provider>;
}

// One shared observer tells each element the first time it comes on screen.
const waiting = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;
const watch = (el: Element, cb: () => void) => {
  observer ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        waiting.get(e.target)?.();
        waiting.delete(e.target);
        observer?.unobserve(e.target);
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  waiting.set(el, cb);
  observer.observe(el);
  return () => {
    waiting.delete(el);
    observer?.unobserve(el);
  };
};

/** True from the first time the element is on screen (once the page is ready). */
export function useSeen<T extends Element>(ref: RefObject<T | null>, enabled = true) {
  const { ready } = useContext(RevealContext);
  const [seen, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || !enabled || seen) return;
    return watch(el, () => set(true));
  }, [ref, ready, enabled, seen]);
  return seen;
}

/** True while the element is on screen; for loops that should only run then. */
export function useOnScreen<T extends Element>(ref: RefObject<T | null>) {
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}

type Word = { t: string; s: boolean };
type Tag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "b" | "figcaption" | "li" | "label";

/**
 * Text that rises line by line. play: leave it out and the text arrives when
 * it comes on screen; pass a boolean to decide from outside (false sends it
 * back down). delay is in seconds.
 */
export function T({ text, as = "span", className, delay = 0, play }: { text: string; as?: Tag; className?: string; delay?: number; play?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const own = useSeen(ref, play === undefined);
  const on = play ?? own;
  const [lines, setLines] = useState<Word[][] | null>(null);
  // The lines must be on the page, hidden, for a frame before they can rise.
  const [armed, setArmed] = useState(false);
  const width = useRef(0);
  const split = lines !== null;
  useEffect(() => {
    if (!split || armed) return;
    const id = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(id);
  }, [split, armed]);

  const words: Word[] = [];
  text.split(/(\[[^\]]+\])/).forEach((part) => {
    const s = part.startsWith("[");
    (s ? part.slice(1, -1) : part).split(/\s+/).forEach((t) => t && words.push({ t, s }));
  });

  // Measure which words share a line, then render the lines.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || lines) return;
    const out: Word[][] = [];
    let top: number | null = null;
    el.querySelectorAll<HTMLElement>(".tw").forEach((w, i) => {
      if (w.offsetTop !== top) {
        top = w.offsetTop;
        out.push([]);
      }
      out[out.length - 1].push(words[i]);
    });
    width.current = el.offsetWidth;
    setLines(out.length ? out : [words]);
  });
  useEffect(() => setLines(null), [text]);
  // A new width (or the font arriving) means new line breaks.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.offsetWidth - width.current) > 0.5) setLines(null);
    });
    ro.observe(el);
    document.fonts?.ready.then(() => setLines(null));
    return () => ro.disconnect();
  }, []);

  const run = (ws: Word[], key: string) => {
    const groups: Word[] = [];
    ws.forEach((w) => {
      const last = groups[groups.length - 1];
      if (last && last.s === w.s) last.t += ` ${w.t}`;
      else groups.push({ ...w });
    });
    return groups.map((g, i) => (
      <span key={`${key}-${i}`}>
        {i > 0 && " "}
        {g.s ? <b className="lead">{g.t}</b> : g.t}
      </span>
    ));
  };
  const Root = as as "span";
  return (
    <Root ref={ref as RefObject<HTMLSpanElement>} className={`t ${className ?? ""}`} data-lines={lines ? "" : undefined} data-in={(on && armed) || undefined} style={vars({ "--d": `${delay}s` })}>
      {lines
        ? lines.map((l, i) => (
            <span key={i} className="ln" style={vars({ "--l": i })}>
              <span className="ln-i">{run(l, `l${i}`)}</span>
            </span>
          ))
        : words.map((w, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className={w.s ? "tw lead" : "tw"}>{w.t}</span>
            </span>
          ))}
    </Root>
  );
}

/**
 * A surface uncovered when it comes on screen. kind: "wipe" (panels,
 * pictures: opens downwards), "wipe-x" (opens left to right), "rule" (a
 * hairline drawing across; give it className="rule"), "pop" (small groups:
 * rises 8px while it opens).
 */
export function Rv({
  children,
  as = "div",
  kind = "wipe",
  className,
  delay = 0,
  play,
  style,
  ...rest
}: { children?: ReactNode; as?: "div" | "span" | "figure" | "ul" | "li" | "section" | "article"; kind?: "wipe" | "wipe-x" | "rule" | "pop"; className?: string; delay?: number; play?: boolean; style?: CSSProperties } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const own = useSeen(ref, play === undefined);
  const Root = as as "div";
  return (
    <Root ref={ref as RefObject<HTMLDivElement>} className={`rv rv-${kind} ${className ?? ""}`} data-in={(play ?? own) || undefined} style={{ ...vars({ "--d": `${delay}s` }), ...style }} {...rest}>
      {children}
    </Root>
  );
}

/** A number that rises out of its line and counts up as it does. */
export function Counter({ value, decimals = 0, suffix = "", className }: { value: number; decimals?: number; suffix?: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const seen = useSeen(root);
  useEffect(() => {
    const el = num.current;
    if (!el || !seen || reducedMotion()) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 1800);
      el.textContent = (value * expoOut(p)).toFixed(decimals) + suffix;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, decimals, suffix]);
  return (
    <span ref={root} className={`t ${className ?? ""}`} data-lines="" data-in={seen || undefined}>
      <span className="ln">
        <span ref={num} className="ln-i">
          {value.toFixed(decimals) + suffix}
        </span>
      </span>
    </span>
  );
}

/** Three small squares that hop while someone is "typing". */
export function Typing({ on }: { on: boolean }) {
  return (
    <span className="typing" data-on={on || undefined} aria-hidden>
      <i />
      <i />
      <i />
    </span>
  );
}

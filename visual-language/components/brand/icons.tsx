// Line icons in the manner of a technical diagram, the KUIX way of drawing
// an idea: 1px strokes in ink, secondary lines dotted and at half opacity,
// small filled or open square nodes, and a ground line. Drawn on a 96 x 68
// grid, shown at 64 to 96px wide (.icon). To make a new one, keep to the
// same parts: one main figure, one dotted "context" figure, one or two
// square nodes, the ground line.
import type { ReactNode } from "react";

// ---------- Method icons ----------
// One per step, drawn like small technical diagrams: 1px lines, dotted
// secondary lines, small square nodes.
const dim = { opacity: 0.5 };
const dots = { strokeDasharray: "1 3", strokeLinecap: "round" as const };
const sq = (x: number, y: number, s = 5, filled = true) => (
  <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} />
);

const methodIcons: Record<string, ReactNode> = {
  // Personas: one person in focus, two more sketched in beside them.
  personas: (
    <>
      <circle cx="48" cy="22" r="8" />
      <path d="M30 54c0-10 8-17 18-17s18 7 18 17" />
      <g style={dim} {...dots}>
        <circle cx="19" cy="29" r="6" />
        <path d="M7 54c0-7 5-12 12-12" />
        <circle cx="77" cy="29" r="6" />
        <path d="M89 54c0-7-5-12-12-12" />
      </g>
      <path d="M4 62h88" style={dim} />
      {sq(48, 62)}
    </>
  ),
  // User journeys: a route from start to finish through a few stops.
  journeys: (
    <>
      <path d="M10 52h14c11 0 11-30 22-30h4c11 0 11 22 22 22h12" />
      <path d="M10 52 84 44" style={dim} {...dots} />
      {sq(10, 52, 6)}
      <circle cx="24" cy="52" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="48" cy="22" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="72" cy="44" r="2.5" fill="currentColor" stroke="none" />
      {sq(86, 44, 6, false)}
      <path d="M4 62h88" style={dim} />
    </>
  ),
  // Scoping: everything that could be built, with a frame drawn round what
  // goes in. The rest waits outside it.
  scoping: (
    <>
      <rect x="8" y="5" width="80" height="50" style={dim} {...dots} />
      <rect x="20" y="15" width="40" height="30" />
      {sq(20, 15)}
      {sq(60, 15)}
      {sq(20, 45)}
      {sq(60, 45)}
      <rect x="28" y="23" width="10" height="10" fill="currentColor" stroke="none" />
      <rect x="42" y="23" width="10" height="10" />
      <path d="M28 38.5h24" />
      <g style={dim}>
        <rect x="70" y="23" width="10" height="10" strokeDasharray="2 2" />
        <path d="M70 38.5h10" {...dots} />
      </g>
      <path d="M4 62h88" style={dim} />
    </>
  ),
  // Clear plan: staggered stages on a timeline with a milestone.
  plan: (
    <>
      <path d="M10 18h28M30 34h28M50 50h28" />
      {sq(10, 18)}
      {sq(30, 34)}
      {sq(50, 50)}
      {sq(80, 50, 6, false)}
      <path d="M58 8v54" style={dim} {...dots} />
      <path d="M55 8h6M58 5v6" />
      <path d="M4 62h88" style={dim} />
    </>
  ),
};

// ---------- Service icons ----------
// One per service, in the same manner as the method icons.
const serviceIcons: Record<string, ReactNode> = {
  // Discovery: a lens over the field, with the point it has found.
  discovery: (
    <>
      <circle cx="42" cy="30" r="15" />
      <path d="M53 41 68 56" />
      <circle cx="42" cy="30" r="25" style={dim} {...dots} />
      <path d="M42 9v7M42 44v7M21 30h7M56 30h7" style={dim} />
      {sq(42, 30)}
      {sq(70, 58, 6, false)}
      <path d="M4 62h60" style={dim} />
    </>
  ),
  // Planning: a board laid out in parts, one of them placed.
  planning: (
    <>
      <rect x="14" y="8" width="68" height="46" />
      <path d="M14 20h68M38 20v34" style={dim} />
      <path d="M46 30h28M46 38h20M46 46h24" style={dim} {...dots} />
      <rect x="20" y="27" width="12" height="12" fill="currentColor" stroke="none" />
      <rect x="20" y="43" width="12" height="6" style={dim} />
      {sq(82, 8, 5)}
      <path d="M4 62h88" style={dim} />
    </>
  ),
  // Implementation: code brackets around the part being built.
  implementation: (
    <>
      <path d="M30 16 12 34l18 18M66 16l18 18-18 18" />
      <path d="M56 10 40 58" style={dim} {...dots} />
      {sq(48, 34, 7)}
      <path d="M22 34h16M58 34h16" style={dim} />
      <path d="M4 62h88" style={dim} />
    </>
  ),
  // Maintenance: a loop that keeps running, with a steady pulse inside.
  maintenance: (
    <>
      <path d="M70 34a22 22 0 1 1-6.5-15.6" />
      <path d="M64.5 7.5v11h-11" />
      <circle cx="48" cy="34" r="30" style={dim} {...dots} />
      <path d="M33 34h7l4-8 5 16 4-8h8" style={dim} />
      {sq(70, 34)}
    </>
  ),
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={`micon ${className ?? ""}`} viewBox="0 0 96 68" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      {serviceIcons[name]}
    </svg>
  );
}

export function MethodIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={`micon ${className ?? ""}`} viewBox="0 0 96 68" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      {methodIcons[name]}
    </svg>
  );
}

export const serviceIconNames = Object.keys(serviceIcons);
export const methodIconNames = Object.keys(methodIcons);

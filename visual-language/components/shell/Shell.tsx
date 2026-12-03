"use client";
// The page chrome and its build-up, as on the feed: the mark morphs alone
// in the middle of the paper while the type loads (at least 1.4s), then the
// top bar drops in, the mark in it folds up layer by layer, and the page
// starts arriving (everything under <Reveal> waits for this moment).
import { useEffect, useState, type ReactNode } from "react";
import { Mark } from "../brand/Mark";
import { reducedMotion, Reveal } from "../motion/reveal";

export type NavLink = { href: string; label: string };

export function Shell({
  children,
  nav = [],
  current,
  cta,
  footer,
}: {
  children: ReactNode;
  /** Page links in the bar (hidden on phones) and the footer. */
  nav?: NavLink[];
  /** href of the current page, marked in the bar. */
  current?: string;
  /** The one call to action in the bar. */
  cta?: { label: string; href?: string; onClick?: () => void };
  /** Footer: what the studio is, and how to reach it. */
  footer?: { line: string; email?: string };
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const wait = new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 1400));
    Promise.all([wait, document.fonts?.ready]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Reveal ready={ready}>
      <div className="page" data-ready={ready || undefined}>
        <div className="boot" aria-hidden>
          <Mark size={48} morph period={2.4} hold={0.1} />
        </div>

        <header className="bar">
          <a href="/" className="bar-mark" aria-label="KUIX, home">
            <Mark size={24} className="fold-mark" label="KUIX" />
            <span>KUIX</span>
          </a>
          <div className="bar-end">
            {nav.length > 0 && (
              <nav className="bar-nav" aria-label="Pages">
                {nav.map((l) => (
                  <a key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}>
                    {l.label}
                  </a>
                ))}
              </nav>
            )}
            {cta &&
              (cta.href ? (
                <a className="btn btn-s" href={cta.href}>
                  {cta.label}
                </a>
              ) : (
                <button type="button" className="btn btn-s" onClick={cta.onClick}>
                  {cta.label}
                </button>
              ))}
          </div>
        </header>

        <main style={{ position: "relative" }}>{children}</main>

        <footer className="foot">
          <span className="foot-brand">
            <Mark size={16} finish="flat" /> KUIX · {footer?.line ?? "Design and development studio"}
          </span>
          {footer?.email && <span style={{ userSelect: "all" }}>{footer.email}</span>}
          {nav.length > 0 && (
            <nav aria-label="Pages">
              {nav.map((l) => (
                <a key={l.href} href={l.href}>
                  {l.label}
                </a>
              ))}
            </nav>
          )}
        </footer>
      </div>
    </Reveal>
  );
}

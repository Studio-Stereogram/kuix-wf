"use client";
// An example of the language on a non-feed page: the opening over the 3D
// backdrop, then sections on a grid (cards, a sticky split with a list, numbers)
// and a centred close. Use it as a starting point, not a template to keep.
import { useState } from "react";
import { closing, hero, impact, nav, people, services, work, workStatus } from "@/content/site";
import { Mark } from "../brand/Mark";
import { ServiceIcon } from "../brand/icons";
import { Picture } from "../media/Picture";
import { Counter, Rv, T } from "../motion/reveal";
import { Shell } from "../shell/Shell";
import { Backdrop } from "../splats/Backdrop";

export function Landing() {
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const shown = work.filter((w) => filter === "all" || w.status === filter);
  const count = (s: "active" | "done") => work.filter((w) => w.status === s).length;

  return (
    <Shell nav={nav} current="/" cta={{ label: hero.cta, href: "#contact" }} footer={{ line: "Design and development studio", email: closing.email }}>
      {/* The opening: one centred column over the backdrop */}
      <Backdrop />
      <section className="hero">
        <div className="hero-mark">
          <Mark size={72} morph period={8} label="KUIX" />
        </div>
        <T text={hero.label} className="eyebrow" delay={0.25} />
        <T as="h1" text={hero.title} className="display" delay={0.3} />
        <T as="p" text={hero.text} className="body" delay={0.5} />
        <Rv kind="pop" className="row" delay={0.9}>
          <a className="btn" href="#contact">
            {hero.cta}
          </a>
          <a className="btn btn-line" href="#work">
            {hero.more}
          </a>
        </Rv>
      </section>

      {/* Cards on a four-column grid */}
      <div className="wrap" id="services">
        <section className="section">
          <Rv kind="rule" className="rule" />
          <div className="section-head">
            <div>
              <T text="Services" className="eyebrow" />
              <T as="h2" text="[One team from start to finish,] so nothing is lost between stages." className="display" delay={0.05} />
            </div>
            <T as="p" text="Four stages, each with something you can hold at the end of it. You can stop after any of them." className="body" delay={0.15} />
          </div>
          <div className="grid grid-4">
            {services.map((s, n) => (
              <Rv key={s.title} className="panel card" delay={n * 0.07}>
                <span className="icon">
                  <ServiceIcon name={s.icon} />
                </span>
                <T as="h3" text={s.title} className="title" delay={0.15 + n * 0.07} />
                <T as="p" text={s.body} className="body-s" delay={0.2 + n * 0.07} />
                <div className="chips">
                  {s.deliverables.map((d) => (
                    <span key={d} className="chip">
                      {d}
                    </span>
                  ))}
                </div>
              </Rv>
            ))}
          </div>
        </section>
      </div>

      {/* A sticky text column beside a list */}
      <div className="wrap" id="work">
        <section className="section split-wide">
          <Rv kind="rule" className="rule" />
          <div className="sticky" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <T text="Work" className="eyebrow" />
            <T as="h2" text="[What’s on the board right now.]" className="display" delay={0.05} />
            <T as="p" text="Three active, the rest delivered. The longest relationship is Northwind, since 2024." className="body" delay={0.15} />
            <div className="tabs" role="group" aria-label="Filter projects">
              {(["all", "active", "done"] as const).map((f) => (
                <button key={f} type="button" className="tab" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === "all" ? "All" : workStatus[f]}
                  <span>{f === "all" ? work.length : count(f)}</span>
                </button>
              ))}
            </div>
          </div>
          <Rv className="panel">
            <div className="rows-head">
              <span className="live" /> <span className="meta">Project board</span>
            </div>
            <div className="rows">
              {shown.map((w) => (
                <div key={w.client} className="rows-row">
                  <span>
                    <b>{w.client}</b> · {w.platform}
                  </span>
                  <span>{w.sector}</span>
                  <span className="status" data-status={w.status}>
                    {w.year}
                  </span>
                </div>
              ))}
            </div>
          </Rv>
        </section>
      </div>

      {/* Numbers */}
      <div className="wrap" id="studio">
        <section className="section">
          <Rv kind="rule" className="rule" />
          <div className="grid grid-3">
            {impact.map((m, n) => (
              <Rv key={m.label} className="panel metric" delay={n * 0.07}>
                <b>{m.label}</b>
                <Counter value={m.value} suffix={m.suffix} className="big" />
                <span className="meta">{m.note}</span>
              </Rv>
            ))}
          </div>
        </section>
      </div>

      {/* The close: centred, the people who will answer */}
      <div className="wrap" id="contact">
        <section className="section hero" style={{ minHeight: 0 }}>
          <Rv kind="rule" className="rule" />
          <div className="faces">
            {people.map((p) => (
              <Picture key={p.name} src={p.img} bg={p.bg} size={64} halftone />
            ))}
          </div>
          <T text={closing.label} className="eyebrow" />
          <T as="h2" text={closing.title} className="display" delay={0.05} />
          <T as="p" text={closing.text} className="body" delay={0.15} />
          <Rv kind="pop" className="row" delay={0.3}>
            <a className="btn" href={`mailto:${closing.email}`}>
              Write to us
            </a>
            <a className="btn btn-line" href="#services">
              How we work
            </a>
          </Rv>
          <T as="p" text={closing.small} className="small" delay={0.35} />
        </section>
      </div>
    </Shell>
  );
}

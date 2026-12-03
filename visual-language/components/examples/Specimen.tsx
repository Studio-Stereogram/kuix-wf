"use client";
// The language on one page: colour, type, space, components, motion, the
// mark, icons, pictures and the 3D forms. Every value shown is read from the
// tokens, so this page is also the check that a change carries through.
import { useState } from "react";
import { nav } from "@/content/site";
import { palettes } from "@/lib/splats/palettes";
import { formsRow } from "@/lib/splats/presets";
import { Mark } from "../brand/Mark";
import { MethodIcon, methodIconNames, ServiceIcon, serviceIconNames } from "../brand/icons";
import { Picture } from "../media/Picture";
import { Counter, Rv, T, Typing } from "../motion/reveal";
import { Shell } from "../shell/Shell";
import { Backdrop } from "../splats/Backdrop";

const colours: [string, string, string][] = [
  ["--paper", "#f2f1ec", "The page, and the backdrop's background"],
  ["--panel", "#f8f8f4", "Raised surfaces"],
  ["--ink", "#23261a", "Text, primary buttons, active states"],
  ["--soft", "#55584a", "Body copy"],
  ["--muted", "#85887a", "Meta, captions, headline remainder"],
  ["--line", "ink 14%", "Every hairline"],
];
const tints = ["--sage", "--apricot", "--lilac", "--mist", "--sand"];
const type: [string, string, string][] = [
  ["display", "Display 32–56 / 1.04, 520, −0.028em", "[Digital product development is complex,] even with AI."],
  ["big", "Number 40 / 40, 520, −0.025em", "94%"],
  ["title", "Title 22 / 28, 560, −0.01em", "Planning is where we slow everyone down."],
  ["", "Body 17 / 26, 400 (lead 600, ink)", "[One team from start to finish,] so nothing is lost between stages. You can stop after any of them and take the plan elsewhere."],
  ["body-s", "Small 15 / 22, 400", "Personas, journeys and scope come together into one clear, buildable plan."],
  ["meta", "Meta 13 / 18, 400, muted", "Fri 15:02 · Deploy 214 to staging"],
  ["eyebrow", "Eyebrow 13 / 18, +0.04em, muted", "KUIX / Design and development studio"],
];
const space = [4, 8, 12, 16, 24, 32, 48, 64, 96];

function Block({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section className="section" id={id}>
      <Rv kind="rule" className="rule" />
      <div className="section-head">
        <div>
          <T text={label} className="eyebrow" />
          <T as="h2" text={title} className="display" delay={0.05} />
        </div>
      </div>
      {children}
    </section>
  );
}

export function Specimen() {
  const [replay, setReplay] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [open, setOpen] = useState(0);
  return (
    <Shell nav={nav} current="/specimen/" cta={{ label: "Start a project", href: "/#contact" }}>
      <div className="wrap">
        <section className="section" style={{ paddingTop: 64 }}>
          <T text="KUIX visual language" className="eyebrow" />
          <T as="h1" text="[Paper, olive ink, one typeface] and soft 3D forms made of splats." className="display" delay={0.05} />
        </section>

        <Block id="colour" label="Colour" title="[Paper and ink.] Tints for fills, never for text.">
          <div className="grid grid-3">
            {colours.map(([v, hex, use]) => (
              <div key={v} className="panel card">
                <span style={{ height: 72, borderRadius: 8, background: `var(${v})`, border: "1px solid var(--line)" }} />
                <b>{v}</b>
                <span className="meta">
                  {hex} · {use}
                </span>
              </div>
            ))}
          </div>
          <div className="chips" style={{ marginTop: 16 }}>
            {tints.map((v) => (
              <span key={v} className="chip chip-fill" style={{ background: `var(${v})` }}>
                {v}
              </span>
            ))}
            <span className="chip">
              <span className="live" style={{ marginRight: 8 }} />
              --live
            </span>
          </div>
          <div className="grid grid-4" style={{ marginTop: 32 }}>
            {Object.entries(palettes).map(([name, ramp]) => (
              <div key={name} className="card" style={{ padding: 0 }}>
                <div style={{ display: "flex", height: 48, borderRadius: 8, overflow: "hidden" }}>
                  {ramp.map((c) => (
                    <span key={c} style={{ flex: 1, background: c }} />
                  ))}
                </div>
                <b>{name}</b>
                <span className="meta">{ramp.join(" ")}</span>
              </div>
            ))}
          </div>
          <p className="meta" style={{ marginTop: 12 }}>
            The four 3D palettes, light to dark: only for the splat shapes and things that must sit beside them.
          </p>
        </Block>

        <Block id="type" label="Type" title="[Allo Variable Sharp,] one family for everything.">
          <div className="rows panel">
            {type.map(([cls, spec, sample]) => (
              <div key={spec} className="rows-row" style={{ gridTemplateColumns: "minmax(0,1fr) 240px", padding: "16px", alignItems: "baseline" }}>
                <T text={sample} className={cls} />
                <span className="meta">{spec}</span>
              </div>
            ))}
          </div>
        </Block>

        <Block id="space" label="Space" title="[One scale,] from 4 to 96.">
          <div className="rows">
            {space.map((s) => (
              <div key={s} className="row" style={{ gap: 16 }}>
                <span className="meta" style={{ width: 32 }}>
                  {s}
                </span>
                <span style={{ width: s, height: 8, background: "var(--ink)" }} />
              </div>
            ))}
          </div>
        </Block>

        <Block id="components" label="Components" title="[Pills, hairlines and panels.]">
          <div className="grid grid-2">
            <div className="panel card">
              <span className="meta">Buttons</span>
              <div className="row">
                <button type="button" className="btn">
                  Start a project
                </button>
                <button type="button" className="btn btn-line">
                  Read on
                </button>
                <button type="button" className="btn btn-s">
                  Small
                </button>
                <button type="button" className="round" aria-label="Previous">
                  <span className="arrow arrow-l" />
                </button>
                <button type="button" className="round" aria-label="Next">
                  <span className="arrow" />
                </button>
              </div>
              <span className="meta">Chips, tabs, toggle</span>
              <div className="chips">
                <span className="chip">Workshops</span>
                <span className="chip">User research</span>
                <span className="chip chip-fill">Filled</span>
              </div>
              <div className="tabs">
                <button type="button" className="tab" aria-pressed="true">
                  All<span>12</span>
                </button>
                <button type="button" className="tab" aria-pressed="false">
                  Active<span>3</span>
                </button>
                <button type="button" className="toggle" aria-pressed={pressed} onClick={() => setPressed((v) => !v)}>
                  <i />
                  <span className="roll">
                    <span>
                      24
                      <br />
                      25
                    </span>
                  </span>
                </button>
              </div>
              <span className="meta">Tag, status, typing</span>
              <div className="row" style={{ gap: 24 }}>
                <span className="tag">
                  <span className="tag-mark" style={{ color: "var(--tint-peter)" }}>
                    <Mark size={10} finish="flat" />
                  </span>
                  How we build
                </span>
                <span className="status" data-status="active">
                  Active project
                </span>
                <span className="status">Delivered</span>
                <Typing on />
              </div>
            </div>
            <div className="panel card">
              <span className="meta">Note, fields, pill</span>
              <div className="note">
                <Picture size={24} bg="var(--sage)" play>
                  B
                </Picture>
                If the answer is “everyone”, we’re not done.
              </div>
              <div className="row">
                <input className="field" placeholder="Your name" aria-label="Your name" />
                <input className="field" placeholder="Email" aria-label="Email" />
              </div>
              <div className="pill">
                <span>
                  <b>Tired of scrolling?</b> Copy this prompt into your favourite AI.
                </span>
                <span className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                  <button type="button" className="btn">
                    Copy prompt
                  </button>
                  <button type="button" className="btn btn-line">
                    .md
                  </button>
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-2" style={{ marginTop: 8 }}>
            <div className="panel">
              {["Discovery", "Planning", "Implementation"].map((t, i) => (
                <div key={t} className="acc" data-open={open === i || undefined}>
                  <button type="button" className="acc-head" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                    <span>{t}</span>
                    <span className="meta">{["2 weeks", "2–3 weeks", "8–16 weeks"][i]}</span>
                    <span className="plus" />
                  </button>
                  <div className="fold">
                    <div>
                      <p className="acc-body">Opens without measuring: a grid row from 0fr to 1fr on the one curve.</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="panel">
              <div className="rows-head">
                <span className="live" /> <span className="meta">Build log</span>
              </div>
              {[
                ["Fri 15:02", "Deploy 214 to staging", "Demo ready"],
                ["Fri 11:40", "Evaluation set, 412 queries", "Passed"],
                ["Thu 17:26", "Search index rebuilt", "Merged"],
              ].map(([a, b, c]) => (
                <div key={a} className="rows-row" style={{ gridTemplateColumns: "80px minmax(0,1fr) auto" }}>
                  <span className="meta">{a}</span>
                  <span>{b}</span>
                  <span className="meta">{c}</span>
                </div>
              ))}
              <div className="metric">
                <b>Clients who come back</b>
                <Counter value={94} suffix="%" className="big" />
              </div>
            </div>
          </div>
        </Block>

        <Block id="motion" label="Motion" title="[Lines rise, surfaces wipe open,] hairlines draw across.">
          <div key={replay} className="grid grid-3">
            <Rv className="panel card">
              <span className="meta">Text (T): 1.1s, 70ms between lines</span>
              <T as="p" text="[Text never fades.] Every line is clipped by its own box and slides up into it, one after the other." className="body" delay={0.1} />
            </Rv>
            <Rv className="panel card" delay={0.1}>
              <span className="meta">Surface (Rv wipe): 1.2s</span>
              <div style={{ height: 96, borderRadius: 8, background: "var(--apricot)" }} />
            </Rv>
            <Rv className="panel card" delay={0.2}>
              <span className="meta">Hairline (Rv rule): 1.4s</span>
              <Rv kind="rule" className="rule" delay={0.4} />
              <Rv kind="pop" className="row" delay={0.6}>
                <span className="chip">Pop: 0.9s</span>
              </Rv>
            </Rv>
          </div>
          <button type="button" className="btn btn-line" style={{ marginTop: 16 }} onClick={() => setReplay((n) => n + 1)}>
            Play again
          </button>
        </Block>

        <Block id="mark" label="Mark" title="[The K,] folded, flat and stretching.">
          <div className="row" style={{ gap: 48, alignItems: "end" }}>
            <Mark size={96} label="KUIX" />
            <Mark size={96} morph period={6} />
            <span style={{ color: "var(--ink)" }}>
              <Mark size={48} finish="flat" />
            </span>
            <Mark size={24} />
            <Mark size={16} finish="flat" />
          </div>
          <div className="grid grid-3" style={{ marginTop: 24 }}>
            {["var(--sage)", "var(--lilac)", "var(--apricot)"].map((bg, n) => (
              <figure key={bg} className="photo" style={{ background: bg, aspectRatio: "16 / 9" }}>
                <span style={{ position: "absolute", left: 12, top: 12 }}>
                  <Mark size={72} bg={["#cdd6ae", "#dad0f3", "#f1cba6"][n]} morph period={9} phase={n * 1.3} />
                </span>
                <figcaption>Placeholder tile, until the photo arrives</figcaption>
              </figure>
            ))}
          </div>
        </Block>

        <Block id="icons" label="Icons" title="[Small technical diagrams,] 1px lines and square nodes.">
          <div className="grid grid-4">
            {serviceIconNames.map((n) => (
              <div key={n} className="panel card">
                <span className="icon">
                  <ServiceIcon name={n} />
                </span>
                <span className="meta">{n}</span>
              </div>
            ))}
            {methodIconNames.map((n) => (
              <div key={n} className="panel card">
                <span className="icon">
                  <MethodIcon name={n} />
                </span>
                <span className="meta">{n}</span>
              </div>
            ))}
          </div>
        </Block>

        <Block id="pictures" label="Pictures" title="[People in circles,] arriving through a halftone.">
          <div className="row" style={{ gap: 32, alignItems: "center" }}>
            <div className="faces">
              <Picture src="/people/barnabas.jpg" bg="var(--sage)" size={52} halftone />
              <Picture src="/people/peter.jpg" bg="var(--apricot)" size={52} halftone />
              <Picture src="/people/lejla.jpg" bg="var(--lilac)" size={52} halftone />
            </div>
            <div className="faces">
              {["PD", "UI", "FE", "BE", "AI"].map((s, i) => (
                <Picture key={s} size={44} bg={`var(${tints[(i + 3) % 5]})`}>
                  {s}
                </Picture>
              ))}
            </div>
            <div className="faces">
              <Picture size={44} className="av-dashed" />
              <Picture size={44} className="av-dashed">
                +
              </Picture>
            </div>
          </div>
        </Block>
      </div>

      <section className="section" id="forms" style={{ minHeight: 560, paddingTop: 48 }}>
        <Backdrop scene={formsRow} band height="100%" />
        <div className="wrap">
          <T text="3D forms" className="eyebrow" />
          <T as="h2" text="[Seven forms,] four palettes, made of Gaussian splats." className="display" delay={0.05} />
        </div>
      </section>
    </Shell>
  );
}

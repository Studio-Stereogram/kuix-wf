"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CopyIcon, DicesIcon, DownloadIcon, ImageDownIcon, PlusIcon, RotateCcwIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { SplatBackdrop } from "@/components/splats/SplatBackdrop";
import { MAX_SHAPES } from "@/lib/splats/build";
import { compose, defaultScene } from "@/lib/splats/compose";
import { halos, type Halo } from "@/lib/splats/halos";
import { INTENSITY, withIntensity } from "@/lib/splats/intensity";
import { palettes } from "@/lib/splats/palettes";
import { forms, type Form, type PaletteName, type ShapeSpec, type SplatScene } from "@/lib/splats/spec";
import { PageText } from "./PageText";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";

// The scene builder, the backdrop's lab. A scene is plain data
// (lib/splats/spec.ts); this edits it with a live preview, optionally under
// the homepage's opening copy, and hands it back as JSON for the site to use.
// It always starts from the default scene (the KUIX header).

const paletteNames = Object.keys(palettes) as PaletteName[];
const formNames: Record<Form, string> = {
  cube: "Cube",
  donut: "Donut",
  torus: "Torus",
  pyramid: "Pyramid",
  cylinder: "Cylinder",
  capsule: "Capsule",
  octahedron: "Octahedron",
};
const paletteNamesShown: Record<PaletteName, string> = { orange: "Orange", green: "Green", blue: "Blue", ruby: "Ruby", violet: "Violet" };
const frames = {
  fill: { name: "Fill", aspect: null as number | null },
  desktop: { name: "Desktop", aspect: 16 / 10 },
  phone: { name: "Phone", aspect: 9 / 19.5 },
};
type FrameName = keyof typeof frames;

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const round = (v: number, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const swatch = (p: PaletteName) => ({ background: `linear-gradient(135deg, ${palettes[p].join(", ")})` });
const layerOf = (z: number) => (z > -0.6 ? "Front" : z > -2.2 ? "Middle" : "Back");

function Field({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label className="text-muted-foreground text-xs font-normal">{label}</Label>
        <span className="text-muted-foreground text-xs tabular-nums">{step >= 1 ? Math.round(value) : value.toFixed(step < 0.01 ? 3 : 2)}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-3">
      <div className="text-xs font-medium tracking-wide uppercase">{title}</div>
      {children}
    </div>
  );
}

// Fills in anything an imported scene leaves out, and drops what it cannot use.
function sanitise(input: unknown): SplatScene {
  const s = (typeof input === "object" && input ? input : {}) as Partial<SplatScene>;
  const shapes = Array.isArray(s.shapes) ? s.shapes : [];
  return {
    ...clone(defaultScene),
    ...s,
    style: { ...defaultScene.style, ...(s.style ?? {}) },
    shapes: shapes
      .filter((sh) => sh && forms.includes(sh.form) && paletteNames.includes(sh.palette))
      .slice(0, MAX_SHAPES)
      .map((sh) => ({ scatter: 0.5, ...sh })),
  };
}

export function Builder() {
  const [scene, setScene] = useState<SplatScene>(() => clone(defaultScene));
  const [intensity, setIntensity] = useState(INTENSITY.neutral);
  // The preview rebuilds a moment after the last edit, not on every step of a
  // slider.
  const [shown, setShown] = useState<SplatScene>(scene);
  useEffect(() => {
    const id = setTimeout(() => setShown(withIntensity(scene, intensity)), 250);
    return () => clearTimeout(id);
  }, [scene, intensity]);

  const [halo, setHalo] = useState<Halo>("loupe");
  const [draft, setDraft] = useState(true);
  const [frame, setFrame] = useState<FrameName>("desktop");
  const [safe, setSafe] = useState(false);
  const [text, setText] = useState(true);
  const [seed, setSeed] = useState(42);
  const [allForms, setAllForms] = useState(true);
  const [openShape, setOpenShape] = useState("");
  const [note, setNote] = useState("");
  const [importText, setImportText] = useState("");
  const stage = useRef<HTMLDivElement>(null);

  const preview = useMemo(() => (draft ? { ...shown, count: Math.round(shown.count * 0.4) } : shown), [shown, draft]);

  const say = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(""), 2400);
  };
  const edit = (fn: (s: SplatScene) => void) =>
    setScene((prev) => {
      const next = clone(prev);
      fn(next);
      return next;
    });
  const editShape = (i: number, fn: (sh: ShapeSpec) => void) => edit((s) => fn(s.shapes[i]));

  const load = (next: SplatScene) => {
    setScene(next);
    setIntensity(INTENSITY.neutral);
    setOpenShape("");
  };
  const generate = (value: number) => {
    setSeed(value);
    load(compose(value, allForms ? forms : ["cube", "donut"]));
  };

  // What gets exported is what you see: intensity is baked in.
  const json = () => JSON.stringify(withIntensity(scene, intensity), (_, v) => (typeof v === "number" ? round(v) : v), 2);
  const fileName = () => scene.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "scene";
  const download = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(json());
      say("Scene copied as JSON.");
    } catch {
      download(new Blob([json()], { type: "application/json" }), `${fileName()}.json`);
    }
  };
  const importJson = (text: string) => {
    try {
      load(sanitise(JSON.parse(text)));
      setImportText("");
      say("Scene imported.");
    } catch {
      say("That isn’t a scene file (the JSON could not be read).");
    }
  };
  const snapshot = () => {
    const canvas = stage.current?.querySelector("canvas");
    if (!canvas) return;
    canvas.toBlob((b) => b && download(b, `${fileName()}.png`), "image/png");
  };

  const ratio = frames[frame].aspect;

  return (
    <div className="grid h-screen grid-cols-[minmax(0,1fr)_380px] max-[860px]:h-auto max-[860px]:grid-cols-1 max-[860px]:grid-rows-[60vh_auto]">
      <main className="grid min-w-0 grid-rows-[minmax(0,1fr)_auto]">
        <div className="grid min-h-0 place-items-center overflow-hidden p-4">
          <div
            ref={stage}
            className="bg-background ring-border relative h-full max-w-full overflow-hidden ring-1 [container-type:size]"
            style={ratio ? { aspectRatio: String(ratio) } : { width: "100%" }}
          >
            <SplatBackdrop scene={preview} halo={halo} preserve />
            {safe && <div aria-hidden className="border-foreground/30 pointer-events-none absolute inset-y-0 right-[21%] left-[21%] border-x border-dashed" />}
            {text && <PageText phone={frame === "phone"} />}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t px-4 py-2.5">
          <ToggleGroup type="single" size="sm" value={frame} onValueChange={(v) => v && setFrame(v as FrameName)}>
            {(Object.keys(frames) as FrameName[]).map((f) => (
              <ToggleGroupItem key={f} value={f}>
                {frames[f].name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Label className="text-muted-foreground font-normal">
            <Switch checked={text} onCheckedChange={setText} /> Page text
          </Label>
          <Label className="text-muted-foreground font-normal">
            <Switch checked={safe} onCheckedChange={setSafe} /> Text column
          </Label>
          <Label className="text-muted-foreground font-normal">
            <Switch checked={!draft} onCheckedChange={(v) => setDraft(!v)} /> Full quality
          </Label>
          <span className="text-muted-foreground text-sm" aria-live="polite">
            {note}
          </span>
        </div>
      </main>

      <aside className="bg-card overflow-y-auto border-l max-[860px]:border-t max-[860px]:border-l-0">
        <header className="bg-card sticky top-0 z-10 flex items-center gap-2 border-b px-4 py-3">
          <span className="text-sm font-semibold whitespace-nowrap">Scene builder</span>
          <Input className="h-8" value={scene.name} onChange={(e) => edit((s) => (s.name = e.target.value))} aria-label="Scene name" />
          <Button variant="outline" size="icon-sm" title="Back to the KUIX header (the default)" aria-label="Back to the KUIX header" onClick={() => load(clone(defaultScene))}>
            <RotateCcwIcon />
          </Button>
        </header>

        <Accordion type="multiple" defaultValue={["random"]} className="px-4">
          <AccordionItem value="random">
            <AccordionTrigger>Random seed</AccordionTrigger>
            <AccordionContent className="grid gap-3">
              <div className="flex gap-2">
                <Input type="number" min={1} value={seed} onChange={(e) => setSeed(Number(e.target.value))} aria-label="Seed" className="h-9 w-28" />
                <Button variant="outline" onClick={() => generate(1 + Math.floor(Math.random() * 99999))}>
                  <DicesIcon /> Randomize
                </Button>
                <Button onClick={() => generate(seed)}>Generate</Button>
              </div>
              <Label className="text-muted-foreground font-normal">
                <Switch checked={allForms} onCheckedChange={setAllForms} /> All primitives (off: cubes and donuts only)
              </Label>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Each seed gets a foreground, middle ground and background, room between shapes, warm and cool together, and only far-back shapes in the text
                column.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="look">
            <AccordionTrigger>Look</AccordionTrigger>
            <AccordionContent className="grid gap-5">
              <div className="bg-background grid gap-2 rounded-lg border p-3">
                <Field label="Effect intensity" value={intensity} min={INTENSITY.min} max={INTENSITY.max} onChange={setIntensity} />
                <p className="text-muted-foreground text-xs">Drift, scatter, dither, organic, depth blur and haze together. 1 keeps the values below.</p>
              </div>
              <Group title="Texture">
                <Field label="Grain size" value={scene.style.grain} min={0.004} max={0.03} step={0.001} onChange={(v) => edit((s) => (s.style.grain = v))} />
                <Field label="Dither" value={scene.style.dither} min={0} max={1} onChange={(v) => edit((s) => (s.style.dither = v))} />
                <Field label="Organic" value={scene.style.organic} min={0} max={1} onChange={(v) => edit((s) => (s.style.organic = v))} />
              </Group>
              <Separator />
              <Group title="Body">
                <Field label="Body size" value={scene.style.body} min={0.1} max={0.5} onChange={(v) => edit((s) => (s.style.body = v))} />
                <Field label="Body share" value={scene.style.bodyShare} min={0.02} max={0.25} onChange={(v) => edit((s) => (s.style.bodyShare = v))} />
              </Group>
              <Separator />
              <Group title="Depth">
                <Field label="Depth blur" value={scene.style.blur} min={0} max={1.2} onChange={(v) => edit((s) => (s.style.blur = v))} />
                <Field label="Haze" value={scene.style.haze} min={0} max={0.3} onChange={(v) => edit((s) => (s.style.haze = v))} />
              </Group>
              <Separator />
              <Group title="Motion">
                <Field label="Drift" value={scene.drift} min={0} max={0.3} onChange={(v) => edit((s) => (s.drift = v))} />
                <Field label="Wind across" value={scene.wind[0]} min={-1} max={1} onChange={(v) => edit((s) => (s.wind[0] = v))} />
                <Field label="Wind up" value={scene.wind[1]} min={-1} max={1} onChange={(v) => edit((s) => (s.wind[1] = v))} />
              </Group>
              <Separator />
              <Group title="Colour">
                <div className="flex items-center justify-between">
                  <Label className="text-muted-foreground text-xs font-normal">Paper</Label>
                  <input
                    type="color"
                    value={scene.paper}
                    onChange={(e) => edit((s) => (s.paper = e.target.value))}
                    className="h-7 w-11 cursor-pointer rounded border bg-transparent p-0"
                    aria-label="Paper colour"
                  />
                </div>
                <Field label="Accent splats" value={scene.accent} min={0} max={0.06} step={0.001} onChange={(v) => edit((s) => (s.accent = v))} />
              </Group>
              <Separator />
              <Group title="Density">
                <Field label="Splats (thousands)" value={scene.count / 1000} min={40} max={260} step={5} onChange={(v) => edit((s) => (s.count = v * 1000))} />
              </Group>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="shapes">
            <AccordionTrigger>
              Shapes <span className="text-muted-foreground ml-auto font-normal">{scene.shapes.length}/{MAX_SHAPES}</span>
            </AccordionTrigger>
            <AccordionContent className="grid gap-2">
              <Accordion type="single" collapsible value={openShape} onValueChange={setOpenShape} className="grid gap-2">
                {scene.shapes.map((sh, i) => (
                  <AccordionItem key={i} value={String(i)} className="bg-background rounded-lg border last:border-b">
                    <div className="flex items-center gap-1 pr-1">
                      <AccordionTrigger className="gap-3 px-3 py-2.5 hover:no-underline">
                        <span className="flex min-w-0 items-center gap-3">
                          <i className="size-5 shrink-0 rounded-full" style={swatch(sh.palette)} />
                          <span className="truncate font-medium">{formNames[sh.form]}</span>
                          <span className="text-muted-foreground truncate font-normal">
                            {paletteNamesShown[sh.palette]} · {layerOf(sh.at[2])}
                          </span>
                        </span>
                      </AccordionTrigger>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Duplicate ${formNames[sh.form]}`}
                        title="Duplicate"
                        disabled={scene.shapes.length >= MAX_SHAPES}
                        onClick={() => {
                          edit((s) => s.shapes.splice(i + 1, 0, { ...clone(sh), at: [sh.at[0] - 0.15, sh.at[1] - 0.15, sh.at[2]] }));
                          setOpenShape(String(i + 1));
                        }}
                      >
                        <CopyIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${formNames[sh.form]}`}
                        title="Remove"
                        onClick={() => {
                          edit((s) => s.shapes.splice(i, 1));
                          setOpenShape("");
                        }}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                    <AccordionContent className="grid gap-4 px-3">
                      <div className="flex items-center gap-3">
                        <Select value={sh.form} onValueChange={(v) => editShape(i, (x) => (x.form = v as Form))}>
                          <SelectTrigger size="sm" className="w-36" aria-label="Form">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {forms.map((f) => (
                              <SelectItem key={f} value={f}>
                                {formNames[f]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <div className="flex gap-1.5" role="radiogroup" aria-label="Colour">
                          {paletteNames.map((p) => (
                            <button
                              key={p}
                              type="button"
                              role="radio"
                              aria-checked={sh.palette === p}
                              aria-label={paletteNamesShown[p]}
                              title={paletteNamesShown[p]}
                              onClick={() => editShape(i, (x) => (x.palette = p))}
                              className="ring-offset-background aria-checked:ring-primary size-7 rounded-full ring-1 ring-black/10 ring-offset-2 aria-checked:ring-2"
                              style={swatch(p)}
                            />
                          ))}
                        </div>
                      </div>
                      <Field label="Across" value={sh.at[0]} min={-1.3} max={1.3} onChange={(v) => editShape(i, (x) => (x.at[0] = v))} />
                      <Field label="Up" value={sh.at[1]} min={-1.3} max={1.3} onChange={(v) => editShape(i, (x) => (x.at[1] = v))} />
                      <Field label="Depth" value={sh.at[2]} min={-4} max={1} onChange={(v) => editShape(i, (x) => (x.at[2] = v))} />
                      <Field label="Size" value={sh.size} min={0.1} max={1.6} onChange={(v) => editShape(i, (x) => (x.size = v))} />
                      <Field label="Tilt X" value={sh.rotate[0]} min={-180} max={180} step={1} onChange={(v) => editShape(i, (x) => (x.rotate[0] = v))} />
                      <Field label="Turn Y" value={sh.rotate[1]} min={-180} max={180} step={1} onChange={(v) => editShape(i, (x) => (x.rotate[1] = v))} />
                      <Field label="Roll Z" value={sh.rotate[2]} min={-180} max={180} step={1} onChange={(v) => editShape(i, (x) => (x.rotate[2] = v))} />
                      <Field label="Scatter" value={sh.scatter ?? 0.5} min={0} max={1} onChange={(v) => editShape(i, (x) => (x.scatter = v))} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <Button
                variant="outline"
                className="justify-start"
                disabled={scene.shapes.length >= MAX_SHAPES}
                onClick={() => {
                  edit((s) => s.shapes.push({ form: "torus", palette: "blue", at: [0.85, -0.2, -1.2], size: 0.5, rotate: [60, 0, 20], scatter: 0.5 }));
                  setOpenShape(String(scene.shapes.length));
                }}
              >
                <PlusIcon /> Add shape
              </Button>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="halo">
            <AccordionTrigger>Halo</AccordionTrigger>
            <AccordionContent className="grid gap-3">
              <ToggleGroup type="single" value={halo} onValueChange={(v) => v && setHalo(v as Halo)}>
                {(Object.keys(halos) as Halo[]).map((h) => (
                  <ToggleGroupItem key={h} value={h}>
                    {halos[h].name}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p className="text-muted-foreground text-xs leading-relaxed">{halos[halo].description}</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="export">
            <AccordionTrigger>Export</AccordionTrigger>
            <AccordionContent className="grid gap-3">
              <div className="flex flex-wrap gap-2">
                <Button onClick={copyJson}>
                  <CopyIcon /> Copy JSON
                </Button>
                <Button variant="outline" onClick={() => download(new Blob([json()], { type: "application/json" }), `${fileName()}.json`)}>
                  <DownloadIcon /> .json
                </Button>
                <Button variant="outline" onClick={snapshot}>
                  <ImageDownIcon /> .png
                </Button>
              </div>
              <Textarea
                className="font-mono text-xs"
                placeholder="Paste a scene’s JSON here to load it"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={3}
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" disabled={!importText.trim()} onClick={() => importJson(importText)}>
                  Load pasted scene
                </Button>
                <Button variant="outline" asChild>
                  <label className="cursor-pointer">
                    <UploadIcon /> Open file…
                    <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => e.target.files?.[0]?.text().then(importJson)} />
                  </label>
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </aside>
    </div>
  );
}

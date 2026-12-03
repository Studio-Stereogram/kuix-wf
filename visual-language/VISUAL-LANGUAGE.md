# KUIX visual language

The visual language of the KUIX feed (kuix-feed.vercel.app), written down so it can carry other pages and layouts. It has four parts:

- **Paper:** a warm off-white ground with a still grain.
- **Ink:** olive-black text in one typeface, Allo.
- **Hairlines and pills:** the only furniture.
- **Soft 3D forms made of Gaussian splats:** the one loud thing on a page.

Everything here is implemented in this folder. The tokens are in `styles/tokens.css`, the components in `styles/components.css` and `components/`, and the 3D engine in `lib/splats` and `components/splats`. Run it and open `/specimen/` to see every value live.

What each part comes from:

| | Meaning |
| --- | --- |
| **Canonical** | Taken unchanged from the live feed. Keep it. |
| **Proposed** | Marked as such. These extend the feed's proportions to things it never needed: page navigation, sections, grids. Change them freely as the new layouts settle. |
| **Not carried over** | Things that belong to the feed as a format, not to the language: runs of posts by one person, the side rail with its sticky author, likes and replies, chat threads, the post blocks (project board, build log, itinerary). Their visual parts (rows, panels, toggles, notes, accordions, timelines) are carried over here as generic components. |

---

## 1. Principles

1. **Paper first.** The page is paper, not a screen: one warm ground, a still grain over everything, no shadows, no gradients in the UI. Depth comes only from the 3D forms.
2. **One typeface, two tones.** Allo for everything. A headline sets its lead in full ink and lets the rest fall back to muted. Hierarchy comes from tone and weight before size.
3. **Hairlines, not boxes.** Structure is drawn with 1px lines at 14% ink. Panels are paper a shade lighter, with a hairline and a 12px radius. Buttons are pills.
4. **One loud thing.** The splat forms are the only colour-saturated, textured, moving element. Everything else stays quiet so they can be loud: one backdrop per page, kept off the text.
5. **Motion that arrives, not decorates.** Text rises line by line out of its own box; surfaces wipe open; hairlines draw. One curve (expo out). Things move when they arrive on screen, never in a loop, except the mark and the shapes' slow idle.
6. **Plain words.** Short, concrete, first person plural, a lead sentence that says the thing (see §12).

---

## 2. Colour

### Paper and ink (canonical)

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F2F1EC` | The page. Also the 3D scene's background: far splats fade into it, so the two must stay identical. |
| `--panel` | `#F8F8F4` | Raised surfaces: panels, cards. |
| `--ink` | `#23261A` | Olive black. Text, primary buttons, active and selected states, icons. |
| `--soft` | `#55584A` | Body copy that is not the lead. |
| `--muted` | `#85887A` | Meta, captions, eyebrows, and the non-lead part of headlines. |
| `--line` | ink at 14% | Every hairline and outline. |
| `--hover` | ink at 4% | Row and list hover. |

There is no pure black and no pure white anywhere. On the dark side, ink (`#23261A`) is the darkest value; in a button its text is paper.

### Tints (canonical)

`--sage #CDD6AE`, `--apricot #F1CBA6`, `--lilac #DAD0F3`, `--mist #D0D9E1`, `--sand #E7DFCB`.

Use them as flat fills: chips, a note, tiles, placeholder pictures, the disc behind a portrait. Ink text sits on them, and they never colour text. When several sit side by side, cycle them in the order mist, sand, sage, apricot, lilac.

### Accents (canonical)

- Person tints, for small marks only (a post tag's K, for example): Barnabás `#9FB06A`, Péter `#E39A56`, Lejla `#A58EE6`.
- Signal: `--live #5D9A4D`, only for "live" and "active" status squares.

### 3D palettes (canonical; the source of truth is `lib/splats/palettes.ts`)

Ramps run light to dark. They were taken from the gradient stops of the original kuix.hu header shapes.

| Palette | Ramp | Temperature |
| --- | --- | --- |
| orange | `#FFF5B9 #FEE85C #FEC561 #DC9934 #E6542B` | warm |
| green | `#E4FFDA #BFD770 #A9D37D #9DBD5A #028C7E` | cool |
| blue | `#18BBAB #07A796 #1F9B97 #0B6463 #1F3649` | cool |
| ruby | `#FF9058 #FB592B #D6543C #A44344 #673160` | warm |

These belong to the shapes. Don't use them for UI. They're exposed as `--orange-1` … `--ruby-5` only for things that have to sit next to a shape: a matching highlight, a chart in the same scene.

---

## 3. Type

**Allo Variable Sharp** (`app/fonts/AlloVariableSharp.woff2`) is Allo with its rounded corners sharpened.

- **Licence:** SIL Open Font License, see `app/fonts/Allo-OFL.txt`.
- **How it's made:** `scripts/sharpen-allo.py` sharpens Allo Variable Friendly at strength 0.85. The script edits every master, so the font stays variable.
- **Axes:** `wght` 100–900 and `opsz` 9–32. The browser picks the optical size from the font size by itself; leave `font-optical-sizing` at auto.
- **Loading:** through `next/font/local` in `app/layout.tsx`, as the CSS variable `--font-allo`.
- **Fallback:** Avenir Next, Helvetica Neue, system-ui.

### Scale (canonical)

| Role | Size / line | Weight | Tracking | Colour |
| --- | --- | --- | --- | --- |
| Display (headlines) | `clamp(32px, 5.4vw, 56px)` / 1.04 | 520 | −0.028em | muted, lead in ink |
| Number | 40 / 40 | 520 | −0.025em | ink, tabular |
| Title (item headings) | 22 / 28 | 560 | −0.01em | ink |
| Body | 17 / 26 | 400 | 0 | soft, lead in ink at 600 |
| Small (secondary body, rows, names) | 15 / 22 | 400 (names 600) | 0 | soft / ink |
| Meta (captions, tags, chips, small print) | 13 / 18 | 400 | 0 | muted |
| Eyebrow | 13 / 18 | 400 | +0.04em | muted |
| Wordmark "KUIX" in the bar | 13 | 600 | +0.14em | ink |

- **Proposed:** a section headline at `clamp(28px, 3.6vw, 40px)` / 1.08, the display style one size down.
- **Measure:** body at most 62ch; the reading column is 592px (about 66 characters).
- **Line breaking:** headlines use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

### The lead convention (canonical)

In copy, `[brackets]` mark the lead of a paragraph or headline. `T` renders it as `<b class="lead">`: full ink, weight 600, or the headline's own weight inside a display. The rest stays soft or muted. One lead per paragraph, at its start.

> `[We are a design and development studio] creating digital platforms and systems.`

---

## 4. Texture

**Paper grain (canonical).** A fixed, still layer of fractal noise (`--grain`, an inline SVG `feTurbulence`), multiplied at 55% over the whole page (`body::before`). It is repeated over the 3D backdrop (`.backdrop::after`) so the splats sit in the same paper. It never moves.

The grain is what makes flat paper read as material, so don't remove it on a single page.

---

## 5. Space and layout

**Spacing scale (canonical).** 4, 8, 12, 16, 24, 32, 48, 64, plus 96 for the opening and the close. These are `--s1` … `--s9`. Exceptions are rare and noted in the CSS where they occur.

**Canonical proportions** (the feed's):

| Element | Value |
| --- | --- |
| Top bar | 56px high, sticky, paper background, hairline under it |
| Page gutter | 16px, or the safe-area inset |
| Opening column | centred, max 832px, at least the first screen tall, content centred vertically |
| Reading layout | 208px rail, 32px gap, 592px column. The 40px author picture matches the two lines beside it (15/22 + 13/18). |
| Phones (≤ 800px) | everything collapses to one column |

**Proposed for non-feed pages:**

| Element | Value |
| --- | --- |
| Content | at most 1200px plus gutters (`.wrap`) |
| Sections | 96px vertical padding (64px on phones), with a hairline that draws across the top (`.section` with `.rule`) |
| Section head | eyebrow and headline on the left (7 parts), a short text on the right (5 parts) |
| Grids | 2, 3 or 4 columns with an 8px gap: panels touch closely, like the feed's tiles and metrics |
| Splits | 5/7 with a sticky left column (`.split-wide`), or the feed's rail/column (`.split`) for long reads |

---

## 6. Shape and surfaces (canonical)

- **Radii:** 8px for inputs and notes, 12px for panels, cards and photos, 16px for bubbles and stacked pills on phones. Buttons, chips and tabs are full pills (999px).
- **Panels:** `--panel` fill, 1px `--line` border, 12px radius. No shadows, ever.
- **Separators:** hairlines between rows, lists and sections. A row is 40px high at minimum and hovers to `--hover`.
- **Focus:** a 2px ink outline, offset 2px, radius 4px.
- **Small graphic marks:** squares, not dots. Status, live indicators, bullets, timeline nodes and the dot rows in numbers are all small squares, echoing the mark's grid. Faces are the only circles.

---

## 7. Components

All of these are in `styles/components.css` and shown on `/specimen/`.

| Component | Class / component | Notes |
| --- | --- | --- |
| Button | `.btn`, `.btn-line`, `.btn-s` | 40px pill (32px for `.btn-s`). The ink button empties to an outline on hover. All buttons press to 0.96. |
| Round button | `.round` + `.arrow`/`.arrow-l` | 40px circle with a chevron drawn from two 1.5px borders. |
| Plus | `.plus` | Turns 135° to a cross when its parent is `[data-open]`. |
| Toggle with count | `.toggle` + `.roll` | The feed's like: a square that fills, and a number that rolls up. |
| Chip | `.chip`, `.chip-fill` | 13px text in a hairline pill, or a flat tint. |
| Tabs | `.tabs` + `.tab[aria-pressed]` | 32px pills; the selected one is filled ink; counts in muted. |
| Tag | `.tag` + `.tag-mark` | Meta text led by the flat mark at 10px in the person's tint. |
| Status | `.status[data-status]`, `.live` | 8px square: outlined when done, filled and pulsing in `--live` when active. |
| Panel / card | `.panel`, `.card` | Card: 16px padding, icon, title, text, chips pushed to the foot. |
| Note | `.note` | Sage fill, 8px radius, with a 24px picture in front. Wipes open left to right. |
| Fold / accordion | `.fold`, `.acc` | Height animates through a grid row (0fr → 1fr), no measuring. |
| Rows | `.rows`, `.rows-row`, `.rows-head` | 40px rows on hairlines, inside a panel; the head carries a `.live` square. |
| Numbers | `.metric`, `.big`, `Counter`, `.dotrow` | The number rises and counts up; dot rows are 4px squares grown one by one. |
| Timeline | `.tl`, `.tl-step`, `.tl-dot` | The line fills with the scroll and square dots switch on as it reaches them. |
| Fields | `.field`, `.box` | 40px, 8px radius, hairline that darkens on hover and turns ink on focus. |
| Frosted pill | `.pill` | Paper at 72% with an 8px blur, over the backdrop: one line and two small buttons. The "Tired of scrolling?" prompt lives here. |
| Bar | `Shell` (`.bar`) | Mark and wordmark on the left. The proposed page links and one CTA are on the right. |
| Footer | `Shell` (`.foot`) | Flat mark, line, email (select-all), links. Meta size. |

---

## 8. Motion (canonical)

**One curve:** `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) for everything. Scrolling is the browser's own: no smooth-scroll library, no scroll hijacking.

| Primitive | How | Duration |
| --- | --- | --- |
| **Text** (`T`) | Split into the lines it actually breaks into at the current width. Each line is clipped by its own box and slides up into it from 112% down, then the next. The text is re-split on resize and when the font arrives. | 1.1s, +70ms per line |
| **Wipe** (`Rv kind="wipe"`) | Panels and pictures are uncovered top to bottom, with a clip-path that keeps the radius. | 1.2s |
| **Wipe across** (`"wipe-x"`) | Left to right (notes, strips). | 1.4s |
| **Hairline** (`"rule"`) | Scales from the left. | 1.4s |
| **Pop** (`"pop"`) | Small groups (button rows, tags): uncovered while rising 8px. | 0.9s |
| **Picture** (`Picture`) | Grows from scale 0. With `halftone`, a screen of square ink cells grows first, then gives way to the photo. | 1s / 1.4s |
| **Hover** | Colour and border changes. | 0.3–0.4s |
| **Press** | Scale 0.96. | 0.5s |

The rules:

- **Text never fades.** Opacity is not a transition in this language; things are uncovered.
- **Things arrive when they themselves come on screen**, never because a parent did, so nothing plays out of sight. Stagger siblings by 0.05–0.1s with `delay`.
- **Nothing changes height unless the reader opens something.** Space is reserved for content that arrives later.
- **The build-up** (`Shell`):
  1. The mark morphs alone on the paper while the type loads, for at least 1.4s.
  2. The bar drops in and its mark folds up layer by layer (back arm, spine, front arm).
  3. The opening's lines rise, and the 3D backdrop fades in over 1.6s.
- **Reduced motion:** every transition and animation is off, everything is shown in place, the backdrop is drawn once and holds still, and the mark doesn't morph.

---

## 9. The mark (canonical)

`components/brand/Mark.tsx`, with its frames in `mark-frames.json`, taken from the kuix-branding project's own geometry.

- **The shape:** a grid-based K. Its rest position reads as K + X. Its stretched position is a long-bridged K. Every edge is at 45° or 90°.
- **Finishes:** `fold` is the default: falling arm at the back, spine over it, rising arm in front, each a gradient between the ground and the ink. `flat` is one solid shape in `currentColor`, for small sizes (10–16px) and on tints.
- **Morph:** hold, stretch, hold, return, on one clock shared by every mark on the page. 8s in the opening, 2.4s on the loader, 9s with phase offsets on placeholder tiles.
- **Sizes in use:**

  | Size | Where |
  | --- | --- |
  | 72px | the opening (morphing) |
  | 48px | the loader |
  | 24px | the bar (fold) |
  | 16px | the footer (flat) |
  | 10px | tags (flat) |
  | 96px | placeholder tiles |

- **On tints:** pass `bg` set to the tile's colour, so the fold gradients mix into it.
- **Files:** `public/brand/kuix-logo-black.svg` and `kuix-logo-white.svg` are the static logo files.

---

## 10. Icons (canonical)

`components/brand/icons.tsx`: small technical diagrams, not pictograms.

- **Grid:** drawn on a 96 × 68 grid and shown 64–96px wide.
- **Strokes:** 1px lines in ink. Secondary lines are dotted (`1 3`) and at 50% opacity.
- **Nodes:** small filled or open squares.
- **Ground:** a ground line along the foot.

To draw a new icon, keep to the same parts: one main figure, one dotted context figure, one or two square nodes, the ground line. Avoid filled shapes larger than a node, rounded friendly pictograms, and icon fonts.

---

## 11. Pictures (canonical)

- **People:** always in circles (`Picture`), on a tint disc.
  - 40px beside a name.
  - 52px in a group of leads.
  - 64px at the close.
  - 24px in a thread or a note.
- **Groups:** overlap by 10px, each face ringed in a 3px paper line (`.faces`).
- **Halftone arrival:** square ink cells sized by the photo's darkness grow on the mark's grid, then the photo comes through.
- **Roles without photos:** initials in a tint disc (12px, 600, +0.04em).
- **The network:** dashed circles.
- **Other photos:** squares or 16:9 with a 12px radius, captioned in meta at 500 weight. Until a photo exists the tile is a flat tint carrying a morphing mark, never a grey box.

---

## 12. Voice

The language includes how it talks. These rules are taken from the feed's copy:

- **Person:** first person plural for the studio ("we"), first person singular when one of the leads speaks.
- **The lead says the thing.** Start each paragraph with one plain claim, the `[lead]`, then one or two sentences of evidence.
- **Plain and concrete:** "A demo every Friday on a real URL", not "agile delivery". Numbers over adjectives.
- **Short:** headlines up to about 12 words, paragraphs up to three sentences.
- **Words:** call KUIX "the studio", never "the agency". Eight people in the studio, three of whom lead it, and specialists brought in per project.
- **Wit:** dry, sparingly, usually in a reply or an aside. Never in a headline.
- **Style:** British spelling ("colour", "favourite"), curly quotes, and the en dash for ranges.

---

## 13. The 3D splat forms

The signature of the language. Soft, grainy 3D forms (cube, donut and five more) are drawn as hundreds of thousands of small splats on WebGL. They sit behind the content like a "shader gradient", but as material: patches of colour, a fine sprayed grain, loose particles drifting off downwind. They grew out of the flat SVG cube and donut in the kuix.hu header. `docs/images/` shows that evolution.

### Anatomy

Each shape is drawn with three kinds of splat, back to front:

| Kind | What it does |
| --- | --- |
| **Body** | Large, soft Gaussian discs lying flat on the surface. Seen at an angle they squash into ellipses. Together they blur into the shape's mass of colour. |
| **Grain** | Small marks over the body that carry the texture. |
| **Loose** | Marks that broke away, stretched along the scene's wind. |

The rendering on top of the three kinds:

- **Variation:** every splat has its own size and a slight oval stretch at its own angle.
- **Colour:** each splat takes a point along its palette ramp, from where it sits on the shape and how its face turns to the light.
- **Depth:** away from the focus plane (z = 0), splats grow by a blur disc and spread thinner. Far splats sink into the paper colour (haze).
- **Dither:** each pixel is drawn or skipped by chance, in proportion to its opacity. That is the sprayed, print-like grain, and why there are patches and no hard edges.

### Forms

`cube`, `donut` (a flat-faced ring, the original), `torus`, `pyramid`, `cylinder`, `capsule`, `octahedron`. All are signed-distance shapes with the same soft rounded edges (`lib/splats/sdf.ts`).

- **Chunky forms** (cube, donut, torus, pyramid, cylinder) read best large, as heroes.
- **Slim forms** (capsule, octahedron) work best in smaller roles.
- **Logo:** the K is deliberately not a splat form.

### A scene is data

`lib/splats/spec.ts`. The same spec always builds the same picture, so a scene can be a preset, a seed or a JSON file.

```ts
{
  name, seed,
  paper: "#F2F1EC",         // must equal --paper
  count: 170000,            // splat budget on a wide screen (phones get 40%)
  wind: [x, y, z],          // which way loose splats drift
  drift: 0.07,              // share of splats that come loose
  accent: 0.012,            // share coloured from another shape's palette
  style: { grain, body, bodyShare, loose, dither, blur, haze, organic },
  shapes: [{
    form: "donut", palette: "green",
    at: [x, y, z],          // x, y in frame units (−1..1 edge to edge); z in world units, 0 = in focus, negative = further away and softer
    size: 0.92,             // 1 spans half the frame's shorter side
    rotate: [x, y, z],      // degrees
    scatter: 0.6,           // 0 tight to the surface, 1 loose
  }],                       // up to 8 shapes
}
```

**The default scene, everywhere:** `kuixHeader` (`lib/splats/generate.ts`, also `scenes/kuix-header.json`). It is the kuix.hu profile header rebuilt in 3D:

- the big green donut, low right;
- a green cube cut off at the top right;
- an orange cube on the upper left;
- a small orange cube far back on the right edge;
- an orange donut far back, low left.

Its style is `grain 0.008, body 0.3, bodyShare 0.1, loose 0.04, dither 0.6, blur 0.5, haze 0.08, organic 0.6`, with `count 170000`, `wind [-1, 0.35, 0.2]`, `drift 0.07` and `accent 0.012`. Start every new scene from this style.

### Composition rules

These are the rules for any scene, and `compose(seed)` in `lib/splats/compose.ts` applies them:

- **Three depths, each clearly apart:**

  | Layer | Count | z | Size |
  | --- | --- | --- | --- |
  | Foreground | one large shape | −0.1 to 0.5 | 0.78–0.98 |
  | Middle ground | one or two shapes | −1.9 to −0.9 | 0.45–0.64 |
  | Far back | one or two small shapes | −3.8 to −2.6 | 0.24–0.4 |

- **Breathing room:** shapes don't crowd each other. Overlap is allowed only between shapes far apart in depth, where it reads as depth.
- **Warm and cool together, always:** orange or ruby with green or blue. The foreground and the first middle-ground shape contrast.
- **Keep the text clear:** foreground and middle-ground shapes stay on the sides, bleeding off the edges, one side each to start, so the frame balances. Only far-back shapes may drift into the central text column, and only above or below the headline, where depth already makes them small, hazy and soft.
- **Rotations by form:** rings tilt 50–74° so the hole shows. Pyramids and cylinders tilt only 10–34°. Cubes sit at 24–40° so three faces show.

### Motion

All of it runs in the vertex shader:

- **Idle:** each shape turns slowly about its vertical axis and tilts a little; smaller shapes turn faster. Its surface breathes, rising and settling splat by splat, and loose splats wander. The speed is deliberately slow: it was halved once already.
- **Scroll:** splats lag behind the page by different amounts, so while the page moves the shapes stretch and smear vertically, as if pulled. They settle when it stops.
- **Pointer, the halo** (`lib/splats/halos.ts`):
  - **Loupe (the house default).** A wide, soft scan under the pointer. Nothing moves bar a very slight magnification. Under it the scene is drawn in higher definition: body splats tighten, depth blur and haze clear, the grain turns finer and more opaque, and colour gains saturation and contrast. Outside it the scene is untouched.
  - **Push.** A wide, soft field that partly disperses the shapes: each splat drifts its own distance away, off the surface and a little at random. It's livelier; use it where play is the point.
  - **Tried and rejected:** a curtain over the first screen, a focus or drifting halo (it destroyed the scene), and an attract halo (it read as a vortex). Don't revive them without a new reason.

### Effect intensity

`withIntensity(scene, k)` (`lib/splats/intensity.ts`) scales texture and dispersion together: drift, every shape's scatter, dither, organic variation, depth blur and haze. `k = 0` is calm and solid, 1 leaves the scene as it is, and 2 is loose and grainy. Composition, sizes and colours are untouched. Use it to tune a whole scene in one move. The scene builder bakes it into the JSON it exports.

### Placing the backdrop on a page

- **One backdrop per page.** It is the one loud thing.
- **Opening (the default):** `<Backdrop />` as the first child of the page. It fills the first screen under the bar behind the centred opening, and fades into the paper over its last 22%.
- **Band:** `<Backdrop band height="100%" />` inside a `position: relative` section. It fades at both ends. Keep the text above or below the shapes, never on them.
- **Text over shapes:** only in the centred column, and only because the scene keeps that column clear. If you write your own scene, follow the composition rules above.
- **Layering:** the content above the backdrop needs `position: relative; z-index: 1`. `.hero`, `.wrap` and `.section` already have it.
- **Paper colour:** don't put the backdrop on anything but `--paper`. The haze fades to the scene's `paper`, so the two must match.

### Performance and accessibility

- **Splat counts:** about 282k splats on a desktop (the 170k budget, with grain at 1.8× density) and about 102k on phones (40% of the budget, grain at 1.6×).
- **Off the main thread:** building, placing and depth-sorting run in a Web Worker (`components/splats/splats.worker.ts`). The main thread only uploads buffers.
- **Pixel ratio:** capped at 1.5. If the first seconds run slower than 20ms a frame, it drops to 1 by itself.
- **Pausing:** the backdrop pauses entirely when off screen, and draws a single still frame under `prefers-reduced-motion`.
- **Accessibility:** the canvas is `aria-hidden` and pointer-transparent. It carries no content.
- **Measuring:** test on real phones. Software-GL numbers (headless browsers) say nothing about real devices.

### Making scenes: the scene builder

The lab lives at **kuix-scene-builder.vercel.app**. Its source is the `builder/` folder of the kuix-wf repository, and it uses this same engine.

- **What it does:** compose by hand or from a seed that follows the rules above, set the effect intensity, and preview under real page text in Fill, Desktop and Phone frames.
- **Export:** JSON in exactly the `SplatScene` shape. Save the JSON into `scenes/` and pass it in:

```tsx
import scene from "@/scenes/my-scene.json";
<Backdrop scene={scene as SplatScene} />
```

---

## 14. Don'ts

- **Colour:** no pure white or black; no shadows; no gradients in the UI.
- **Type:** no second typeface. Allo also covers numbers: use its tabular figures.
- **Splat palettes:** not for UI colour. Tints never for text.
- **Motion:** no fades on text, no bounces or springs, no looping UI animation except the mark, the live squares and the shapes' idle.
- **Backdrop:** no more than one per page, never behind a reading column, never on anything but paper.
- **Scenes:** never all one temperature, never shapes crowding the centre in the foreground.
- **The mark:** don't make it a 3D splat form, don't rotate it, don't recolour it outside ink, paper and the person tints.
- **Rounded corners:** don't put them on small graphic marks (squares stay square). Faces are the only circles.

---

## 15. Files

| Path | What |
| --- | --- |
| `styles/tokens.css` | Every design value (colour, type, space, shape, layout, motion, grain). |
| `styles/base.css` | Reset, paper and grain, type classes, motion primitives, reduced motion. |
| `styles/components.css` | Components, page chrome, backdrop placement, proposed sections and grids. |
| `app/layout.tsx` | Allo loading and the global styles. |
| `app/fonts/` | AlloVariableSharp (used), AlloVariableFriendly (source), OFL licence. |
| `components/motion/reveal.tsx` | `T`, `Rv`, `Counter`, `Typing`, `useSeen`, `useOnScreen`, `Reveal`. |
| `components/shell/Shell.tsx` | Build-up, bar, footer. |
| `components/brand/Mark.tsx`, `mark-frames.json` | The mark. |
| `components/brand/icons.tsx` | Diagram icons. |
| `components/media/Picture.tsx` | Round pictures with the halftone arrival. |
| `components/splats/SplatBackdrop.tsx` | The renderer (React Three Fiber and GLSL). |
| `components/splats/splats.worker.ts` | Build, place and sort, off the main thread. |
| `components/splats/Backdrop.tsx` | Placement wrapper (fade, grain, band). |
| `lib/splats/` | Engine: spec, SDF forms, palettes, build, compose rules, presets, halos, intensity, spin. |
| `scenes/kuix-header.json` | The default scene as builder JSON. |
| `scripts/sharpen-allo.py` | Re-creates the sharp font from Allo Friendly. |
| `components/examples/` | Example landing page (`/`) and specimen (`/specimen/`). |
| `docs/images/` | Evolution of the forms, halos, primitives, reference screenshots. |

# KUIX visual language: starter kit

The KUIX feed's visual language, taken out of the feed so new pages and layouts can be built with it. It covers:

- the paper background with its grain;
- the Allo type, made sharper;
- hairlines and pills;
- the motion;
- the mark and the icons;
- the 3D Gaussian-splat forms.

It is a working Next.js app, so it can be the first commit of a new repository.

![The example landing page](docs/images/kit-landing.jpg)

- **[VISUAL-LANGUAGE.md](VISUAL-LANGUAGE.md)** is the spec: every rule, value and the reasoning behind it. Read it first.
- **`/specimen/`** shows every token and component live. **`/`** is an example landing page in a non-feed layout.

## Start a new repository from it

```bash
cp -R visual-language ../kuix-site && cd ../kuix-site
git init && git add . && git commit -m "KUIX visual language"
npm install
npm run dev        # http://localhost:3000, and /specimen/
```

Node 20 or newer. `npm run build` writes a static site to `out/`. On Vercel, import the repository and deploy; it needs no settings.

## What to build on

| You want | Use |
| --- | --- |
| A new page | Wrap it in `Shell` (build-up, bar, footer). Put content in `.wrap` and `.section`. Set text with `T`, surfaces with `Rv`. |
| Text that arrives | `<T as="h2" text="[Lead in ink,] the rest muted." className="display" />` |
| A panel, list, chips, tabs, timeline… | The classes in `styles/components.css`. `/specimen/` shows each one. |
| The 3D backdrop | `<Backdrop />` (the KUIX header scene, Loupe halo) as the first child of the page or a section. One per page. |
| A different scene | `compose(seed)` from `lib/splats/compose`, a preset from `lib/splats/presets`, or JSON from the scene builder (kuix-scene-builder.vercel.app) saved in `scenes/`. |
| A design value | `styles/tokens.css`. Everything reads from there. |

## What came over and what didn't

- **Came over unchanged:**
  - the tokens;
  - Allo Sharp;
  - the motion primitives (`T`, `Rv`, `Counter`) and the build-up;
  - the mark;
  - the diagram icons;
  - the halftone pictures;
  - the whole splat engine, with the Loupe and Push halos, the composition rules, effect intensity and the seven forms;
  - the component styles.
- **Generalised:**
  - `FeedContext` is now `Reveal`; everything works without it.
  - `Avatar` is now `Picture`, which takes any photo.
  - The feed's itinerary, board and build-log styles are now generic accordion and row components.
- **Proposed (new):** navigation links in the bar, `.wrap`, `.section`, section heads, grids and splits. The feed never needed them; adjust them freely.
- **Left behind:** the feed as a format. That means runs of posts by one person, the sticky author rail, likes and replies, chat threads and the post content. They'll be rewritten as the new spine. The `.toggle` and `.note` styles keep their look if you want it.

## Dependencies

Next.js 15, React 19, three 0.180 and React Three Fiber 9. There's no CSS framework: the styles are plain CSS on custom properties. If the new site adopts Tailwind, map its theme to `styles/tokens.css` rather than introducing new values.

## Licences

Allo is used under the SIL Open Font License 1.1 (`app/fonts/Allo-OFL.txt`). The sharpened version is renamed "Allo Variable Sharp" and stays under the same licence. The photos in `public/people/` are the studio leads' own, for the examples only.

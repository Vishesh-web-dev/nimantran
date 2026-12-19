# Writing a template (theme)

A template is a folder in `src/themes/<id>/` whose `index.tsx` default-exports a
`ThemeModule` (see `src/experience/context.tsx`). The page flow is fixed:

```
<Intro/>   full-screen cover, tap to open (unlocks audio), then unmounts
<Hero/>    first screen of the page, animates in when `opened` turns true
for each visible section in content.sections.order:
  <Divider index={i}/>
  <Section tone={i % 2 ? 'b' : 'a'} index={i}/>   theme override or the default from src/sections
```

## The contract

| Field | What it does |
| --- | --- |
| `className` | Root class (`theme-<id>`). Put all CSS variables and section skins under it. |
| `Intro` | `{ onBegin, onReveal, onDone }`. Put class `intro-tap` on the tap target. Call `onBegin()` synchronously inside the click handler (starts music), play your SFX (`engine/audio`: `bell`, `chimes`, `whoosh`, `crack`), call `onReveal()` when the hero should start animating and `onDone()` at the very end. Under reduced motion just fade out. |
| `Hero` | Reads `useExperience()`. Hide entrance targets while `opened` is false, animate when it flips (`useGSAP` with `dependencies: [opened], revertOnUpdate: true`). Must handle: no photo (fallback art), `hero.video` (muted loop), `kind: 'general'` (show `content.title`), guest or not. |
| `sections` | Optional replacements for default sections (`SectionProps = { tone, index }`). Keep the `id="sec-<key>"` on the root `<section>` (the editor scrolls to it). In `mode === 'preview'` or reduced motion avoid pinning/scroll-jacking: fall back to the default section. |
| `Divider` | Ornament placed before every section (index 0 sits under the hero). |
| `Frame` | `{ shape: 'arch' \| 'rect' \| 'circle', reveal }` wrapper for photos (couple, story). |
| `Flourish` | Small SVG above section titles; add `data-draw` so it draws itself. |
| `particles` | `marigold`, `rose`, `jasmine`, `gold`, `stars`, `embers` or `none`, with `particleIntensity`. |
| `themeColor` | Browser chrome colour on phones. |

## Styling

`src/styles/base.css` styles every default section with variables: `--bg`, `--bg-2`,
`--ink`, `--ink-soft`, `--ink-faint`, `--accent`, `--accent-ink`, `--gold`, `--line`,
`--card`, `--font-display`, `--font-body`, `--font-script`, `--font-sacred`, `--radius`.
Set them on `.theme-<id>` and re-set them on `.theme-<id> .sec[data-tone='b']` for the
alternate tone. `content.accent` overrides `--accent` on the root.

## Motion

`src/engine/choreography.ts` wires reveals from attributes on any element below the
hero: `data-split="lines|words|chars"`, `data-reveal="fade|rise|zoom|clip-up|clip-arch|clip-circle"`,
`data-stagger`, `data-parallax="0.2"`, `data-scale-in`, `data-draw`, `data-draw-scrub`,
`data-delay`. Inside pinned/horizontal pieces, animate yourself with `containerAnimation`.
Eases registered: `silk`, `ceremony`. Plugins: ScrollTrigger, SplitText, DrawSVG,
MotionPath, CustomEase (`src/engine/gsap.ts`).

## Checking your work

```
npm run dev -w @nimantran/invite                       # http://localhost:5173/demo/<id>
node scripts/dev/shot.mjs "http://localhost:5173/demo/<id>?guest=Sharma%20family" /tmp/shots/<id> both 400 860
node scripts/dev/shot.mjs "http://localhost:5173/demo/<id>" /tmp/shots/<id>-desk scroll 1440 900
npm run typecheck -w @nimantran/invite
```
`shot.mjs` saves frames and contact sheets (`sheet-intro-*.jpg`, `sheet-scroll-*.jpg`).

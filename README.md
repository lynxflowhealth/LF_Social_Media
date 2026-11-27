# LynxFlow Health — Social Media Shorts

Weekly short-form videos for LynxFlow Health (Instagram @lynxflowrtm, YouTube @lynxflowhealth), made fully in code with [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (`opuscar/`), with [Remotion](https://www.remotion.dev/) + Higgsfield as the fallback, and posted through Zernio as drafts.

Start with **[CONTENT-PLAN.md](CONTENT-PLAN.md)** (strategy, brand, weekly workflow, production rules) and **[CLAUDE.md](CLAUDE.md)** (standing rules, including: nothing is posted without the owner's approval).

## Layout

| Path | What |
|---|---|
| `src/scripts.ts` | The week's scripts: hooks, narration lines, on-screen visuals, CTAs, post captions |
| `src/DailyShort.tsx` | Motion-graphics video layout |
| `src/PresenterShort.tsx` | Lip-synced presenter video layout |
| `src/Visuals.tsx`, `src/Captions.tsx`, `src/brand.ts` | Charts/cards, word-highlighted captions, brand tokens + logo |
| `public/brand/` | LynxFlow Health logo |
| `public/captions/`, `public/v2/` | Caption timings, voiceover and presenter assets (large `.mp4`s live in Higgsfield, not git) |
| `scripts/align.py` | Aligns captions to a single-take voiceover using its pauses |
| `scripts/build-timeline.mjs` | v1: timed per-line voiceover clips (superseded by single takes) |
| `content/performance-log.md` | Weekly performance log written by the review skill |
| `.claude/skills/lynxflow-content-review/` | Self-improvement skill: pulls Zernio analytics, finds what works, updates the plan |

## Commands

```bash
npm ci
```

```bash
npx remotion studio
```

```bash
npx remotion render Mon-Presenter out/Mon-OneReading-presenter.mp4
```

In a cloud session without Remotion's browser download, `remotion.config.ts` points at the pre-installed Chromium.

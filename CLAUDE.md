# LynxFlow Health — social video project

Remotion project that makes LynxFlow Health's weekly short-form videos (Instagram @lynxflowrtm, YouTube @lynxflowhealth, posted through Zernio). The plan, brand and production rules live in `CONTENT-PLAN.md`; read it before making or changing any video.

## Standing rules from the owner

1. **Never publish or schedule a video without the owner's explicit approval of that specific video.** Make videos, then upload them to Zernio as **drafts** only. Move a draft to scheduled/published only after the owner says yes to it. Approval of one video does not approve the next.
2. **Review notification:** the owner gets a push notification the evening before each posting day (scheduled task "LynxFlow nightly video review") listing the next day's videos and whether each is approved. Keep it running; if it is deleted or broken, tell the owner.
3. **Self-improvement:** after videos are live, use the `lynxflow-content-review` skill (`.claude/skills/lynxflow-content-review/`) to analyze posted videos and analytics, log results in `content/performance-log.md`, and update the Learnings in `CONTENT-PLAN.md` before writing the next week.
4. Shorts target ~20 seconds (max 25), faster delivery, ~45–50 spoken words.
5. Video generation: **480p for everything, including posted videos** (no 720p), **except MAGI-2, which only renders at 1080p and is approved at 1080p** (owner, 27 Nov). Use MAGI-2 or Seedance 2.5, never Kling; compare costs first (MAGI-2 is usually cheapest per clip, see `CONTENT-PLAN.md`). Presenters are always lip-synced with Sync Lipsync 3 to the exact voice, and the voice must match the character's age and gender.
6. Always use the LynxFlow Health logo (`public/brand/`, wired through `src/brand.ts`).

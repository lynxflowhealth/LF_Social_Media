# LynxFlow Health — social video project

Remotion project that makes LynxFlow Health's weekly short-form videos (Instagram @lynxflowrtm, YouTube @lynxflowhealth, posted through Zernio). The plan, brand and production rules live in `CONTENT-PLAN.md`; read it before making or changing any video.

## Standing rules from the owner

1. **Never publish or schedule a video without the owner's explicit approval of that specific video.** Make videos, then upload them to Zernio as **drafts** only. Move a draft to scheduled/published only after the owner says yes to it. Approval of one video does not approve the next.
2. **Review notification:** the owner gets a push notification the evening before each posting day (scheduled task "LynxFlow nightly video review") listing the next day's videos and whether each is approved. Keep it running; if it is deleted or broken, tell the owner.
3. **Self-improvement:** the scheduled task "LynxFlow weekly review and next-week videos" (every Sunday 7:41 AM ET, fresh session) analyzes the week, logs it, sets beat-last-week targets, asks the owner for topics, then makes next week's videos as drafts. Keep it running; if it is deleted or broken, tell the owner. After videos are live, use the `lynxflow-content-review` skill (`.claude/skills/lynxflow-content-review/`) to analyze posted videos and analytics, log results in `content/performance-log.md`, and update the Learnings in `CONTENT-PLAN.md` before writing the next week.
4. Shorts target ~20 seconds (max 25), faster delivery, ~45–50 spoken words.
5. Make videos in Lemo-Opuscar, fully in code, by default (see "Production plan (v3)" in `CONTENT-PLAN.md` for the favored style categories). For images a style needs, use the owner's OpenAI image generator, not Higgsfield. Remotion and Higgsfield are the fallback; when Higgsfield video generation is used, it's MAGI-2 or Seedance 2.5 at 720p, proofs on Seedance 2.5 at 480p, never Kling.
6. Always use the LynxFlow Health logo (`public/brand/`, wired through `src/brand.ts`).

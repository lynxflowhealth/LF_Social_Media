# LynxFlow Health — Weekly Short-Form Plan

![LynxFlow Health](public/brand/lynxflow-wordmark.png)

## Brand

| Asset | File | Use |
|---|---|---|
| Logo (lynx icon + "LynxFlow Health" wordmark) | `public/brand/lynxflow-wordmark.png` (403×51) | Top-left of every video on a white pill; large on the end card |
| Icon only | `public/brand/lynxflow-icon.png` (64×64) | Small placements, thumbnails |
| Brand orange | `#F2683A` (gradient ~`#F5833A` → `#F25A34`) | Accents |

Both files come from lynxflowhealth.com, which only serves small versions. **Replace them with the original high-resolution logo files when available.** Every video picks them up from `src/brand.ts`, so nothing else needs to change.

Every video and generated asset uses this logo; do not draw a placeholder mark.

## Cadence (owner, 14 Dec 2026, replaces the earlier two-platform slots)

- **Instagram: two videos a day.**
  - **8 AM ET: the LynxFlow story.** What LynxFlow Health is, why we're building it and the goal. Stick-figure Explainer, made in Opuscar.
  - **7 PM ET: an antagonistic provocation.** A pointed hook about the viewer's problem that ends with "Join LynxFlow Health". Pop Art, made in Opuscar.
- **YouTube: one short every other day, supplied by the owner.** Don't make YouTube videos until the owner hands them over.
- **The founder thesis** (source for the story series) is in `opuscar/WEEK-DEC15-PLAN.md`. lynxflowhealth.com can't be reached from cloud sessions.

## Content build workflow (every week)

1. **Review:** run the `lynxflow-content-review` skill on last week's posted videos (Zernio analytics → `content/performance-log.md` → Learnings below).
2. **Plan:** write next week's 7 scripts applying the Learnings, plus one or two deliberate experiments.
3. **Make:** voiceover → check it's ~20s → visuals → render (rules below).
4. **Draft:** upload each video to Zernio as a **draft**, never scheduled.
5. **Approve:** the owner reviews. **Nothing is scheduled or published without the owner's explicit approval of that specific video.**
6. **Schedule:** only approved videos move from draft to scheduled.
7. **Night-before check:** at 7:47 PM ET every evening a scheduled task sends the owner a push notification listing the next day's videos, flagging any not yet approved. It never posts anything.

## Learnings (current best rules, updated by the review skill)

- **Hashtags are per platform** (owner, 28 Nov 2026). Instagram gets 3–5 niche topic tags ending in #lynxflow. YouTube gets #Shorts plus 2 topic tags in the description, and #shorts in the title. No generic tags. `zernio_post.py` enforces this.

- **The first frame carries the hook** (6 Dec review, n = 14 IG posts): Instagram viewers leave at 3–8 s. Open on a finished, high-contrast image with the hook text already on screen (a big number, a bold question); never on a blank page being drawn. Voice starts within 0.1 s.
- **Hook = a question about a number the viewer already has** ("120 over 80, what do they mean?", "when is your BP highest?"). Beat statement/abstract hooks on both platforms (n = 4 v 4; signal).
- **YouTube: explainers of everyday body numbers win** (n = 5 v 5); product-led videos underperform. Evening slot has the best YouTube median.
- **Length is not the limiter**: 20 s and 30 s held the same on Instagram (n = 14). Keep shorts 20–30 s; spend the effort on the first 3 s.
- **Comment CTAs don't work yet** (0 comments on 6 asks). Where a CTA is allowed, prefer "save this for your next appointment".
- **Body numbers beat money/coverage policy** (14 Dec review; signal, n = 10 v 5, confounded with channel age): week of 7 Dec (FSA/HSA/Medicare/ACA policy) YouTube median 25 views v 126 for the body-number explainers before it. Next week tests this head-on (half and half).
- **Hook on something physical and personal, not a program name** (n = 2 v 12): "Your safety in the hospital" (137) and "Your smartwatch probably isn't FSA eligible" (83) beat every "Medicare/HSA/prior authorization…" hook (13–30).
- **Don't reuse a hook within a week** (n = 3): the caregiver "You take care of everyone else" line fell to 21, 40, 7.
- **Instagram reach is near zero** (n = 14, 0–20 views): judge hooks on YouTube until Instagram distributes; the owner checks Account Status.
- **Alternate voices across slots** so voice and posting time aren't confounded (week of 7 Dec had Roxie only at 12 PM, Mark only at 7 PM).

## Production plan (v3): Lemo-Opuscar first (owner's preference, 27 Nov 2026)

The full routine, step by step, is the **`opuscar` skill** (`.claude/skills/opuscar/SKILL.md`).

**Every video is made in [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) by default**: picture, camera, on-screen text, captions, voice (Kokoro), score and sound effects are all made in code. Remotion and Higgsfield video generation (v2 below) are the fallback, used only when a video can't be made in Opuscar or the owner asks for it.

- **Full code over generated images.** Prefer styles drawn entirely in code. When a style needs an image generator (✦ in the Opuscar list), use the owner's **OpenAI image generator** (being set up; free for the owner) instead of Higgsfield. Higgsfield images only if the owner asks for them for a specific video.
- **Favored Opuscar categories** (pick each video's style from these):
  - Painting & Illustration
  - Sketch & Board
  - Traditional Crafts
  - Graphic & Type
  - Line Diagrams
  - Cartoons
  - Light & Lines
  - 3D & Miniature (3D styles render slowly in cloud sessions without a GPU; allow extra time)
  - Data & Maps
- **Format:** vertical 1080×1920, 24 fps, ~20 s (max 25), ~45–50 spoken words, captions burned in, −14 LUFS, LynxFlow logo in every video.
- **Voice:** ElevenLabs **v4** through Higgsfield (`elevenlabs_v4`, owner's choice from 27 Nov), the whole script as **one take** (~1.4 credits for 20 s; `text2speech_v2` + `variant: elevenlabs` is the cheaper fallback at ~0.9). Male days: preset "Mark"; female days: "Roxie". Write the brand as "Linksflow" in the voice text so it is said as one word; "LynxFlow" on screen. Not the offline Kokoro voice (owner didn't like it).
- **Voice check: [`opuscar/tools/vo_critique.py`](opuscar/tools/vo_critique.py)** (local, no Higgsfield credits). It lines the take up against the script with Whisper word timings and reports per line: start/end, gap, pace (3–6 syllables/s), loudness against the other lines (±3 dB), word match; plus LUFS, true peak and stray sound after the last word. Run it on the raw take, fix flags locally with [`opuscar/tools/vo_fix.py`](opuscar/tools/vo_fix.py) (`--level` matches line loudness, `--slow l1=0.9` eases a rushed line, `--trim-tail`), run it again, use its line spans for captions and picture cues, and run it once more on the finished film. Example: `$LIB/.venv/bin/python opuscar/tools/vo_critique.py vo/take1_edit.wav lines.json vo/critique.json --offset 0.15`.
- **Checks before upload:** `vo_critique.py` reports no flags; voice about 10 dB over the music (15–18 dB in Circuit Board); no black frames; −14 LUFS; nothing on screen claims a clinical outcome; illustrative data is labelled.
- **Where:** each video is a project folder in `opuscar/<day>-<topic>/` with `TREATMENT.md`, `CREDITS`, `build.sh` and the source. Renders, audio and generated images are git-ignored.
- **Upload:** to Zernio as **drafts** dated for their posting day (8:00 AM ET on weekdays for now), Instagram + YouTube. Never scheduled or published without the owner's approval of that specific video.
- **Opuscar videos so far:**

| Day | Video | Style (category) | Folder |
|---|---|---|---|
| Tue | Your devices don't talk | Circuit Board (Light & Lines); ElevenLabs voice; **approved and scheduled** for 1 Dec 8 AM ET | `opuscar/tue-devices/` |
| Wed | Steps and your pulse | Data Storytelling (Data & Maps) | `opuscar/wed-steps-pulse/` |
| Fri | The evening dose | Manga Panels (Cartoons; Higgsfield drawings, made before the code-first rule) | `opuscar/fri-missed-doses/` |
| Sat | Do you own…? (device question chain → "Never." → one timeline → comment your number) | Sketchnote (Sketch & Board); ElevenLabs v4 Roxie; **approved and scheduled** for 5 Dec 8 AM ET | `opuscar/sat-devices-quiz/` |

### Evening teaching series (from 30 Nov 2026, 7 PM ET)

A second daily slot, owner-approved 28 Nov: 30-second lessons (an exception to the 20–25 s rule, for this series only), each opening with a hook built on the owner's hook transcripts: name the topic and pull the viewer in, then a "But…" line, then a line that flips the expected answer, with a 3–5-word on-screen text hook. Scripts: `opuscar/EVENING-SCRIPTS.md`. All made fully in code; the evening voice is the opposite of that morning's voice.

| Evening | Lesson | Style | Folder |
|---|---|---|---|
| Mon 30 Nov | What your BP numbers mean | Chalkboard | `opuscar/eve1-bp-numbers/` |
| Tue 1 Dec | How a LynxFlow cellular device reaches the web app | Transit Map | `opuscar/eve2-cellular/` |
| Wed 2 Dec | Resting heart rate | Oscilloscope Math | `opuscar/eve3-heart-rate/` |
| Thu 3 Dec | BP morning vs night | Swiss Motion | `opuscar/eve4-bp-rhythm/` |
| Fri 4 Dec | How a pulse oximeter works | Blueprint | `opuscar/eve5-pulse-ox/` |
| Sat 5 Dec | Cuff set-up (why readings don't match) | Instruction Manual | `opuscar/eve6-cuff-setup/` |
| Sun 6 Dec | Late nights and your body clock | Mid-century Cartoon | `opuscar/eve7-body-clock/` |

All seven approved by the owner on 28 Nov and scheduled for 7 PM ET (IDs in `opuscar/STATUS.md`).

### Midday health-advocacy series (from 2 Dec 2026, 12 PM ET)

Seven shorts on being your own health advocate (`opuscar/ADVOCACY-SCRIPTS.md`): purely educational, no claims about LynxFlow, no asks or follows, LynxFlow branding only. 24–30 s, hook in the first 3 s and repeated through the film. Wed–Sun at 12 PM ET on Instagram + YouTube, plus two Instagram-only slots (Thu 8 AM, Sun 4 PM) replacing the pulled presenter videos. Styles: Swiss Motion, Mid-century Cartoon, Oscilloscope, Sketchnote, Instruction Manual, Pictogram Motion, Blueprint. Draft IDs and approval state in `opuscar/STATUS.md`.

## Production plan (v2, fallback): Remotion + Higgsfield

The week is split by cost:

| Day | Format | Voice (ElevenLabs via Higgsfield) | Approx. cost |
|---|---|---|---|
| Mon | **Lip-synced presenter** | Roxie (female) | ~80 credits |
| Tue | Motion graphics + voiceover | male | ~1 credit |
| Wed | Motion graphics + voiceover | female | ~1 credit |
| Thu | **Lip-synced presenter** | male | ~80 credits |
| Fri | Motion graphics + voiceover | male | ~1 credit |
| Sat | Motion graphics + voiceover | female | ~1 credit |
| Sun | **Lip-synced presenter** | female | ~80 credits |

- **Length: target ~20 seconds per short (hard max 25s).** The approved Monday sample ran 27s, which is too long.
- **Voiceover:** one continuous ElevenLabs take per video, not stitched per-line clips. **Delivery must be faster and punchier than the Monday sample** (feedback 27 Nov). To get there:
  - Write tighter scripts: about **45–50 spoken words** (Monday had ~62), with short sentences and fewer "…" pauses, which the voice reads as long breaths.
  - After generation, speed the take up 10–15% with ffmpeg `atempo` (pitch-preserving) if it still runs over ~20s, and trim pauses over 0.35s.
  - Check duration before making any video from it: script → voice → measure → then visuals and lip-sync, so expensive video generation is never done for an over-length take.
- **Captions:** aligned to the real pauses in the take (`scripts/align.py`).
- **Presenter videos:** Soul 2.0 portrait → video model → Sync Lipsync 3 with the voiceover (if the model does not lip-sync to the audio itself) → Remotion overlays (logo, hook, data card, captions, CTA). Layout: `src/PresenterShort.tsx`.
- **Video models (from now on):** use **MAGI-2** or **Seedance 2.5** at **720p**; do not use Kling.
  - Proofs: run them on **Seedance 2.5 at 480p** (its `draft` option renders a 480p draft that can be finalized at 720p within 7 days, so an approved proof doesn't need re-rolling).
  - Seedance 2.5 `omni_reference` mode takes the presenter image as `start_image` and the voiceover as `audio_references`, up to 30s.
  - The Monday sample below was made before this rule, with Kling 3.0 + Sync Lipsync 3.
- **Motion graphics:** `src/DailyShort.tsx`.

## What the current content shows (via Zernio, pulled 27 Nov 2026)

| Account | Followers | Posts |
|---|---|---|
| Instagram @lynxflowrtm | 1 | 1 Reel |
| YouTube @lynxflowhealth | 3 | 2 Shorts |

| Post | Platform | Length | Views | Likes | Notes |
|---|---|---|---|---|---|
| "LynxFlow Personal… track all of your fitness metrics in one place" | YouTube | 22s | **57** | **2** | 3.5% engagement, best performer |
| "Designing something new… launching soon" | Instagram | 40s | 10 | 0 | 33% skipped; viewers left ~23s in |
| "Your remote monitoring partner…" | YouTube | 41s | 0 | 0 | Generic, product-led |

**Takeaways** (from a very small sample, so treat as direction, not proof):

1. **Shorter wins.** The 22s video beat both 40s videos; Instagram viewers dropped off around 23s. → Every video below is **20 seconds**.
2. **Consumer, benefit-first beats company-first.** "Track all your metrics in one place" outperformed "your remote monitoring partner". → Lead with a viewer problem, not the brand.
3. **No hook.** All three posts open on the brand name. → Every video opens with a **2-second spoken/on-screen hook**.
4. **Hashtags were mismatched** (#funny, #momlife, #running on a health-data product). → Use niche tags tied to each topic.
5. **No call to action / no posting rhythm.** → One clear CTA per video, posted daily.
6. Best-time data is too thin (3 posts). Start with **Sunday ~4 PM** (the only slot with engagement) and test **7–9 AM** weekdays, then re-check `analytics_get_best_time_to_post` after 2 weeks.

## Content pillars

Myth-buster · Product demo · Relationship behind the numbers · Caregiver story · Tip/insight · Weekend habit · Founder/behind the scenes

## The week

| Day | Pillar | Hook (first 2s) | CTA |
|---|---|---|---|
| Mon | Myth-buster | "One blood pressure reading tells you almost nothing." | Follow for a daily 20-sec habit |
| Tue | Product demo | "Your watch, your cuff and your scale don't talk to each other." | Comment your devices |
| Wed | Relationship behind the numbers | "Walked more this week? Look at what your resting pulse did." | Save for your next walk |
| Thu | Caregiver story | "Checking on Mom's health from 500 miles away." | Tag a caregiver |
| Fri | Tip / insight | "Missed doses usually happen at the same time every day." | Morning or evening? |
| Sat | Weekend habit | "Your 60-second weekend health check." | Save for Sunday |
| Sun | Founder / BTS | "Why we're building LynxFlow." | Follow to be first in line |

Full scripts, captions and post copy: `src/scripts.ts`. Rendered videos: `out/videos/`.

## Compliance notes

- No clinical outcome claims are used in consumer videos. The website's figures (67% fewer readmissions, 94% better adherence, etc.) are not repeated; use them only with a cited source.
- Wednesday's chart is labelled as an illustrative example.
- Friday tells viewers to talk to their doctor before changing medication timing.
- Thursday's caregiver sharing is framed as "with her permission".

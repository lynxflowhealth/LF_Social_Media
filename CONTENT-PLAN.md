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

## Content build workflow (every week)

1. **Review:** run the `lynxflow-content-review` skill on last week's posted videos (Zernio analytics → `content/performance-log.md` → Learnings below).
2. **Plan:** write next week's 7 scripts applying the Learnings, plus one or two deliberate experiments.
3. **Make:** voiceover → check it's ~20s → visuals → render (rules below).
4. **Draft:** upload each video to Zernio as a **draft**, never scheduled.
5. **Approve:** the owner reviews. **Nothing is scheduled or published without the owner's explicit approval of that specific video.**
6. **Schedule:** only approved videos move from draft to scheduled.
7. **Night-before check:** at 7:47 PM ET every evening a scheduled task sends the owner a push notification listing the next day's videos, flagging any not yet approved. It never posts anything.

## Learnings (current best rules, updated by the review skill)

- ~20s beats 40s (n = 3 posts; signal to keep testing).
- Hook with the viewer's problem in the first 2 seconds; avoid company-first openers (n = 3).
- One clear CTA per video.

## Production plan (v2)

The week is split by cost:

| Day | Format | Voice (ElevenLabs via Higgsfield) | Music | Approx. cost |
|---|---|---|---|---|
| Mon | Lip-synced presenter | Roxie (F) | none (made before music was added) | ~85 credits |
| Tue | Motion graphics | Brooks (M) | light modern pop, 108 BPM | ~4 credits |
| Wed | Motion graphics | Skye (F) | warm acoustic, 100 BPM | ~4 credits |
| Thu | Lip-synced presenter (Seedance 2.5 + Sync Lipsync 3) | Julian (M) | gentle piano + strings, 84 BPM | ~112 credits |
| Fri | Motion graphics | Marcus (M) | lo-fi electric piano, 104 BPM | ~4 credits |
| Sat | Motion graphics | Chloe (F) | bright marimba + claps, 112 BPM | ~4 credits |
| Sun | Lip-synced presenter (Seedance 2.5 + Sync Lipsync 3) | Remy (F; Sienna sounded too old for the presenter) | reflective piano, 90 BPM | ~140 credits incl. the discarded first proof |

- **Length: target ~20 seconds per short (hard max 25s).** The approved Monday sample ran 27s, which is too long.
- **Voiceover:** one continuous ElevenLabs take per video, not stitched per-line clips. **Delivery must be faster and punchier than the Monday sample** (feedback 27 Nov). To get there:
  - Write tighter scripts: about **45–50 spoken words** (Monday had ~62), with short sentences and fewer "…" pauses, which the voice reads as long breaths.
  - After generation, speed the take up 10–15% with ffmpeg `atempo` (pitch-preserving) if it still runs over ~20s, and trim pauses over 0.35s.
  - Check duration before making any video from it: script → voice → measure → then visuals and lip-sync, so expensive video generation is never done for an over-length take.
- **Captions:** aligned to the real pauses in the take (`scripts/align.py`).
- **Presenter videos:** Soul 2.0 portrait → video model → Sync Lipsync 3 with the voiceover (if the model does not lip-sync to the audio itself) → Remotion overlays (logo, hook, data card, captions, CTA). Layout: `src/PresenterShort.tsx`.
- **No fake testimonials:** AI presenters speak to the viewer ("you", "we" as LynxFlow), never as a named customer or patient describing their own experience.
- **Music (every video):** an instrumental bed from ElevenLabs Music v2.5 via Higgsfield (~3 credits), generated at the video's length with a mood and tempo picked for the topic (calm 84–92 BPM for personal stories, 100–112 BPM for tips and checklists), requested sparse and vocal-free.
  - Mixed in Remotion by `src/MusicBed.tsx`: about -11 dB between lines, ducked to about -23 dB while someone speaks, with fade in/out.
  - Scene changes snap to the nearest beat when one is within 0.25s (`scripts/build_v3.py`), so cards and cuts land on the rhythm.
- **Voice tightening:** `scripts/tighten_voice.py` caps pauses at 0.3s and speeds a take up (max 15%, pitch kept) if it runs over 20s.
- **Loudness:** every final is normalized to -14 LUFS with peaks under -1.5 dBFS (`scripts/normalize.py`).
- **Free audio checks (required before a video goes to Zernio):** `scripts/audio_check.py` measures length, loudness, peaks, speech pace, voice-over-music level while speaking (>= 15 dB), music energy in the speech band, scene changes on the beat and a clean music ending. Hard failures block the upload. Paid analysis tools (Higgsfield Virality Predictor / video analysis) are not used for now.
- **Owner's music rating:** when approving a draft, the owner rates the music 1–5 with a short note. The review skill logs it next to the measurements.
- **Video models (from now on):** use **MAGI-2** or **Seedance 2.5**; do not use Kling.
  - **Resolution: 480p for everything, including posted videos (owner, 27 Nov).** No 720p renders. Exception: MAGI-2 only renders at 1080p, and the owner approved using it at 1080p.
  - **Presenter base clips must be longer than the voiceover** so Sync Lipsync never loops them (`sync_mode: cut_off`). A looped ("bounce") clip caused a visible break and lost lip-sync mid-video on Sunday (owner, 27 Nov).
  - **Presenter voice must match the character's apparent age and gender.**
  - Proofs and finals are both 480p, so an approved proof is the final; no re-render.
  - Seedance 2.5 `omni_reference` mode takes the presenter image as `start_image` and the voiceover as `audio_references`, up to 30s.
  - The Monday sample below was made before this rule, with Kling 3.0 + Sync Lipsync 3.
  - **Seedance 2.5's own lip-sync is NOT good enough** (owner, 27 Nov: Thu and Sun proofs were visibly off). It treats the voice as a loose reference. Always lip-sync with **Sync Lipsync 3** to the exact voice file.
  - **Cost comparison (27 Nov, per 10s clip):** MAGI-2 1080p **25 credits** (5s: 12.5; same with native audio) · Seedance 2.5 480p 30 · 720p 70 · 1080p 160. Sync Lipsync 3 costs ~3.6 credits per second of input video at any resolution.
  - **Next week: use MAGI-2 for presenter movement clips** (cheaper than Seedance 480p and full HD). Decide with the owner whether to post at 1080p, since cost no longer forces 480p.
  - Previous cheapest presenter recipe: Seedance 2.5 480p, ~10s movement clip with no audio reference (~30 credits) → Sync Lipsync 3 to the voice (priced on the input video's length, ~3.6 credits/s, so keep the base clip short and let it loop).
  - Seedance needs the voiceover as a Higgsfield job or upload. This cloud environment can't reach Higgsfield's upload host, so presenter days use the untightened voice take directly.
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

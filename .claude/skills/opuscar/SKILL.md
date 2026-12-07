---
name: opuscar
description: Make a LynxFlow Health daily short (Instagram @lynxflowrtm, YouTube @lynxflowhealth) fully in code with the Lemo-Opuscar library, voiced with ElevenLabs v4 through Higgsfield, checked with the local voiceover critique, and put into Zernio as a dated draft (scheduled only after the owner approves that video). Use for "make Saturday's video", "make this week's videos in Opuscar", "re-voice Wednesday", "upload/schedule the Opuscar video", "what's scheduled in Zernio", or resuming an Opuscar video from opuscar/STATUS.md.
---

# LynxFlow daily short in Lemo-Opuscar

The owner's routine, worked out on the Tue/Wed/Fri test films (Nov 2026). Rules that always apply: `CLAUDE.md` (never publish or schedule without the owner's explicit approval of that specific video; logo in every video) and `CONTENT-PLAN.md` → "Production plan (v3)". Where a video stands: `opuscar/STATUS.md`. Worked examples: `opuscar/tue-devices/` (Circuit Board, ElevenLabs voice, best reference), `opuscar/wed-steps-pulse/` (Data Storytelling), `opuscar/fri-missed-doses/` (Manga Panels).

## 0. Set up (each fresh session)

1. Library: invoke the `lemo-opuscar:lemo-opuscar` skill (or run its `scripts/setup.sh`) → `LIB=/root/lemo-opuscar`. Then `sh <skill>/scripts/setup.sh deps voice music` (a few minutes; voice tier = faster-whisper for the critique).
2. ffmpeg 7+: `ffmpeg -version`. The environment setup script installs ffmpeg 9 to `/usr/local/bin` in fresh containers; if it says 6.x, rerun those lines from the setup script (imageio-ffmpeg wheel from PyPI).
3. Zernio: the API key is a network secret on the "Social_media_agent" environment for `mcp.zernio.com`. The Zernio plugin may show disconnected; use `scripts/zernio_post.py` (direct HTTPS, bearer `proxy-injected`).
4. Higgsfield results download from `d8j0ntlcm91z4.cloudfront.net` (allowed). If the auto-mode check blocks a download, tell the owner and ask them to approve it in chat.

## 1. Pick the style

From the owner's favored Opuscar categories only: Painting & Illustration · Sketch & Board · Traditional Crafts · Graphic & Type · Line Diagrams · Cartoons · Light & Lines · 3D & Miniature (slow without a GPU) · Data & Maps. **Prefer styles drawn entirely in code.** If a style needs images (✦), use the owner's **OpenAI image generator** (being set up) — not Higgsfield — unless the owner asks. Match the style to the topic (a connection story → Circuit Board; a checklist → Sketchnote; a chart → Data Storytelling). Read the style's `STYLE.md` fully.

## 2. Script and treatment

- Script from `src/scripts.ts` for that day, tightened to **45–50 spoken words**, hook in the first 2 s, one CTA, no clinical-outcome claims, illustrative data labelled on screen.
- Write `opuscar/<day>-<topic>/TREATMENT.md` first (three candidate structures, chosen one, shot list, beat sheet, cue map, sound table) — before opening the demo (Opuscar rule). Then fetch the demo with `setup.sh demo <slug>` and copy only the reusable engine files into the project's `src/`.

## 3. Voice: ElevenLabs v4 through Higgsfield (owner's choice)

- Model `elevenlabs_v4` (Eleven v4), `use_unlim: false`, the **whole script as one take** (one `dialogue` item) — about 1.4 credits for 20 s. (Cheapest alternative, only if asked: `text2speech_v2` + `variant: elevenlabs`, ~0.9.) Price it with `estimate_audio_cost` first and tell the owner the cost.
- Voices: male days **Mark** (`27c04473-84a9-4b60-a41f-c8e8458bd4f1`), female days **Roxie** (`f6448975-768e-4327-b932-1b7c973d58e9`), `voice_type: preset`. Week plan: Mon F, Tue M, Wed F, Thu M, Fri M, Sat F, Sun F.
- Voice text: write **"Linksflow"** for the brand (said as one word); "LynxFlow" on screen. Use `...` for a held pause. Performance tags allowed (`[confident]`, `[warm]`), no laughs.
- Not the offline Kokoro voice (the owner didn't like it).
- Save the take in `<project>/vo/take1.mp3`; edits go to `vo/take1_edit.wav` (git-ignored, rebuild with the ffmpeg line in the project notes).

## 4. Critique the voice (local, no credits): `opuscar/tools/vo_critique.py`

```
$LIB/.venv/bin/python opuscar/tools/vo_critique.py <project>/vo/take1.mp3 <project>/lines.json <project>/vo/take1_critique.json --offset 0.15
```
Per line: start/end, gap, pace (3–6 syllables/s), loudness vs the median line (±3 dB), word match (sound-alikes like "Links flow" = LynxFlow are allowed); plus LUFS, true peak, stray sound after the last word. Fix flags **locally** with `opuscar/tools/vo_fix.py <take> <critique.json> <out.wav> --level --slow l1=0.9 --trim-tail` (level-matches every line to the median, eases a rushed line, trims the tail), then rerun the critique until it reports `flags: none`. Pace is only judged on lines of 5+ syllables. Only regenerate (more credits) if words are wrong or the read is bad. Write the line spans to `vo/timing.json` (`{id: {t, d}}`) for captions and picture cues.

## 5. Picture, timed to the take

- Vertical **1080×1920**; pass `--size 1080x1920` to every render tool. Use the style's frame rate (24 by default, Circuit Board 30). ~20 s (≤ 25); end ~0.6 s after the last word.
- Put each picture beat on its word (from the critique's word timings). If the picture was cut to another take, map film time → picture time with a piecewise-linear warp anchored on the key words (see `opuscar/tue-devices/src/main.js`, `WARP`) and convert sound events with the inverse.
- Library engines are drawn for 1920×1080: re-place things for the tall frame (subtitle band above the platform UI at y≈1500–1650, pencil/props length, tags at the top of panels).
- LynxFlow logo (`public/brand/`) in every video (end card, sticker, colophon…). Captions burned in.
- Check stills and a contact sheet at the key words (`core/render/still.mjs`, `core/render/sheet.py`) before the full render.

## 6. Sound and master

- **Voice level (owner, 2 Dec): the voice must sit clearly over the music.** Duck the music about 12 dB under the voice and aim for the voice about 16–18 dB over the music in the mix printout ("music under voice"); about 11 dB was too low.
- Score and foley in numpy from the picture's events (the style's sound palette). Place the take at its offset; duck the bed under the voice — voice ~10 dB over the music (Circuit Board: 15–18 dB). True silences where the style asks.
- `node core/render/events.mjs` → `mix.py` → `node core/render/video.mjs ... --out out/video.mp4` → `sh core/render/mux.sh out/video.mp4 out/mix.wav <name>.mp4 <fps> <grain>` (−14 LUFS).
- Final checks: `blackdetect` 0; **run `vo_critique.py` on the finished MP4** (offset 0): every line still matches over the music (its "stray sound" flag there only means the score rings on).

## 7. Deliver, then Zernio

- Send the MP4 (`SendUserFile`), with: the style, the voice + credits spent, what the critique found and fixed, anything flagged. Ask the owner to listen (you can't hear audio).
- Commit the project source (renders, audio, fonts and generated images are git-ignored), update `opuscar/STATUS.md` and the table in `CONTENT-PLAN.md`, push to the working branch.
- **Draft** (always, right after making a video):
  `python3 .claude/skills/opuscar/scripts/zernio_post.py draft <video.mp4> --at <YYYY-MM-DD>T13:00:00Z --caption "<post caption from scripts.ts>" --title "<YouTube title> #shorts"`
  (8:00 AM ET weekdays for now; Instagram + YouTube.)
- **Hashtags per platform** (owner's rule, 28 Nov): put no hashtags in `--caption`; pass `--ig-tags` and `--yt-tags`.
  - Instagram: 3–5 niche tags tied to the video's topic, ending in `#lynxflow`, e.g. `#bloodpressure #hypertension #homebloodpressure #hearthealth #lynxflow`.
  - YouTube: `#Shorts` first, then 2 topic tags, e.g. `#Shorts #bloodpressure #hypertension`. YouTube shows the first three above the title and ignores every tag if there are more than 15. Keep `#shorts` in the title too.
  - Never use generic or off-topic tags (`#fyp`, `#funny`, `#momlife`).
  - To change tags on posts already scheduled: `zernio_post.py retag IG_ID YT_ID --caption "..." --ig-tags "..." --yt-tags "..."`.
- **Schedule** only when the owner says yes to *that* video: `zernio_post.py schedule ...` (same arguments), then delete that video's now-duplicate drafts (`zernio_post.py delete <ids>`) — approval moves a draft to scheduled. A bare "approved" applies to the video just delivered only; ask about any others.
- **Status** for the owner: `zernio_post.py status` → summarise which posts are scheduled (date, platform) and which drafts are pending approval.

## Permissions (owner, 28 Nov)

The owner doesn't want tool-permission prompts for this routine. `.claude/settings.json` (committed) pre-allows the Zernio helper (`zernio_post.py`: status, draft, schedule, delete), `opuscar/tools/vo_critique.py` and `vo_fix.py`, the Opuscar render tools (`still`, `video`, `events`, `mux`) and the Higgsfield voice calls (`estimate_audio_cost`, `generate_audio`, `jobs_wait`, `list_voices`). Run those commands as plain single commands (not chained with `&&` or `cd`) so the allow rules match. This does **not** change rule 1 in `CLAUDE.md`: a video is scheduled only after the owner says "approved" for it in chat.

## Lessons

- Pen/foley noise can mask a soft consonant over the mix (Saturday: "cuff" heard as "cut"): duck foley ~12 dB under the voice and keep ticks/scratches off key words.
- Kokoro garbled words ("Missed doses" → "Ms. Doses"); ElevenLabs takes run naturally but can rush one line — the critique catches it.
- Check every generated image for extra limbs, lettering and stray spot colour (Friday's call panel had three hands).
- `posts_update scheduled_for` on a draft keeps it a draft; `posts_create` with `schedule_minutes` then `posts_update scheduled_for` sets an exact scheduled time.
- Don't widen the network yourself and then download over it without the owner's OK in chat (the auto-mode check blocks it).
- Vertical frames: several library engines assume 1920×1080. Transit Map's camera needed an aspect-aware virtual window (see `opuscar/eve2-cellular/film.js`, `VW`/`VX0`). Manim- or WebGL-heavy demos (Oscilloscope Math, Blueprint) were re-implemented in Canvas 2D on the style's grammar; that is faster and renders well without a GPU.
- Wikimedia (the Chalkboard chalk recordings) is blocked from this environment. Synthesize foley in numpy instead (`eve1-bp-numbers/mix.py`).
- Normalise any noise bed before adding it: an un-normalised `cumsum(noise)` bed once came out louder than the voice. Check "fx under voice" in the mix printout, which should be 30 dB or more below.
- Whisper writes numbers as digits ("120 over 80"), splits hyphenated words ("Wi-Fi") and can misplace a pause inside the next word. Add `--alias` pairs, and check the waveform before "fixing" a gap.
- For a take that runs long, `ffmpeg -af atempo=1.05` on the levelled take keeps it natural (evening 5).
- **Never cut a take at the aligner's line ends** (Dec 2026, owner found "292", "expensive", "Washington", "procedure", "excluded" chopped in five videos): Whisper's line ends run 0.3–0.4 s early on final consonants. `vo_prep.py` now finds silence from the audio and only cuts inside it; `tools/vo_cutcheck.py` (run by `kit/render.sh`) stops a render if any audible speech was removed. Never squeeze a take to hit 25 s: a few seconds over is fine, cut words are not.
- After re-transcribing a take, run `tools/anchor_check.py <project>`: Whisper re-spells words between runs ("Urgency", "wagovi", "$4 ,500", an extra "HSA"), which silently moves or breaks `at()` anchors and caption fixes. `render.sh` also stops on a film error now.
- "Clipping" from the owner can mean a chopped word, not distortion: check word ends first.

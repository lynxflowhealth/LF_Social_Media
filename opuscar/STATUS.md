# Opuscar videos — status and how to resume

Last updated: 6 Dec 2026 (session `claude/funny-brahmagupta-cvhb2d`). Owner's rules: `CLAUDE.md`; production plan v3 (Opuscar first, favored categories, code over Higgsfield): `CONTENT-PLAN.md`.

## Task list

| # | Task | Status |
|---|---|---|
| 1 | Wednesday "Steps and your pulse" — Data Storytelling | ✅ approved → **scheduled** IG `6b0a604e4b2df15c6e3fc4eb` / YT `6b0a6050ab7264fe9cd2504c`, Wed 2 Dec 13:00 UTC (Kokoro voice, approved as is) |
| 2 | Friday "The evening dose" — Manga Panels (Higgsfield drawings) | ✅ re-voiced with ElevenLabs v4 (Mark, 1.84 credits), approved → **scheduled** IG `6b0a624418254796e253020b` / YT `6b0a62464b2df15c6e3fca10`, Fri 4 Dec 13:00 UTC |
| 3 | CONTENT-PLAN.md / CLAUDE.md / README: Opuscar preferred, favored categories, OpenAI image generator over Higgsfield | ✅ committed |
| 4 | Tuesday "Your devices don't talk" — Circuit Board (Light & Lines), full code | ✅ re-voiced with ElevenLabs (Higgsfield `text2speech_v2`, voice Mark, 0.9 credits), checked with `opuscar/tools/vo_critique.py` (no flags), picture re-timed to the take; `tue-devices.mp4` 20.5 s, 30 fps, −14.0 LUFS |
| 5 | Saturday "Do you own…?" — Sketchnote (Sketch & Board), full code, ElevenLabs v4 Roxie (1.61 credits), owner-approved script | ✅ `opuscar/sat-devices-quiz/sat-devices-quiz.mp4` 21 s; approved → **scheduled** IG `6b0a5fbdab7264fe9cd24ef3` / YT `6b0a5fc0ab7264fe9cd24f07`, Sat 5 Dec 13:00 UTC (8 AM ET) |
| 6 | Tuesday: owner approved → **scheduled** IG `6b09c725ac132e16a42d5a87` + YT `6b09c73022cbd75b9c7a4094`, Tue 1 Dec 13:00 UTC. Saturday: owner will finish it in the evening; then draft for Sat 5 Dec | 🟡 |
| 7 | Commit and push | ongoing |

Owner is setting up an **OpenAI image generator** (free for them) to replace Higgsfield for any style that needs images.

## Zernio drafts (nothing scheduled or published)

| Video | Platform | Draft ID | Dated |
|---|---|---|---|
| Wed (Opuscar) | Instagram | 6b09bf37f1be5e3bb62b7f78 | 2026-12-02 13:00 UTC (8 AM ET) |
| Wed (Opuscar) | YouTube | 6b09bf47a9498f4d497e84d5 | 2026-12-02 13:00 UTC |
| Fri (Opuscar) | Instagram | 6b09bf49ae63b009935bf4b8 | 2026-12-04 13:00 UTC |
| Fri (Opuscar) | YouTube | 6b09bf4ba9498f4d497e84e8 | 2026-12-04 13:00 UTC |
| Tue (Opuscar) | Instagram / YouTube | 6b09c725ac132e16a42d5a87 / 6b09c73022cbd75b9c7a4094 | **scheduled** 2026-12-01 13:00 UTC (approved) |
| Mon (Remotion presenter) | Instagram / YouTube | 6b0913b092da30de90f1c049 / 6b0913b280794fac869fd77c | **scheduled** 2026-11-30 12:59 UTC (earlier session) |
| Thu (Remotion presenter, caregiver; made on branch `week-1-videos`) | Instagram / YouTube | 6b0a017a7522153c86b39f79 / 6b0a017cf198fe1c53e5ba35 | **scheduled** 2026-12-03 13:00 UTC (8 AM ET), approved by owner |
| Sun (Remotion presenter, why we build; branch `week-1-videos`) | Instagram / YouTube | 6b0a01815b40f5e5e093a866 / 6b0a0183a57b97ff8ff3d934 | **scheduled** 2026-12-06 21:00 UTC (4 PM ET), approved by owner |

All Remotion drafts (Tue, Wed, Fri, Sat) were deleted at the owner's request; only the scheduled Monday Remotion video remains. How drafts were made: `media_get_media_presigned_url` → `curl -X PUT` the MP4 → `posts_create` (`is_draft: true`, `account_id`, `media_urls`, YouTube needs `title`) → `posts_update` with `scheduled_for` (stays a draft; checked with `posts_get`). Accounts: Instagram `6b090410d409b2f3084d0203`, YouTube `6b09049463763cb6540cab03`.

**Reaching Zernio from a cloud session:** the Zernio API key is a network secret on the "Social_media_agent" environment (host `mcp.zernio.com`). The Zernio plugin may show as disconnected; call the server directly with `.claude/skills/lynxflow-content-review/scripts/zernio_pull.py`'s `rpc()` / `tool()` (bearer `proxy-injected`).


## Week of 7 Dec 2026 — 14 videos (`WEEK-DEC7-SCRIPTS.md`, posts in `WEEK-DEC7-POSTS.json`, tool `tools/week_post.py`)

**All 14 approved by the owner on 7 Dec and SCHEDULED on Instagram + YouTube** (IDs below; drafts deleted). Sources comment goes on after each post is live (`week_post.py comment N`; the Sunday weekly task does it). 7 Dec (2nd pass): all 14 re-voiced without chopped line endings (vo_prep now cuts only measured silence; vo_cutcheck guards renders), natural length (W5 25.6 s, W7 26.3 s, W9 28.5 s, W13 25.5 s), all drafts replaced. Earlier 7 Dec: audio re-mastered (no loudnorm squashing) and drafts replaced for W1, W3, W4, W5, W7, W8, W9, W11, W13, W14; W9 re-voiced with a one-sentence recap. Replace a draft after a re-render with `week_post.py redraft N`. Sources go in the first comment after a post is live (`week_post.py comment N`); schedule only on the owner's yes (`week_post.py schedule N`).

| # | Project | Dated (UTC) | Title | IG / YT draft |
|---|---|---|---|---|
| W1 | `w01-fsa-lose` | 2026-12-07 17:00 | Don't lose your FSA money (carryover vs grace period) #shorts | 6b1645a6cef4bef96426221f / 6b1645aa58db5b7ef684fd16 |
| W2 | `w02-your-turn` | 2026-12-08 00:00 | You take care of everyone else. Now it's your turn. #shorts | 6b1645c7cef4bef964262293 / 6b1645ca58db5b7ef684fd74 |
| W3 | `w03-aca-7days` | 2026-12-08 17:00 | Health insurance deadline: 7 days left (Dec 15) #shorts | 6b1645de58db5b7ef684fdc9 / 6b1645e0d99ee04bf9ad8fee |
| W4 | `w04-hospital-safety` | 2026-12-09 00:00 | Your safety in the hospital depends on this #shorts | 6b1645f4d99ee04bf9ad9056 / 6b1645f64429bfdc0111d426 |
| W5 | `w05-medicare-cost` | 2026-12-09 17:00 | Medicare just got more expensive (2027 Part B + Part D) #shorts | 6b16460ad8e8ec0963f2bc92 / 6b16460b6694b60fb7e5ccae |
| W6 | `w06-fsa-devices` | 2026-12-10 00:00 | Your smartwatch probably isn't FSA eligible. These are #shorts | 6b16461fcef4bef964262391 / 6b164621cef4bef964262397 |
| W7 | `w07-rpm-rule` | 2026-12-10 17:00 | Is home monitoring being compromised? Medicare's Jan 1 rule #shorts | 6b1646364429bfdc0111d52c / 6b1646384429bfdc0111d541 |
| W8 | `w08-hsa-eligible` | 2026-12-11 00:00 | More people can open an HSA now. Are you one? #shorts | 6b16464b4429bfdc0111d597 / 6b16464d4429bfdc0111d5a2 |
| W9 | `w09-wiser` | 2026-12-11 17:00 | Prior authorization is now in Original Medicare (6 states) #shorts | 6b1646604429bfdc0111d5f5 / 6b164662205c3e1363ded5a9 |
| W10 | `w10-who-checks` | 2026-12-12 00:00 | You take care of everyone else. Who's checking on you? #shorts | 6b164676e784f1cdfe5bf09e / 6b164677205c3e1363ded630 |
| W11 | `w11-carryover` | 2026-12-12 17:00 | FSA carryover or grace period? Know yours #shorts | 6b16468c22f3e7227ddc338f / 6b16468d22f3e7227ddc3394 |
| W12 | `w12-telehealth` | 2026-12-13 00:00 | Medicare telehealth isn't ending (through 2027) #shorts | 6b1646a122f3e7227ddc33c8 / 6b1646a322f3e7227ddc33d2 |
| W13 | `w13-drug-prices` | 2026-12-13 17:00 | 15 drugs get cheaper for Medicare on Jan 1 (Ozempic, Wegovy) #shorts | 6b1646b6205c3e1363ded75d / 6b1646b822f3e7227ddc3421 |
| W14 | `w14-sunday-reset` | 2026-12-14 00:00 | You take care of everyone else. Now it's your turn. Sunday reset #shorts | 6b1646cb69df2b17b033481c / 6b1646cd12ac14f5f9bc304b |

## Evening teaching series (30 s, 7 PM ET = 00:00 UTC next day) — scripts approved 28 Nov, see `opuscar/EVENING-SCRIPTS.md`

| # | Evening | Style | Voice | Status | Zernio drafts (IG / YT) |
|---|---|---|---|---|---|
| E1 | Mon 30 Nov · BP numbers | Chalkboard | Mark v4 (2.3 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aeee665c46febbe5a33c8` / `6b0aeee80093135448ac9436` (scheduled, 2026-12-01 00:00 UTC = 7 PM ET; drafts deleted) |
| E2 | Tue 1 Dec · cellular device → web app | Transit Map | Roxie v4 (2.3 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aeefe0c83329a8b0083bf` / `6b0aef000c83329a8b0083cb` (scheduled, 2026-12-02 00:00 UTC = 7 PM ET; drafts deleted) |
| E3 | Wed 2 Dec · heart rate | Oscilloscope Math (Canvas re-implementation) | Mark v4 (2.3 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aef0465c46febbe5a3407` / `6b0aef054068efb1e84e4ca0` (scheduled, 2026-12-03 00:00 UTC = 7 PM ET; drafts deleted) |
| E4 | Thu 3 Dec · BP morning vs night | Swiss Motion | Roxie v4 (2.3 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aef09dabe39f90770aa1a` / `6b0aef0a4068efb1e84e4cbb` (scheduled, 2026-12-04 00:00 UTC = 7 PM ET; drafts deleted) |
| E5 | Fri 4 Dec · pulse oximeter | Blueprint (Canvas) | Roxie v4 (2.3 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aef0fdabe39f90770aa2f` / `6b0aef110c83329a8b00842f` (scheduled, 2026-12-05 00:00 UTC = 7 PM ET; drafts deleted) |
| E6 | Sat 5 Dec · cuff setup | Instruction Manual | Mark v4 (2.07 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aef140093135448ac951f` / `6b0aef1665c46febbe5a342a` (scheduled, 2026-12-06 00:00 UTC = 7 PM ET; drafts deleted) |
| E7 | Sun 6 Dec · body clock | Mid-century Cartoon | Mark v4 (2.07 cr) | ✅ **approved 28 Nov → scheduled** | `6b0aef1a0c83329a8b008465` / `6b0aef1cdabe39f90770aaa0` (scheduled, 2026-12-07 00:00 UTC = 7 PM ET; drafts deleted) |

Notes: Wikimedia (chalk recordings) is blocked from this environment → foley synthesized in numpy. Higgsfield calls are pre-approved in `.claude/settings.json` (owner, 28 Nov). Number aliases for the critique: `--alias "...,120=one twenty,80=eighty"`.

**2 Dec 2026: Thursday and Sunday morning presenter videos pulled at the owner's request.** A similar video was flagged by Instagram for violating community guidelines. All four posts were moved back to **draft**, keeping their dates; nothing was deleted:
- Thu caregiver: IG `6b0a017a7522153c86b39f79`, YT `6b0a017cf198fe1c53e5ba35`
- Sun why-we-build: IG `6b0a01815b40f5e5e093a866`, YT `6b0a0183a57b97ff8ff3d934`

Owner's follow-up the same day: **YouTube only.** Both YouTube posts are re-scheduled (Thu 3 Dec 13:00 UTC; Sun 6 Dec 21:00 UTC), retagged `#Shorts` + 2 topic tags, and "Tag someone" changed to "Share this" / "Subscribe". The Instagram posts stay **draft**: do not publish presenter (AI-avatar) videos to Instagram. Monday's presenter post must also come off Instagram (IG `6b0913b092da30de90f1c049`). Zernio cannot unpublish from Instagram, so the owner deletes it in the app; it stays on YouTube (`6b0913b280794fac869fd77c`).

## Midday health-advocacy series (2 Dec 2026) — scripts in `opuscar/ADVOCACY-SCRIPTS.md`
Purely educational: no statements about how LynxFlow helps, no asks or follows; LynxFlow branding only. 24–30 s, hook in the first 3 s and repeated. Music ducked 12 dB, voice ~16–18 dB over it. **All seven approved by the owner on 2 Dec → scheduled (the same post IDs, switched from draft to scheduled and verified).**

| # | Airs (ET) | Topic | Style | Voice | Folder | Zernio drafts |
|---|---|---|---|---|---|---|
| A1 | Wed 2 Dec 12 PM (17:00Z) | The best advocate is you | Swiss Motion | Roxie | `adv1-best-advocate/` | ✅ scheduled · IG `6b0f87a45974ea8bcd7c7970` · YT `6b0f87a5f1037d815dde9af8` |
| A2 | Thu 3 Dec 8 AM (13:00Z) | Know. Track. Report. | Mid-century Cartoon | Mark | `adv2-know-track-report/` | ✅ scheduled · IG only `6b0f883e3b11f75538ee58c6` |
| A3 | Thu 3 Dec 12 PM | 3, 6, 12 months vs every hour | Oscilloscope | Roxie | `adv3-every-hour/` | ✅ scheduled · IG `6b0f8be39535836b147ede97` · YT `6b0f8be553a6ea0774b46129` |
| A4 | Fri 4 Dec 12 PM | Your memory is not a medical record | Sketchnote | Mark | `adv4-timeline/` | ✅ scheduled · IG `6b0f8cf38a5a0cdeca58921d` · YT `6b0f8cf69535836b147ee133` |
| A5 | Sat 5 Dec 12 PM | Don't save everything for your next appointment | Instruction Manual | Roxie | `adv5-between-visits/` | ✅ scheduled · IG `6b0f8cf94bb46dda7739c671` · YT `6b0f8cfa8d3051031edd3b3f` |
| A6 | Sun 6 Dec 12 PM | Three things to bring to every appointment | **Pictogram Motion** (chalkboard cut rejected by owner) | Mark | `adv6-pictogram/` | ✅ scheduled · IG `6b0f9020bf9949d1a1d22ef0` · YT `6b0f90218995129add12a1fb` |
| A7 | Sun 6 Dec 4 PM (21:00Z) | Three questions before you leave | Blueprint | Roxie | `adv7-three-questions/` | ✅ scheduled · IG only `6b0f90b87eaf2272b0b1dc0e` |

A2 and A7 fill the Instagram slots of the pulled Thu/Sun presenter videos (YouTube keeps the presenters there).


## Routine

Use the **`opuscar` skill** (`.claude/skills/opuscar/`) for every video: style, ElevenLabs **v4** voice (owner's choice going forward), `vo_critique.py`, picture, mix, Zernio (`scripts/zernio_post.py status|draft|schedule`).

## Voice

Owner prefers ElevenLabs via Higgsfield over Kokoro. Cheapest: `text2speech_v2` + `variant: elevenlabs`, the whole script as one take. Check every take with [`opuscar/tools/vo_critique.py`](tools/vo_critique.py) (see CONTENT-PLAN.md, Production plan v3). Wednesday and Friday still use Kokoro voices.

## Resume checklist

1. Library: run the `lemo-opuscar` skill or `sh <skill>/scripts/setup.sh` → `LIB=/root/lemo-opuscar`; then `sh <skill>/scripts/setup.sh deps voice music` (a few minutes).
2. ffmpeg 7+: the environment setup script now installs it to `/usr/local/bin` (fresh containers only). Check `ffmpeg -version`; if it says 6.x, rerun the lines from the setup script.
3. Renders, voices, events and Higgsfield drawings are git-ignored. Rebuild a film with its `build.sh` (Wed, Fri) or the commands below. Friday's drawings: re-download by job ID from `fri-missed-doses/prompts/JOBS.md` (host `d8j0ntlcm91z4.cloudfront.net` is allowed).
4. **Tuesday** (`opuscar/tue-devices/`): voice `cd $LIB && .venv/bin/python core/tts/tts.py <P>/lines.json <P>/voices && .venv/bin/python core/tts/asr_check.py <P>/lines.json <P>/voices` → `node core/render/events.mjs <P> --size 1080x1920` → `LIB=$LIB .venv/bin/python <P>/mix.py` → `node core/render/video.mjs <P> --fps 30 --workers 3 --size 1080x1920 --out <P>/out/video.mp4` → `sh core/render/mux.sh <P>/out/video.mp4 <P>/out/mix.wav <P>/tue-devices.mp4 30 1`. Still to do: contact-sheet review, CREDITS, build.sh, `subtitles_en.srt`, poster.
5. **Saturday** (`opuscar/sat-weekly-check/`, not created yet): style **Sketchnote** (`styles/sketchnote/STYLE.md`, no image generator). Write TREATMENT.md first (3 candidate structures), then fetch the demo with `setup.sh demo sketchnote`. Female voice (Kokoro `af_heart`), ~48 words, 1080×1920, ~20 s. Script from `src/scripts.ts`:
   - "Your 60-second weekend health check."
   - "One: your average blood pressure for the week."
   - "Two: is your resting pulse going up or down?"
   - "Three: your total steps compared with last week."
   - "Four: any missed readings or doses."
   - "LynxFlow puts all four on one screen. Save this for Sunday."
   - Caption: "The 60-second weekly health check. Save this for Sunday. 🔖 #selfcare #weeklyreset #healthhabits #wellness #lynxflow"
6. Upload Tue + Sat as dated drafts (see above). Tue caption: "3 devices. 3 apps. 0 answers. LynxFlow puts it all on one timeline. Which devices do you use? 👇 #wearables #healthtech #fitnesstracker #lynxflow".

## Lessons from these four films

- Kokoro mispronounces/garbles some words; always run `asr_check.py`. "Missed doses" → "Ms. Doses": reword ("Most missed doses…"). "LynxFlow" transcribes as "Links Flow" (correct; put it in the line's `asr` field).
- Keep the voice ~10 dB over the music (Circuit Board style: 15–18 dB).
- Check every generated image for extra limbs, lettering and stray spot colour before using it (Friday's call panel had three hands).
- Vertical frame: library engines are written for 1920×1080; pass `--size 1080x1920` everywhere and re-place UI (pencil length, subtitle band, tags) for the tall frame.
- The auto-mode permission check blocks downloads over hosts the agent added itself until the owner approves in chat.


## Week of 15 Dec 2026: Instagram only (owner's new cadence, 14 Dec)

Plan and all 14 scripts: `WEEK-DEC15-PLAN.md`. Posts and IDs: `WEEK-DEC15-POSTS.json`.
- **8 AM ET:** LynxFlow story, made with the Stick-figure kit (`kit/stick.js`, `stick.html`, `stick_mix.py`).
- **7 PM ET:** provocation, made with the Pop Art kit (`kit/popkit.mjs` + `pop_engine.mjs`, `pop.html`, `pop_mix.py`).
- **YouTube:** the owner supplies these.

| Slot | Video | Style · voice | Length | Status |
|---|---|---|---|---|
| Mon 14 Dec 8 AM | AM1 The question (`d15-am-question`) | Stick figure · Mark | 20.3 s | Instagram **scheduled** `6b1f6586f09a2d1277be513d` (approved 14 Dec) |
| Mon 14 Dec 7 PM | PM1 Expensive bracelet (`d15-pm-bracelet`) | Pop Art · Roxie | 17.5 s | Instagram **scheduled** `6b1f658dfadfb567bbf70f69` (approved 14 Dec) |
| Tue 15 Dec 8 AM | AM2 Four days out of 365 (`am2-gap`) | Stick figure · Roxie | 22.3 s | Instagram **scheduled** `6b1f6e02edea724f23fa019d` (approved 14 Dec) |
| Tue 15 Dec 7 PM | PM2 Hope is not a plan (`pm2-hope`) | Pop Art · Mark | 17.1 s | Instagram **scheduled** `6b1f6e256a2c34181e572049` (approved 14 Dec) |
| Wed 16 Dec 8 AM | AM3 Let the readings walk (`am3-chain`) | Stick figure · Mark | 19.5 s | Instagram **scheduled** `6b1f6e08cb8e374387c765bf` (approved 14 Dec) |
| Wed 16 Dec 7 PM | PM3 Now hiring: you (`pm3-secretary`) | Pop Art · Roxie | 18.8 s | Instagram **scheduled** `6b1f6e2c8a064035ad20c53b` (approved 14 Dec) |
| Thu 17 Dec 8 AM | AM4 Three steps (`am4-steps`) | Stick figure · Roxie | 21.8 s | Instagram **scheduled** `6b1f6e0ed0f5e19f3c2bb1f0` (approved 14 Dec) |
| Thu 17 Dec 7 PM | PM4 Nobody had the dots (`pm4-dots`) | Pop Art · Mark | 16.1 s | Instagram **scheduled** `6b1f6e326a2c34181e57205c` (approved 14 Dec) |
| Fri 18 Dec 8 AM | AM5 For the people you love (`am5-family`) | Stick figure · Mark | 17.7 s | Instagram **scheduled** `6b1f6e136a2c34181e572001` (approved 14 Dec) |
| Fri 18 Dec 7 PM | PM5 Three arguments (`pm5-apps`) | Pop Art · Roxie | 16.2 s | Instagram **scheduled** `6b1f6e38148c881f67614281` (approved 14 Dec) |
| Sat 19 Dec 8 AM | AM6 Four devices, one place (`am6-devices`) | Stick figure · Roxie | 18.7 s | Instagram **scheduled** `6b1f6e196a2c34181e572011` (approved 14 Dec) |
| Sat 19 Dec 7 PM | PM6 Nobody is coming (`pm6-nobody`) | Pop Art · Mark | 16.4 s | Instagram **scheduled** `6b1f6e3e6a2c34181e572084` (approved 14 Dec) |
| Sun 20 Dec 8 AM | AM7 Informed, not buried (`am7-goal`) | Stick figure · Mark | 22.4 s | Instagram **scheduled** `6b1f6e1e148c881f67614228` (approved 14 Dec) |
| Sun 20 Dec 7 PM | PM7 10,000 steps (`pm7-steps`) | Pop Art · Roxie | 21.1 s | Instagram **scheduled** `6b1f6e45148c881f6761429f` (approved 14 Dec) |

Notes: AM7 `vo/words.json` and PM7's "Silence." are fixed by `tools/fix_words.py` (Whisper slips; each project's `build.sh` runs it). PM7's music drops out for the held "Silence." (`hush` event in `kit/pop_mix.py`).

### YouTube, week of 15 Dec (owner-supplied shorts, uploaded as-is; approved and scheduled 14 Dec)

| Slot (8 AM ET) | Video (owner's file) | Title | Status |
|---|---|---|---|
| Tue 15 Dec | `lynxflow_01_mildred_final.mp4` (21.9 s) | Grandma rates everything one star. Then the cuff snitched. #shorts | YouTube **scheduled** `6b1f6f188a064035ad20c6de` |
| Thu 17 Dec | `lynxflow_02_linda-the_new_karen_final.mp4` (21.9 s) | She wants to speak to her blood pressure cuff's manager #shorts | YouTube **scheduled** `6b1f6f1e8a064035ad20c6e5` |
| Sat 19 Dec | `Lynxflow_Dana_and_Dad_Final_9x16.mp4` (19.9 s) | Dad's been "fine" since 1987. Now we have receipts. #shorts | YouTube **scheduled** `6b1f6f23085b721307724fcd` |

Captions end with "LynxFlow Personal: sign up for early access at lynxflowhealth.com/personal" (the CTA on the videos' end cards). Tags: #Shorts plus two of #caregiver, #agingparents, #bloodpressure.

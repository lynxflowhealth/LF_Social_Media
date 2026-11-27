---
name: lynxflow-content-review
description: Self-improvement loop for LynxFlow Health short-form video. Pulls posted-video performance and analytics from Zernio (Instagram @lynxflowrtm, YouTube @lynxflowhealth), compares what worked by hook, pillar, format, voice, length and posting time, logs the results, and updates the content plan and next week's scripts. Use for "how are our videos doing", "weekly content review", "what should we post next week", "analyze our shorts", "improve our content", or before writing a new week of LynxFlow scripts.
---

# LynxFlow content review (self-improvement loop)

Goal: every week's shorts should be better than last week's, based on evidence from the posted videos, not guesses.

**Hard rule: this skill never publishes, schedules or edits posts.** It only reads data and writes recommendations. Posting is covered by the approval rule in `CLAUDE.md` / `CONTENT-PLAN.md`.

## 1. Pull the data

```bash
python3 .claude/skills/lynxflow-content-review/scripts/zernio_pull.py content/snapshots/$(date -u +%F).json
```

- Writes a snapshot: accounts, follower counts, per-post analytics, daily metrics, best posting times, scheduled posts and drafts, plus a flattened `table` of per-post metrics.
- Access: in a cloud session the proxy injects the saved Zernio key for `mcp.zernio.com`. Elsewhere, set `ZERNIO_API_KEY`, or use the Zernio plugin tools (`analytics_get_analytics`, `accounts_get_follower_stats`, `analytics_get_best_time_to_post`, `analytics_get_post_timeline`, `comments_get_inbox_post_comments`) directly.
- If it fails with 401/403, the key is missing or expired: say so and stop. Never invent numbers.
- For any post with real traffic, also pull `analytics_get_post_timeline` (how views grew) and its comments: comments say *why*, metrics only say *what*.

## 2. Join performance to what we made

Match each posted video to its script in `src/scripts.ts` (by day, hook text or post caption) and record its attributes:

| Attribute | Where it comes from |
|---|---|
| Pillar (myth-buster, demo, caregiver…) | `scripts.ts` `pillar` |
| Hook (first line) | `scripts.ts` `hook` |
| Format | presenter (`PresenterShort`) or motion graphics (`DailyShort`) |
| Voice + gender | `CONTENT-PLAN.md` production table |
| Length (s), word count | rendered file / script |
| Posted day + hour (ET), platform | Zernio |
| Music mood, tempo, voice/music level | `src/timeline.json` / `src/presenter-timeline.json` and `out/*-audiocheck.txt` (from `scripts/audio_check.py`) |
| Owner's music rating (1–5 + note) | given at approval time, recorded in `content/performance-log.md` |

## 3. Score each video

Use the metrics that matter for Shorts/Reels, in this order:

1. **Hold:** average watch time ÷ length (`watch_ratio`), skip rate, completion rate. Did the hook work?
2. **Reach:** views and reach relative to that account's median.
3. **Action:** saves + shares (strongest signal), then comments, likes and follows per 100 views.

Judge only videos at least 72 hours old (or note that numbers are still settling). Compare within a platform, not across platforms.

## 4. Find patterns, carefully

- Group by each attribute (pillar, format, voice gender, length bucket, hook style, posting slot) and compare medians.
- **Small-sample honesty:** with fewer than ~3 videos per group, call it a *signal to test*, not a finding. Say how many videos each conclusion rests on.
- Look for the best and worst video of the week and say concretely why (hook clarity, first 2 seconds, length, topic, CTA).
- Check the comments for questions or objections that could become next week's topics.
- **Music:** compare hold and skip rate by music mood and tempo, and against the owner's music ratings. Adjust the default levels in `src/MusicBed.tsx` (keep `scripts/audio_check.py` in sync) or the mood/tempo choices only when the evidence points the same way. Consider a with/without-music experiment once there are enough posts.

## 5. Write it down

1. Append a dated entry to `content/performance-log.md`: table of posts and metrics, then 3–5 learnings, each with its evidence and sample size.
2. Update the **Learnings** section of `CONTENT-PLAN.md`: keep it to the current best rules. Replace or retire rules the data no longer supports.
3. Propose next week's changes as **one or two deliberate experiments** (e.g. "hook as a question vs a statement", "presenter vs motion graphics on the same pillar"), keeping everything else the same so the result is readable.
4. If asked, draft next week's scripts in `src/scripts.ts` applying the learnings. Respect the standing rules in `CONTENT-PLAN.md` (~20s, 45–50 words, faster delivery, logo, approved models).

## 6. Report

A short summary for the owner: what was posted, the top and bottom video with numbers, what we learned (with confidence), what changes next week, and any posts waiting on their approval. Offer to publish it as a page if they want to share it.

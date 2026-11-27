"""Align a single-take voiceover to its script without a speech model.

Finds speech segments between pauses (ffmpeg silencedetect), then matches the
script's phrases (split at punctuation) to those segments with dynamic
programming, so caption timing follows the real delivery.

usage: python3 scripts/align.py AUDIO SCRIPT_ID OUT_CAPTIONS_JSON OUT_LINES_JSON
"""
import json, re, subprocess, sys

audio, script_id, out_caps, out_lines = sys.argv[1:5]

# Script lines (one per caption page) come from src/scripts.ts via node.
lines = json.loads(subprocess.check_output(
    ["node", "--experimental-strip-types", "-e",
     f'import("./src/scripts.ts").then(m=>console.log(JSON.stringify(m.scripts.find(s=>s.id==="{script_id}").lines.map(l=>l.text))))'],
    stderr=subprocess.DEVNULL).decode())

dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]))
log = subprocess.run(["ffmpeg", "-i", audio, "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
segs, cur = [], 0.0
for s, e in zip(starts, ends):
    if s - cur > 0.05:
        segs.append((cur, s))
    cur = e
if dur - cur > 0.1:
    segs.append((cur, dur))

# Phrases: split each line at , . ? ! … so pauses can land between them.
phrases = []  # (line_index, [words])
for li, text in enumerate(lines):
    for chunk in re.split(r"(?<=[,.?!…])\s+", text.strip()):
        if chunk:
            phrases.append((li, chunk.split()))

def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w:
        return 1  # numbers etc.
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def weight(ws):
    # Spoken length ~ syllables, plus a little for each word boundary.
    return sum(syl(w) + 0.35 for w in ws)


W = [weight(p[1]) for p in phrases]
n, m = len(phrases), len(segs)
k = sum(b - a for a, b in segs) / sum(W)
INF = float("inf")
# Monotonic alignment: each step maps 1 phrase to 1+ segments, or 1+ phrases to 1 segment.
dp = [[INF] * (m + 1) for _ in range(n + 1)]
back = [[None] * (m + 1) for _ in range(n + 1)]
dp[0][0] = 0
for i in range(n + 1):
    for j in range(m + 1):
        if dp[i][j] == INF:
            continue
        moves = [(i + a, j + 1) for a in range(1, n - i + 1)] + [(i + 1, j + b) for b in range(2, m - j + 1)]
        for ni, nj in moves:
            if ni > n or nj > m:
                continue
            span = segs[nj - 1][1] - segs[j][0]
            c = dp[i][j] + (span - k * sum(W[i:ni])) ** 2
            if c < dp[ni][nj]:
                dp[ni][nj], back[ni][nj] = c, (i, j)
if dp[n][m] == INF:
    sys.exit(f"cannot align {n} phrases to {m} segments")
bounds, i, j = [], n, m
while (i, j) != (0, 0):
    pi, pj = back[i][j]
    bounds.append((pi, i, (segs[pj][0], segs[j - 1][1])))
    i, j = pi, pj
bounds.reverse()

caps, line_times = [], {}
for p, i, (a, b) in bounds:
    words = [(li, w) for li, ws in phrases[p:i] for w in ws]
    tw = sum(weight([w]) for _, w in words)
    t = a
    for idx, (li, w) in enumerate(words):
        d = (b - a) * weight([w]) / tw
        last_of_line = idx + 1 == len(words) or words[idx + 1][0] != li
        if last_of_line and i < len(phrases) and idx + 1 == len(words) and phrases[i][0] == li:
            last_of_line = False
        caps.append({"text": f" {w}", "startMs": round(t * 1000), "endMs": round((t + d) * 1000),
                     "timestampMs": round((t + d / 2) * 1000), "confidence": None,
                     "pageBreakAfter": last_of_line})
        lt = line_times.setdefault(li, [t, t + d])
        lt[1] = t + d
        t += d

json.dump(caps, open(out_caps, "w"), indent=1)
json.dump({"duration": dur, "lines": [{"t0": round(line_times[i][0], 3), "t1": round(line_times[i][1], 3), "text": lines[i]}
                                       for i in range(len(lines))]}, open(out_lines, "w"), indent=1)
for i in range(len(lines)):
    print(f"{line_times[i][0]:6.2f}-{line_times[i][1]:6.2f}  {lines[i]}")

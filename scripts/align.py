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

def weight(ws):
    return sum(len(re.sub(r"[^A-Za-z0-9]", "", w)) + 1.5 for w in ws)

W = [weight(p[1]) for p in phrases]
D = [b - a for a, b in segs]
k = sum(D) / sum(W)
n, m = len(phrases), len(segs)
INF = float("inf")
# dp[i][j]: best cost putting first i phrases into first j segments (each segment >= 1 phrase).
dp = [[INF] * (m + 1) for _ in range(n + 1)]
back = [[0] * (m + 1) for _ in range(n + 1)]
dp[0][0] = 0
for j in range(1, m + 1):
    for i in range(1, n + 1):
        for p in range(j - 1, i):
            if dp[p][j - 1] == INF:
                continue
            c = dp[p][j - 1] + (D[j - 1] - k * sum(W[p:i])) ** 2
            if c < dp[i][j]:
                dp[i][j], back[i][j] = c, p
if dp[n][m] == INF:
    sys.exit(f"cannot align {n} phrases to {m} segments")
bounds, i = [], n
for j in range(m, 0, -1):
    p = back[i][j]
    bounds.append((p, i, segs[j - 1]))
    i = p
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

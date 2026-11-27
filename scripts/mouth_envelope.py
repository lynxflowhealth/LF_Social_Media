"""Per-frame mouth openness (0-100) from a voiceover, for the cartoon lynx.

Loudness envelope at 30 fps, normalized, with a noise gate and quick-open /
slower-close smoothing so the mouth flaps like cartoon dialogue.
Writes it into the script's entry in src/timeline.json (or presenter timeline).

usage: python3 scripts/mouth_envelope.py SCRIPT_ID [--presenter]
"""
import json, sys
import numpy as np, librosa

FPS = 30
sid = sys.argv[1]
target = "src/presenter-timeline.json" if "--presenter" in sys.argv else "src/timeline.json"
data = json.load(open(target))
tl = data[sid]
y, sr = librosa.load(f"public/{tl['vo'][0]['file']}", sr=22050)
hop = sr // FPS
rms = librosa.feature.rms(y=y, frame_length=hop * 2, hop_length=hop, center=True)[0]
ref = np.percentile(rms[rms > 0], 95)
x = np.clip(rms / ref, 0, 1.2)
x = np.where(x < 0.12, 0, x)  # gate breaths and noise
out, cur = [], 0.0
for v in x:
    cur = cur + (v - cur) * (0.75 if v > cur else 0.35)  # open fast, close a bit slower
    out.append(int(round(min(1, cur) * 100)))
frames = int(round(tl["duration"] * FPS))
out = (out + [0] * frames)[:frames]
tl["mouth"] = out
json.dump(data, open(target, "w"), indent=1)
print(f"{sid}: {len(out)} frames, open {sum(v > 15 for v in out) / len(out):.0%} of the time")

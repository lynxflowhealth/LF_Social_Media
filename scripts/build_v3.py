"""Build the timeline for one single-take video (voice + optional music).

Maps each scene from the script's planned timing onto the real voiceover,
snaps scene changes to the nearest music beat when it is close, and writes the
entry into src/timeline.json (motion graphics) or src/presenter-timeline.json.

usage: python3 scripts/build_v3.py SCRIPT_ID VOICE.mp3 LINES.json CAPTIONS.json [MUSIC.mp3] [--presenter]
Paths are relative to public/.
"""
import json, subprocess, sys

args = [a for a in sys.argv[1:] if not a.startswith("--")]
presenter = "--presenter" in sys.argv
sid, voice, lines_file, captions = args[:4]
music = args[4] if len(args) > 4 else None

TAIL = 1.3  # hold on the CTA after the last word
SNAP = 0.25  # snap a scene change to a beat this close

script = json.loads(subprocess.check_output(
    ["node", "--experimental-strip-types", "-e",
     f'import("./src/scripts.ts").then(m=>console.log(JSON.stringify(m.scripts.find(s=>s.id==="{sid}"))))'],
    stderr=subprocess.DEVNULL))
al = json.load(open(f"public/{lines_file}"))
lines = al["lines"]
voice_end = lines[-1]["t1"]
duration = round(voice_end + TAIL, 2)

old = [0] + [l["t0"] for l in script["lines"]] + [script["lines"][-1]["t1"], script["durationSec"]]
new = [0] + [l["t0"] for l in lines] + [voice_end, duration]


def remap(t):
    for i in range(len(old) - 1):
        if t <= old[i + 1]:
            r = (t - old[i]) / ((old[i + 1] - old[i]) or 1)
            return new[i] + max(0, min(1, r)) * (new[i + 1] - new[i])
    return new[-1]


beats = []
tempo = None
if music:
    import librosa
    y, sr = librosa.load(f"public/{music}", sr=22050)
    t, b = librosa.beat.beat_track(y=y, sr=sr)
    tempo = float(t if not hasattr(t, "__len__") else t[0])
    beats = [round(float(x), 3) for x in librosa.frames_to_time(b, sr=sr)]


def snap(t):
    if not beats:
        return t
    nb = min(beats, key=lambda x: abs(x - t))
    return nb if abs(nb - t) <= SNAP else t


scenes = []
for sc in script["scenes"]:
    t0, t1 = snap(remap(sc["t0"])), snap(remap(sc["t1"]))
    scenes.append({"t0": round(t0, 3), "t1": round(t1, 3)})

entry = {
    "duration": duration,
    "hookEnd": round(snap(lines[1]["t0"]), 3),
    "lines": lines,
    "scenes": scenes,
    "vo": [{"file": voice, "start": 0, "duration": round(voice_end + 0.2, 3)}],
    "captions": captions,
    "itemStarts": [round(lines[i + 1]["t0"] - scenes[0]["t0"], 3) for i in range(len(lines) - 1)],
    "speech": [{"t0": l["t0"], "t1": l["t1"]} for l in lines],
}
if music:
    entry["music"] = {"file": music, "tempo": round(tempo, 1), "beats": beats}

target = "src/presenter-timeline.json" if presenter else "src/timeline.json"
data = json.load(open(target))
data[sid] = entry
json.dump(data, open(target, "w"), indent=1)
print(f"{sid}: {duration}s, tempo={entry.get('music', {}).get('tempo')}, scenes={scenes} -> {target}")

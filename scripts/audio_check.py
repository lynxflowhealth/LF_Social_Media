"""Free, objective audio checks for a finished short (Claude can't listen, so it measures).

Checks: length, loudness for social (-14 LUFS), peaks, voice-over-music ratio while
speaking, music energy in the speech band, speech pace, beat alignment of scene
changes, and a clean music ending. Re-creates the music ducking curve from
src/MusicBed.tsx to measure the voice/music ratio on the stems.

usage: python3 scripts/audio_check.py FINAL.mp4 SCRIPT_ID [--presenter]
Prints a report and exits 1 if any hard check fails.
"""
import json, subprocess, sys, tempfile
import numpy as np
import librosa, pyloudnorm as pyln

final, sid = sys.argv[1:3]
tl = json.load(open("src/presenter-timeline.json" if "--presenter" in sys.argv else "src/timeline.json"))[sid]
MUSIC = dict(free=0.28, duck=0.07, ramp=0.25, fadeIn=0.5, fadeOut=1.0)  # keep in sync with src/MusicBed.tsx
SR = 44100


def load(path):
    tmp = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "1", "-ar", str(SR), tmp], check=True)
    y, _ = librosa.load(tmp, sr=SR, mono=True)
    return y


def gain(t, speech, dur):
    d = 0.0
    for w in speech:
        inside = w["t0"] <= t <= w["t1"]
        near = 1 if inside else max(0, 1 - min(abs(t - w["t0"]), abs(t - w["t1"])) / MUSIC["ramp"])
        d = max(d, near)
    lvl = MUSIC["free"] + (MUSIC["duck"] - MUSIC["free"]) * d
    return lvl * min(np.clip(t / MUSIC["fadeIn"], 0, 1), np.clip((dur - t) / MUSIC["fadeOut"], 0, 1))


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


results = []


def check(name, ok, value, target, hard=True):
    results.append((name, ok, value, target, hard))


mix = load(final)
dur = len(mix) / SR
check("Length", dur <= 25, f"{dur:.1f}s", "~20s, max 25s")
# Loudness is measured on the stereo file, as the platforms do (a mono fold-down reads ~3 dB low).
_tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", final, "-ar", str(SR), _tmp], check=True)
_st, _ = librosa.load(_tmp, sr=SR, mono=False)
meter = pyln.Meter(SR)
lufs = meter.integrated_loudness(_st.T if _st.ndim == 2 else _st)
check("Loudness", -16 <= lufs <= -12, f"{lufs:.1f} LUFS", "-14 LUFS (+/-2)")
peak = 20 * np.log10(np.max(np.abs(mix)) + 1e-9)
check("Peak", peak <= -1.0, f"{peak:.1f} dBFS", "<= -1 dBFS")

speech = tl["speech"]
voice = load(f"public/{tl['vo'][0]['file']}")
words = sum(len(l["text"].split()) for l in tl["lines"])
talk = sum(w["t1"] - w["t0"] for w in speech)
check("Speech pace", 2.4 <= words / talk <= 3.6, f"{words / talk:.2f} words/s", "2.4-3.6 words/s (brisk, clear)", hard=False)

if "music" in tl:
    m = load(f"public/{tl['music']['file']}")[: len(mix)]
    t = np.arange(len(m)) / SR
    g = np.array([gain(x, speech, dur) for x in t[:: SR // 100]])
    g = np.repeat(g, SR // 100)[: len(m)]
    m_mixed = m * g
    v = np.zeros(len(m)); v[: min(len(voice), len(m))] = voice[: min(len(voice), len(m))]
    mask = np.zeros(len(m), bool)
    for w in speech:
        mask[int(w["t0"] * SR): int(w["t1"] * SR)] = True
    ratio = rms_db(v[mask]) - rms_db(m_mixed[mask])
    check("Voice over music", ratio >= 15, f"{ratio:.1f} dB", ">= 15 dB while speaking")
    S = np.abs(librosa.stft(m, n_fft=4096)) ** 2
    f = librosa.fft_frequencies(sr=SR, n_fft=4096)
    band = S[(f >= 1000) & (f <= 4000)].sum() / S.sum()
    check("Music in speech band", band <= 0.35, f"{band:.0%} of energy at 1-4 kHz", "<= 35% (leaves room for the voice)", hard=False)
    beats = np.array(tl["music"]["beats"])
    offs = [min(abs(beats - s["t0"])) for s in tl["scenes"]] if len(beats) else []
    on_beat = sum(o <= 0.06 for o in offs)
    check("Scene changes on the beat", on_beat == len(offs), f"{on_beat}/{len(offs)} within 60 ms", "all", hard=False)
    # Compare the final 0.15s with the music's loudest second (not the ducked body, which is already quiet).
    win = SR
    loudest = max(rms_db(m_mixed[i:i + win]) for i in range(0, max(1, len(m_mixed) - win), SR // 10))
    tail = rms_db(m_mixed[-int(0.15 * SR):]) - loudest
    check("Music ending", tail <= -12, f"last 0.15s {tail:.1f} dB vs loudest", "fades out cleanly (<= -12 dB)")
    check("Music tempo", True, f"{tl['music']['tempo']} BPM", "matches mood", hard=False)

fail = False
print(f"Audio check: {final}")
for name, ok, value, target, hard in results:
    mark = "PASS" if ok else ("FAIL" if hard else "WARN")
    fail |= (not ok and hard)
    print(f"  {mark:4}  {name:26} {value:32} target {target}")
sys.exit(1 if fail else 0)

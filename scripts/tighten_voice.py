"""Tighten a single-take voiceover for ~20s shorts.

1. Trim silence at the start and end.
2. Cap every pause inside the take at MAX_PAUSE seconds.
3. If it is still longer than TARGET, speed it up (pitch-preserving atempo), at most MAX_SPEEDUP.

usage: python3 scripts/tighten_voice.py IN.mp3 OUT.mp3
"""
import subprocess, sys

TARGET = 20.0
MAX_SPEEDUP = 1.15
MAX_PAUSE = 0.3

src, dst = sys.argv[1:3]


def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))


edge = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05"
mid = f"silenceremove=stop_periods=-1:stop_duration={MAX_PAUSE + 0.05}:stop_threshold=-38dB:stop_silence={MAX_PAUSE}"
tmp = dst + ".tmp.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", f"{edge},areverse,{edge},areverse,{mid}", "-ar", "44100", tmp], check=True)
d = dur(tmp)
speed = min(MAX_SPEEDUP, d / TARGET) if d > TARGET else 1.0
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={speed:.4f}", "-ar", "44100", "-b:a", "192k", dst], check=True)
subprocess.run(["rm", "-f", tmp])
print(f"{src}: {dur(src):.2f}s -> pauses capped {d:.2f}s -> x{speed:.3f} -> {dur(dst):.2f}s")

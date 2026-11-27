"""Bring a rendered short to -14 LUFS (Instagram/YouTube level) with peaks <= -1.5 dBFS.

Measures loudness, applies the exact gain needed, then a transparent limiter.
usage: python3 scripts/normalize.py IN.mp4 OUT.mp4
"""
import json, re, subprocess, sys

src, dst = sys.argv[1:3]
TARGET = -14.0
for attempt in range(2):
    log = subprocess.run(["ffmpeg", "-i", src, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", log)[-1])
    gain = TARGET - lufs
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=disabled",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", dst], check=True)
    out = subprocess.run(["ffmpeg", "-i", dst, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    got = float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", out)[-1])
    print(f"{src}: {lufs:.1f} LUFS +{gain:.1f} dB -> {got:.1f} LUFS")
    if abs(got - TARGET) <= 1.0:
        break
    src_gain_fix = TARGET - got  # limiter ate some level; nudge and retry from the original
    TARGET += src_gain_fix * 0.8

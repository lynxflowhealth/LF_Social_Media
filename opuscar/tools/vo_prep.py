#!/usr/bin/env python3
"""vo_prep.py: tighten a fixed take and write the timing files the picture and mix read.

Caps every pause between script lines at --gap seconds (cut from the middle of the silence),
then transcribes the result and writes vo/timing.json ({id: {t, d}} in film time, offset added)
and vo/words.json ([[word, t0, t1], ...] in film time).
usage: vo_prep.py TAKE CRITIQUE LINES OUTWAV VODIR [--gap 0.55] [--offset 0.15] [--alias ...]
"""
import argparse, json, subprocess, sys, os
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser()
for x in ('take', 'critique', 'lines', 'out', 'vodir'): ap.add_argument(x)
ap.add_argument('--gap', type=float, default=0.55); ap.add_argument('--offset', type=float, default=0.15)
ap.add_argument('--alias', default='')
a = ap.parse_args()
x, sr = sf.read(a.take, always_2d=True)
L = json.load(open(a.critique))['lines']
keep = []; pos = 0
for i, l in enumerate(L[:-1]):
    e, s2 = l['end'], L[i + 1]['start']
    if s2 - e > a.gap and l['end'] > l['start']:
        cut0 = e + a.gap / 2; cut1 = s2 - a.gap / 2
        keep.append((pos, int(cut0 * sr))); pos = int(cut1 * sr)
keep.append((pos, len(x)))
fade = int(0.01 * sr)
parts = []
for s0, s1 in keep:
    seg = x[s0:s1].copy()
    if len(seg) > 2 * fade:
        r = np.linspace(0, 1, fade)[:, None]; seg[:fade] *= r; seg[-fade:] *= r[::-1]
    parts.append(seg)
y = np.concatenate(parts); sf.write(a.out, y, sr)
print(f'{a.take}: {len(x)/sr:.2f} s -> {len(y)/sr:.2f} s')
crit = a.out.rsplit('.', 1)[0] + '_critique.json'
here = os.path.dirname(os.path.abspath(__file__))
cmd = [sys.executable, os.path.join(here, 'vo_critique.py'), a.out, a.lines, crit, '--offset', str(a.offset)]
if a.alias: cmd += ['--alias', a.alias]
subprocess.run(cmd)
C = json.load(open(crit))
from faster_whisper import WhisperModel
segs, _ = WhisperModel('base.en', device='cpu', compute_type='int8').transcribe(a.out, word_timestamps=True)
WJ = [[w.word.strip(), round(w.start + a.offset, 2), round(w.end + a.offset, 2)] for s in segs for w in s.words]
json.dump(WJ, open(os.path.join(a.vodir, 'words.json'), 'w'))
TM = {l['id']: {'t': round(l['film_start'], 2), 'd': round(l['film_end'] - l['film_start'], 2)} for l in C['lines']}
ks = list(TM)
for i, k in enumerate(ks):   # a short line the aligner only half-matched: stretch it to the next line (or the last word)
    end = TM[ks[i + 1]]['t'] - 0.08 if i + 1 < len(ks) else WJ[-1][2]
    if TM[k]['d'] < 0.5: TM[k]['d'] = round(max(0.5, end - TM[k]['t']), 2)
json.dump(TM, open(os.path.join(a.vodir, 'timing.json'), 'w'))

#!/usr/bin/env python3
"""vo_prep.py: tighten a fixed take and write the timing files the picture and mix read.

Caps every pause between script lines at about --gap seconds, cutting only inside real silence (found from the audio),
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
# Where to cut is decided from the audio, not the aligner: its line ends are often early (it misses the decay and
# final consonants, e.g. "Washington", "procedure", "expensive"), and cutting from them chopped words (Dec 2026).
# For each pause: find the real end of sound after the line and the real onset of the next line (10 ms frames above
# -45 dB re the take's peak), keep 0.22 s after the sound and 0.16 s before the onset, and only remove what lies
# strictly inside that silence. Anything audible in a removed span is reported and the cut is skipped.
mono = x.mean(1); FR = int(0.01 * sr); nf = len(mono) // FR
rmsf = np.sqrt(np.mean(mono[:nf * FR].reshape(nf, FR) ** 2, 1)); thr = np.abs(mono).max() * 10 ** (-45 / 20)
loud = rmsf > thr
TAIL, HEAD = max(0.22, a.gap * 0.55), max(0.16, a.gap * 0.45)
keep = []; pos = 0; removed = 0.0
for i, l in enumerate(L[:-1]):
    e, s2 = l['end'], L[i + 1]['start']
    f0, f1 = max(0, int((e - 0.15) / 0.01)), min(nf - 1, int((s2 + 0.15) / 0.01))
    if f1 <= f0: continue
    # end of sound: last loud frame reached from the line end before a 120 ms run of quiet frames
    k = int(e / 0.01); q = 0; tail = k
    while k < f1 and q < 12:
        if loud[k]: tail = k + 1; q = 0
        else: q += 1
        k += 1
    # onset of the next line: first loud frame after the tail that starts 30 ms of sound
    k = tail + 12; onset = None
    while k < f1 + 15 and k < nf - 3:
        if loud[k] and loud[k + 1] and loud[k + 2]: onset = k; break
        k += 1
    if onset is None: continue
    t_end, t_on = tail * 0.01, onset * 0.01
    cut0, cut1 = t_end + TAIL, t_on - HEAD
    if cut1 - cut0 < 0.05: continue
    seg = loud[int(cut0 / 0.01):int(cut1 / 0.01)]
    if seg.any(): print(f'  skip cut after {l["id"]}: sound inside {cut0:.2f}-{cut1:.2f}'); continue
    keep.append((pos, int(cut0 * sr))); pos = int(cut1 * sr); removed += cut1 - cut0
    print(f'  {l["id"]}: sound ends {t_end:.2f} (aligner said {e:.2f}), next starts {t_on:.2f}; pause {t_on - t_end:.2f} -> {TAIL + HEAD:.2f} s')
keep.append((pos, len(x)))
fade = int(0.02 * sr)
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

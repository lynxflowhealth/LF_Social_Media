#!/usr/bin/env python3
"""vo_critique.py: a local (non-Higgsfield) check of a voiceover take against its script.

For each script line it finds the spoken words (faster-whisper word timings), then reports:
  - where the line starts and ends in the take, and the gap before the next line
  - pace (words per second) and whether it is in range
  - loudness of the line (RMS dBFS) and how far it sits from the take's median line loudness
  - transcription accuracy (word match against the script, with sound-alikes allowed via --alias)
and for the whole take: integrated loudness (LUFS), true peak, length, long pauses, stray sound after the last word.
Writes a JSON of the line spans (for placing captions and picture cues) and exits non-zero if anything is flagged.

usage: python vo_critique.py TAKE.mp3 LINES.json OUT.json [--offset 0.15] [--alias "linksflow=lynxflow,links flow=lynxflow"]
LINES.json = [{"id": "l1", "text": "..."}, ...]   (the on-screen spelling; the voice text may differ)
Pace range: 3.0–6.0 syllables/s (natural speech), checked on lines of 5+ syllables. Fix flags with vo_fix.py. Loudness: each line within ±3 dB of the median. Gaps: 0.25–1.4 s between lines.
Run it with the Lemo-Opuscar venv (faster-whisper): $LIB/.venv/bin/python vo_critique.py ...
Run it twice: on the raw take (fix pace with a local atempo on one line, trim tails) and on the finished film (offset 0)
to confirm every word still reads over the music. On a finished film the 'stray sound' flag only means the score rings on.
"""
import argparse, json, re, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('take'); ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--offset', type=float, default=0.0, help='where the take starts in the film (s)')
ap.add_argument('--alias', default='linksflow=lynxflow,links flow=lynxflow,link\'s flow=lynxflow')
ap.add_argument('--model', default='base.en')
a = ap.parse_args()

norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace('-', ' '))
ALIAS = [tuple(x.split('=')) for x in a.alias.split(',') if '=' in x]
NUM = {'3': 'three', '0': 'zero', '1': 'one', '2': 'two', '4': 'four', '60': 'sixty'}
_O = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_T = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def n2w(n):
    if n < 20: return _O[n]
    if n < 100: return _T[n // 10] + ('' if n % 10 == 0 else ' ' + _O[n % 10])
    if n < 1000: return _O[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + n2w(n % 100))
    return n2w(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + n2w(n % 1000))
_ORD = {'one': 'first', 'two': 'second', 'three': 'third', 'five': 'fifth', 'eight': 'eighth', 'nine': 'ninth', 'twelve': 'twelfth'}
def spell(m):
    dol, num, cents, suf = m.group(1), m.group(2).replace(',', ''), m.group(3), (m.group(4) or '').lower()
    w = n2w(int(num))
    if suf in ('st', 'nd', 'rd', 'th'):
        a, _, b = w.rpartition(' '); b = _ORD.get(b, b[:-1] + 'ieth' if b.endswith('y') else b + 'th'); w = (a + ' ' + b).strip()
    if dol: w += ' dollars' + (' and ' + n2w(int(cents)) + ' cents' if cents else '')
    elif cents: w += ' point ' + ' '.join(_O[int(c)] for c in cents)
    return ' ' + w + ' '
def canon(s):
    s = re.sub(r'(\$)?(\d[\d,]*)(?:\.(\d+))?(st|nd|rd|th)?', spell, s)
    s = ' ' + norm(s) + ' '
    for src, dst in ALIAS: s = s.replace(' ' + norm(src) + ' ', ' ' + norm(dst) + ' ')
    return [NUM.get(w, w) for w in s.split()]

lines = json.load(open(a.lines))
from faster_whisper import WhisperModel
segs, _ = WhisperModel(a.model, device='cpu', compute_type='int8').transcribe(a.take, word_timestamps=True)
words = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
heard = []
for w, s, e in words:
    for c in canon(w): heard.append([c, s, e])
# merge sound-alike pairs across word boundaries ("links" + "flow" -> "lynxflow")
for src, dst in ALIAS:
    parts = norm(src).split()
    if len(parts) < 2: continue
    i = 0
    while i + len(parts) <= len(heard):
        if [h[0] for h in heard[i:i + len(parts)]] == parts: heard[i:i + len(parts)] = [[norm(dst), heard[i][1], heard[i + len(parts) - 1][2]]]
        i += 1
def syl(wd):
    wd = norm(wd)
    if not wd: return 0
    if wd.isdigit(): wd = NUM.get(wd, wd)
    n = len(re.findall(r'[aeiouy]+', wd)); n -= wd.endswith('e') and not wd.endswith(('le', 'ee')) and n > 1
    return max(1, n)

# audio
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.take, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64); SR = 48000; dur = len(x) / SR
eb = subprocess.run(['ffmpeg', '-v', 'info', '-i', a.take, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", eb)[-1]); TP = float(re.findall(r"Peak:\s+(-?[0-9.]+) dBFS", eb)[-1])
rmsdb = lambda s, e: 20 * np.log10(np.sqrt(np.mean(x[int(s * SR):max(int(s * SR) + 1, int(e * SR))] ** 2)) + 1e-12)

# align script words to heard words in order (greedy with lookahead)
out, flags, k = [], [], 0
for L in lines:
    want = canon(L['text']); got, start, end, i = [], None, None, k
    for wv in want:
        j = next((j for j in range(i, min(i + 6, len(heard))) if heard[j][0] == wv), None)
        if j is None: continue
        got.append(wv); start = heard[j][1] if start is None else start; end = heard[j][2]; i = j + 1
    k = i
    acc = len(got) / max(1, len(want))
    if start is None: flags.append(f"{L['id']}: not found in the take"); continue
    n = len(want); span = max(0.01, end - start); wps = n / span; sps = sum(syl(w) for w in want) / span
    out.append({'id': L['id'], 'text': L['text'], 'start': round(start, 3), 'end': round(end, 3), 'film_start': round(start + a.offset, 3), 'film_end': round(end + a.offset, 3),
                'words': n, 'wps': round(wps, 2), 'sps': round(sps, 2), 'rms_db': round(rmsdb(start, end), 1), 'match': round(acc, 2)})
med = float(np.median([o['rms_db'] for o in out])) if out else 0
print(f"take {a.take}: {dur:.2f} s, {I:.1f} LUFS integrated, true peak {TP:.1f} dBFS, {len(words)} words heard")
print(f"{'line':4} {'start':>6} {'end':>6} {'gap':>5} {'syl/s':>5} {'dB':>6} {'Δ':>5} {'match':>5}  text")
for n_, o in enumerate(out):
    nxt = out[n_ + 1]['start'] if n_ + 1 < len(out) else None
    gap = (nxt - o['end']) if nxt is not None else None; o['gap_after'] = None if gap is None else round(gap, 2)
    d = o['rms_db'] - med
    f = []
    if sum(syl(w) for w in canon(o['text'])) >= 5 and not 3.0 <= o['sps'] <= 6.0: f.append('pace')   # short lines are too short to time
    if abs(d) > 3: f.append('level')
    if o['match'] < 0.9: f.append('words')
    if gap is not None and not 0.25 <= gap <= 1.4: f.append('gap')
    if f: flags.append(f"{o['id']}: {', '.join(f)}")
    print(f"{o['id']:4} {o['start']:6.2f} {o['end']:6.2f} {'' if gap is None else f'{gap:5.2f}':>5} {o['sps']:5.2f} {o['rms_db']:6.1f} {d:+5.1f} {o['match']:5.2f}  {o['text']}{'   ⚠ ' + ', '.join(f) if f else ''}")
if out:
    tail = dur - out[-1]['end']
    tail_db = rmsdb(out[-1]['end'] + 0.05, dur) if tail > 0.1 else -120
    if tail > 0.15 and tail_db > med - 25: flags.append(f"stray sound after the last word ({tail:.2f} s at {tail_db:.0f} dB): trim it")
    print(f"after the last word: {tail:.2f} s at {tail_db:.0f} dB")
json.dump({'take': a.take, 'offset': a.offset, 'duration': round(dur, 3), 'lufs': I, 'true_peak': TP, 'lines': out, 'flags': flags}, open(a.out, 'w'), indent=1)
print('flags:', flags if flags else 'none')
sys.exit(1 if flags else 0)

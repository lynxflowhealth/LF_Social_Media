#!/usr/bin/env python3
"""anchor_check.py: after re-transcribing a take, check every at('word', n) anchor in film.js still lands on the same
spoken word. Compares the word's position in the old words.json (from git, or a file) with the new one by aligning
the two word lists; flags anchors that are missing or now land on a different word.
usage: anchor_check.py PROJECT_DIR [OLD_WORDS_JSON]   (default: git HEAD version)"""
import json, re, subprocess, sys, os, difflib
P = sys.argv[1].rstrip('/')
norm = lambda w: re.sub(r'[^a-z0-9$]', '', w.lower())
new = json.load(open(os.path.join(P, 'vo', 'words.json')))
if len(sys.argv) > 2: old = json.load(open(sys.argv[2]))
else: old = json.loads(subprocess.run(['git', 'show', 'HEAD:opuscar/' + os.path.basename(P) + '/vo/words.json'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(P))).stdout)
src = open(os.path.join(P, 'film.js')).read()
calls = sorted(set(re.findall(r"(?:\bat|\bat_|\bword)\(\s*'([^']+)'(?:,\s*(\d+))?\)", src)))
on, nn = [norm(w[0]) for w in old], [norm(w[0]) for w in new]
sm = difflib.SequenceMatcher(None, on, nn, autojunk=False); o2n = {}
for a, b, size in sm.get_matching_blocks():
    for k in range(size): o2n[a + k] = b + k
def find(lst, w, n):
    hits = [i for i, x in enumerate(lst) if x == norm(w)]
    return hits[n - 1] if len(hits) >= n else None
bad = 0
for w, n in calls:
    n = int(n or 1); io, inn = find(on, w, n), find(nn, w, n)
    if inn is None: print(f'  MISSING  at({w!r},{n}) — not in the new transcript'); bad += 1; continue
    if io is None: continue
    exp = o2n.get(io)
    if exp is not None and exp != inn:
        print(f'  MOVED    at({w!r},{n}): was "{" ".join(x[0] for x in old[max(0,io-2):io+3])}" now "{" ".join(x[0] for x in new[max(0,inn-2):inn+3])}"'); bad += 1
print(f'{os.path.basename(P)}: {len(calls)} anchors, {bad} problems')
sys.exit(1 if bad else 0)

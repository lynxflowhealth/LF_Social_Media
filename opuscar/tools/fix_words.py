"""fix_words.py <project> <id>: known Whisper slips in vo/words.json, fixed by hand after checking the audio.
am7-goal: Whisper hallucinated "Not buried." twice more as zero-length words after the real one (one burst, 19.3-20.1 s)."""
import json, sys, os
p, k = sys.argv[1], sys.argv[2]
f = os.path.join(p, 'vo', 'words.json'); w = json.load(open(f))
if k == 'am7':
    while len(w) >= 4 and [x[0] for x in w[-4:]] == ['Not', 'buried.', 'Not', 'buried.']: w = w[:-2]
    w[-2] = ['Not', 19.35, 19.62]; w[-1] = ['buried.', 19.62, 20.1]
json.dump(w, open(f, 'w')); print(k, 'fixed:', ' '.join(x[0] for x in w[-4:]), w[-1])

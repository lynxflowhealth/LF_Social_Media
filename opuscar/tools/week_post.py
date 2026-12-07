#!/usr/bin/env python3
"""week_post.py: draft (or, after the owner's approval, schedule) one video from WEEK-DEC7-POSTS.json and record its Zernio IDs.
  python3 tools/week_post.py draft 1          # upload w01's MP4, create the Instagram + YouTube drafts at its slot
  python3 tools/week_post.py redraft 1        # after a re-render: delete video 1's drafts and draft the new MP4
  python3 tools/week_post.py schedule 1       # ONLY after the owner approves video 1: switch its drafts to scheduled
  python3 tools/week_post.py comment 1        # after video 1 is live: post the sources comment on both posts
"""
import subprocess
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(ROOT, '.claude', 'skills', 'opuscar', 'scripts'))
sys.path.insert(0, os.path.join(ROOT, '.claude', 'skills', 'lynxflow-content-review', 'scripts'))
import zernio_post as P, zernio_pull as Z  # noqa
F = os.path.join(HERE, '..', 'WEEK-DEC7-POSTS.json')
cmd, n = sys.argv[1], int(sys.argv[2]); D = json.load(open(F)); v = next(x for x in D if x['n'] == n)
P.init()
if cmd == 'redraft':   # replace a video's drafts with its re-rendered MP4: delete the old drafts, then draft again
    old = [v[k] for k in ('ig_id', 'yt_id') if v.get(k)]
    if old: print('deleting', old, P.delete(old) if hasattr(P, 'delete') else subprocess.run([sys.executable, os.path.join(ROOT, '.claude', 'skills', 'opuscar', 'scripts', 'zernio_post.py'), 'delete'] + old, capture_output=True, text=True).stdout)
    v['ig_id'] = v['yt_id'] = None; cmd = 'draft'
if cmd == 'draft':
    import io, contextlib
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        P.post('draft', os.path.join(HERE, '..', v['project'], v['project'] + '.mp4'), v['at'], v['ig_caption'], v['title'],
               {'instagram': v['ig_tags'], 'youtube': v['yt_tags']}, None, v['yt_caption'])
    out = buf.getvalue(); print(out)
    for plat in ('instagram', 'youtube'):
        m = re.search(plat + r'\s+(\w+) (\w+)', out)
        if m: v[{'instagram': 'ig_id', 'youtube': 'yt_id'}[plat]] = m.group(1)
    v['status'] = 'draft'
elif cmd == 'schedule':
    for k in ('ig_id', 'yt_id'):
        r = Z.tool('call_tool', {'name': 'posts_update_post', 'arguments': {'post_id': v[k], 'is_draft': False, 'scheduled_for': v['at']}})
        print(k, P.get(v[k]))
    v['status'] = 'scheduled'
elif cmd == 'comment':
    for k in ('ig_id', 'yt_id'):
        print(k, Z.tool('comments_reply_to_inbox_post', {'post_id': v[k], 'message': v['comment']}))
    v['status'] = 'live+comment'
json.dump(D, open(F, 'w'), indent=1, ensure_ascii=False)

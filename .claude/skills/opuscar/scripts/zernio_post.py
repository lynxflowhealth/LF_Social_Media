#!/usr/bin/env python3
"""zernio_post.py: upload a LynxFlow video to Zernio and create dated drafts, schedule an approved one, or list status.

Talks to Zernio's MCP server over HTTPS (same client as lynxflow-content-review/scripts/zernio_pull.py). In a cloud
session the network proxy injects the saved Zernio key for mcp.zernio.com (bearer "proxy-injected"); elsewhere set
ZERNIO_API_KEY.

  python3 zernio_post.py status
  (--yt-caption "..." gives YouTube its own description, e.g. with the clickable source links)
  python3 zernio_post.py draft    VIDEO.mp4 --at 2026-12-05T13:00:00Z --caption "..." --title "... #shorts"
  python3 zernio_post.py schedule VIDEO.mp4 --at 2026-12-05T13:00:00Z --caption "..." --title "... #shorts"   # ONLY after the owner approves this video
  python3 zernio_post.py delete POST_ID [POST_ID ...]                                                       # ONLY when the owner asks
  python3 zernio_post.py retag IG_POST_ID YT_POST_ID --caption "..." --ig-tags "..." --yt-tags "..."       # new hashtags on scheduled/draft posts

Hashtags are per platform (owner's rule, 28 Nov 2026): pass the caption body without tags, plus --ig-tags and --yt-tags.
  Instagram: 3-5 niche tags tied to the topic, always ending in #lynxflow (Instagram's own guidance is 3-5 relevant tags).
  YouTube:   #Shorts first, then 2 topic tags (YouTube shows the first three above the title, and ignores all tags past 15).
Never generic or off-topic tags (#funny, #fyp, #momlife). Any hashtags left at the end of --caption are stripped and replaced.

draft/schedule post to Instagram (@lynxflowrtm) and YouTube (@lynxflowhealth); --at is UTC (8:00 AM ET = 13:00Z in winter).
A draft keeps its date (posts_update scheduled_for) and stays a draft; the nightly review task reads that date.
"""
import argparse, json, os, re, subprocess, sys
from datetime import datetime, timezone
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lynxflow-content-review', 'scripts'))
import zernio_pull as Z  # noqa: E402

ACCOUNTS = {'instagram': '6b090410d409b2f3084d0203', 'youtube': '6b09049463763cb6540cab03'}


def init():
    Z.rpc("initialize", {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "lynxflow-post", "version": "1"}})
    Z.rpc("notifications/initialized", notify=True)


def upload(path):
    r = Z.tool('media_get_media_presigned_url', {'filename': os.path.basename(path), 'content_type': 'video/mp4', 'size': os.path.getsize(path)})
    code = subprocess.run(['curl', '-sS', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'PUT', '-H', 'Content-Type: video/mp4', '--upload-file', path, r['uploadUrl']],
                          capture_output=True, text=True).stdout
    if code != '200': sys.exit(f'upload failed: HTTP {code}')
    v = Z.tool('validate_media', {'url': r['publicUrl']})
    if not v.get('valid'): sys.exit(f'Zernio rejected the media: {v}')
    print('uploaded', r['publicUrl'], v.get('sizeFormatted'))
    return r['publicUrl']


def get(pid):
    g = Z.tool('posts_get', {'post_id': pid}).get('text', '')
    st = re.search(r'Status: (\w+)', g); sf = re.search(r'Scheduled for: (.+)', g); pl = re.search(r'Platforms: (\w+)', g); c = re.search(r'Content: (.+)', g)
    return {'id': pid, 'status': st and st.group(1), 'at': sf and sf.group(1)[:16], 'platform': pl and pl.group(1), 'text': c and c.group(1)[:60]}


def compose(caption, tags):
    body = re.sub(r'(\s+#\w+)+\s*$', '', caption.strip())
    return body + ('\n\n' + tags.strip() if tags and tags.strip() else '')


def post(mode, path, at, caption, title, tags, only=None, yt_caption=None):
    url = upload(path); when = datetime.fromisoformat(at.replace('Z', '+00:00'))
    for plat, acc in ACCOUNTS.items():
        if only and plat not in only: continue
        a = {'content': compose(yt_caption if (plat == 'youtube' and yt_caption) else caption, tags[plat]), 'platform': plat, 'account_id': acc, 'media_urls': url}
        if plat == 'youtube': a['title'] = title
        if mode == 'draft': a['is_draft'] = True
        else: a['schedule_minutes'] = max(5, round((when - datetime.now(timezone.utc)).total_seconds() / 60))
        t = Z.tool('posts_create', a).get('text', '')
        m = re.search(r'Post ID: (\w+)', t)
        if not m: sys.exit(f'{plat}: {t[:300]}')
        Z.tool('posts_update', {'post_id': m.group(1), 'scheduled_for': when.strftime('%Y-%m-%dT%H:%M:%SZ')})
        want = when.strftime('%Y-%m-%d %H:%M'); p = get(m.group(1))
        if p['at'] != want:                                   # Zernio sometimes drops the date on the first update: set it again
            Z.tool('posts_update', {'post_id': m.group(1), 'scheduled_for': when.strftime('%Y-%m-%dT%H:%M:%SZ')}); p = get(m.group(1))
        print(f"{plat:9} {p['id']} {p['status']} {p['at']}" + ('' if p['at'] == want else '   WARNING: date not set; fix it in Zernio'))
        if mode == 'draft' and p['status'] != 'draft': print('  WARNING: not a draft any more; check it in Zernio now')


def status():
    for st in ('scheduled', 'draft'):
        ids = re.findall(r'ID: (\w+)', Z.tool('posts_list', {'status': st, 'limit': 50}).get('text', ''))
        print(f'-- {st} ({len(ids)})')
        for pid in ids:
            p = get(pid); print(f"{p['id']} | {str(p['platform'] or '-'):9} | {str(p['at'] or '-'):16} | {p['text']}")


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['status', 'draft', 'schedule', 'delete', 'retag']); ap.add_argument('args', nargs='*')
    ap.add_argument('--at'); ap.add_argument('--caption'); ap.add_argument('--title', default='')
    ap.add_argument('--ig-tags', default=''); ap.add_argument('--yt-tags', default='#Shorts'); ap.add_argument('--only', default='', help='instagram or youtube (default: both)')
    ap.add_argument('--yt-caption', default='', help='YouTube description instead of --caption (e.g. with clickable source links)')
    o = ap.parse_args(); init()
    tags = {'instagram': o.ig_tags, 'youtube': o.yt_tags}
    if o.cmd == 'status': status()
    elif o.cmd == 'delete':
        for pid in o.args: print(pid, Z.tool('posts_delete', {'post_id': pid}))
    elif o.cmd == 'retag':
        if len(o.args) != 2 or not o.caption: sys.exit('need IG_POST_ID YT_POST_ID --caption (+ --ig-tags, --yt-tags)')
        for pid, plat in zip(o.args, ('instagram', 'youtube')):
            cap = o.yt_caption if (plat == 'youtube' and o.yt_caption) else o.caption
            print(plat, pid, Z.tool('posts_update', {'post_id': pid, 'content': compose(cap, tags[plat])}).get('text', '')[:80])
    else:
        if not (o.args and o.at and o.caption): sys.exit('need VIDEO, --at and --caption (and --title for YouTube)')
        if not o.ig_tags and o.only != 'youtube': sys.exit('need --ig-tags (3-5 niche tags ending in #lynxflow) and --yt-tags (#Shorts + 2 topic tags)')
        post(o.cmd, o.args[0], o.at, o.caption, o.title or o.caption[:90], tags, [p for p in o.only.split(',') if p], o.yt_caption or None)

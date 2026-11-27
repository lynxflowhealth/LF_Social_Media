#!/usr/bin/env python3
"""Pull LynxFlow Health post performance from Zernio into one JSON snapshot.

Talks to Zernio's MCP server over HTTPS with curl. In a cloud session the
network proxy injects the saved Zernio API key for mcp.zernio.com, so no key
is needed here (the "proxy-injected" bearer is a placeholder it overwrites).
Elsewhere, set ZERNIO_API_KEY.

usage: python3 zernio_pull.py [OUT.json]
"""
import json, os, subprocess, sys
from datetime import datetime, timezone

URL = "https://mcp.zernio.com/mcp"
KEY = os.environ.get("ZERNIO_API_KEY", "proxy-injected")
_sid = None


def rpc(method, params=None, notify=False):
    global _sid
    body = {"jsonrpc": "2.0", "method": method, "params": params or {}}
    if not notify:
        body["id"] = 1
    cmd = ["curl", "-sS", "-D", "-", URL, "-H", "Content-Type: application/json",
           "-H", "Accept: application/json, text/event-stream", "-H", f"Authorization: Bearer {KEY}",
           "-d", json.dumps(body)]
    if _sid:
        cmd += ["-H", f"Mcp-Session-Id: {_sid}"]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    # Skip any proxy "Connection Established" block: the body follows the last header block.
    blocks = out.split("\r\n\r\n")
    i = 0
    while i < len(blocks) - 1 and blocks[i].startswith("HTTP/"):
        i += 1
    head, payload = "\n".join(blocks[:i]), "\r\n\r\n".join(blocks[i:])
    for line in head.splitlines():
        if line.lower().startswith("mcp-session-id:"):
            _sid = line.split(":", 1)[1].strip()
    for line in payload.splitlines():
        if line.startswith("data: "):
            return json.loads(line[6:])
    return json.loads(payload) if payload.strip().startswith("{") else None


def tool(name, args=None):
    res = rpc("tools/call", {"name": name, "arguments": args or {}})
    if res is None or "error" in res:
        return {"error": (res or {}).get("error", "no response")}
    text = "".join(c.get("text", "") for c in res["result"].get("content", []))
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {"text": text}


def main():
    rpc("initialize", {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "lynxflow-review", "version": "1"}})
    rpc("notifications/initialized", notify=True)
    snap = {
        "pulled_at": datetime.now(timezone.utc).isoformat(),
        "accounts": tool("accounts_list"),
        "followers": tool("accounts_get_follower_stats"),
        "posts": tool("analytics_get_analytics", {"limit": 100}),
        "daily": tool("analytics_get_daily_metrics"),
        "best_times": tool("analytics_get_best_time_to_post"),
        "scheduled": tool("posts_list", {"status": "scheduled", "limit": 50}),
        "drafts": tool("posts_list", {"status": "draft", "limit": 50}),
    }
    # Flatten per-post metrics into one easy table.
    rows = []
    for p in (snap["posts"].get("posts") or []):
        a = p.get("analytics") or {}
        dur = a.get("videoDurationSeconds") or 0
        avg_watch = (a.get("igReelsAvgWatchTime") or 0) / 1000
        rows.append({
            "id": p.get("_id"), "platform": p.get("platform"), "published": p.get("publishedAt"),
            "url": p.get("platformPostUrl"), "text": (p.get("content") or "")[:120],
            "duration_s": dur, "views": a.get("views"), "reach": a.get("reach"), "likes": a.get("likes"),
            "comments": a.get("comments"), "shares": a.get("shares"), "saves": a.get("saves"),
            "follows": a.get("follows"), "engagement_rate": a.get("engagementRate"),
            "avg_watch_s": round(avg_watch, 1) if avg_watch else None,
            "watch_ratio": round(avg_watch / dur, 2) if avg_watch and dur else None,
            "skip_rate": a.get("reelsSkipRate"), "completion_rate": a.get("completionRate"),
        })
    snap["table"] = rows
    out = sys.argv[1] if len(sys.argv) > 1 else "zernio-snapshot.json"
    json.dump(snap, open(out, "w"), indent=1)
    print(f"wrote {out}: {len(rows)} posts")
    for r in rows:
        print(f"- {r['published'][:10] if r['published'] else '?'} {r['platform']:9} {r['duration_s']:>3}s views={r['views']} ER={r['engagement_rate']} watch={r['watch_ratio']} skip={r['skip_rate']} | {r['text'][:50]!r}")


if __name__ == "__main__":
    main()

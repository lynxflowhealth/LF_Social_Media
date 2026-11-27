// Re-times every video to its voiceover.
// 1. Trims leading/trailing silence from each Higgsfield clip (public/vo/<n>.mp3 -> public/vo/trim/<n>.mp3).
// 2. Lays the lines back to back (GAP seconds apart) and stretches each scene to match,
//    by mapping the original script times onto the new line boundaries.
// 3. Writes src/timeline.json (used by the compositions) and public/captions/<id>.json
//    (word-timed captions that follow the voice).
// Run: node --experimental-strip-types scripts/build-timeline.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { scripts } from "../src/scripts.ts";

const LEAD = 0.3; // silence before the first line
const GAP = 0.3; // pause between lines
const TAIL = 1.2; // hold on the CTA after the last word

mkdirSync("public/vo/trim", { recursive: true });
mkdirSync("public/captions", { recursive: true });

const trim = (n) => {
  const out = `public/vo/trim/${n}.mp3`;
  // Strip silence at the start, then reverse and strip again to remove the end.
  const f = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05";
  // Also shorten any pause inside the line to at most 0.25s (some TTS clips have 1-2s gaps).
  const mid = "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.25";
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `public/vo/${n}.mp3`, "-af", `${f},areverse,${f},areverse,${mid}`, "-ar", "44100", "-b:a", "192k", out]);
  return Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString());
};

// Piecewise-linear map from old script time to new voiced time.
const makeMap = (oldPts, newPts) => (t) => {
  for (let i = 0; i < oldPts.length - 1; i++) {
    if (t <= oldPts[i + 1]) {
      const r = (t - oldPts[i]) / (oldPts[i + 1] - oldPts[i] || 1);
      return newPts[i] + Math.max(0, Math.min(1, r)) * (newPts[i + 1] - newPts[i]);
    }
  }
  return newPts[newPts.length - 1];
};

const timeline = {};
let n = 0;
for (const s of scripts) {
  const durs = s.lines.map(() => trim(n++));
  const firstIndex = n - s.lines.length;
  const starts = [];
  let t = LEAD;
  for (const d of durs) {
    starts.push(t);
    t += d + GAP;
  }
  const lastEnd = starts.at(-1) + durs.at(-1);
  const duration = Math.ceil((lastEnd + TAIL) * 10) / 10;

  const oldPts = [0, ...s.lines.map((l) => l.t0), s.lines.at(-1).t1, s.durationSec];
  const newPts = [0, ...starts, lastEnd, duration];
  const map = makeMap(oldPts, newPts);

  const r = (x) => Math.round(x * 1000) / 1000;
  timeline[s.id] = {
    duration,
    hookEnd: r(map(3)),
    lines: s.lines.map((l, i) => ({ t0: r(starts[i]), t1: r(starts[i] + durs[i]), text: l.text })),
    scenes: s.scenes.map((sc) => ({ t0: r(map(sc.t0)), t1: r(map(sc.t1)) })),
    vo: durs.map((d, i) => ({ file: `vo/trim/${firstIndex + i}.mp3`, start: r(starts[i]), duration: r(d) })),
    // For checklists: reveal item k when line k+1 starts (relative to the scene).
    itemStarts: s.lines.slice(1).map((_, i) => r(starts[i + 1] - map(s.scenes[0].t0))),
  };

  // Word-timed captions inside each spoken line.
  const captions = [];
  s.lines.forEach((line, i) => {
    const words = line.text.split(/\s+/).filter(Boolean);
    const weights = words.map((w) => w.length + 3);
    const total = weights.reduce((a, b) => a + b, 0);
    let cur = starts[i] * 1000;
    const span = durs[i] * 1000;
    words.forEach((w, j) => {
      const d = (weights[j] / total) * span;
      captions.push({
        text: ` ${w}`,
        startMs: Math.round(cur),
        endMs: Math.round(cur + d),
        timestampMs: Math.round(cur + d / 2),
        confidence: null,
        pageBreakAfter: j === words.length - 1,
      });
      cur += d;
    });
  });
  writeFileSync(`public/captions/${s.id}.json`, JSON.stringify(captions, null, 1));
  console.log(`${s.id}: ${duration}s, lines ${durs.map((d) => d.toFixed(2)).join(" ")}`);
}
writeFileSync("src/timeline.json", JSON.stringify(timeline, null, 1));

// Builds word-timed Caption JSON (the @remotion/captions `Caption` type)
// for every script, from each line's start/end time.
// Run: node --experimental-strip-types scripts/make-captions.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { scripts } from "../src/scripts.ts";

mkdirSync("public/captions", { recursive: true });

for (const s of scripts) {
  const captions = [];
  for (const line of s.lines) {
    const words = line.text.split(/\s+/).filter(Boolean);
    // Weight each word by its length (plus a small base) so long words stay up longer.
    const weights = words.map((w) => w.length + 3);
    const total = weights.reduce((a, b) => a + b, 0);
    const span = (line.t1 - line.t0) * 1000;
    let t = line.t0 * 1000;
    words.forEach((w, i) => {
      const d = (weights[i] / total) * span;
      captions.push({
        text: ` ${w}`,
        startMs: Math.round(t),
        endMs: Math.round(t + d),
        timestampMs: Math.round(t + d / 2),
        confidence: null,
        pageBreakAfter: i === words.length - 1,
      });
      t += d;
    });
  }
  writeFileSync(`public/captions/${s.id}.json`, JSON.stringify(captions, null, 1));
  console.log(`${s.id}: ${captions.length} words`);
}

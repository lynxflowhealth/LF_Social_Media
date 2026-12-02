// "The best advocate for your health is you" (midday advocacy 1), style Swiss Motion Graphics, Canvas 2D, vertical 1080x1920.
// A 6-column grid, one typeface, one signal colour (LynxFlow orange) for one thing only: YOU. The hook lands in the first
// 2.5 s and returns as the last line; four reasons snap onto the grid between.
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const PAGE = '#F2F0EA', INK = '#141414', G1 = '#D9D6CE', G2 = '#A8A49A', SIG = '#F2683A';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
// the precise ease: cubic-bezier(.7,0,.2,1)
function bez(u) { if (u <= 0) return 0; if (u >= 1) return 1; let lo = 0, hi = 1, x0 = .7, x1 = .2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, x = 3 * (1 - m) * (1 - m) * m * x0 + 3 * (1 - m) * m * m * x1 + m * m * m; x < u ? lo = m : hi = m; } const m = (lo + hi) / 2; return 3 * (1 - m) * m * m * 1 + m * m * m; }
const snap = (t, tA, d = .25) => bez(seg(t, tA - d, tA));                 // arrives on tA
const F = (w, s) => `${w} ${s * K}px Inter`;
const M = 72, GUT = 24, COLW = (1080 - 2 * M - 5 * GUT) / 6, colX = i => M + i * (COLW + GUT);

// ───────── voice: line spans and word times (film time), from vo/timing.json and vo/words.json
let WORDS = [], LINES = {};
const SAY = { l1: 'The best advocate for your health\u2026 is you.', l2: 'Not your doctor. You.', l3: 'Here\u2019s why.', l4: 'You notice the change first: the new ache, the tired week, the reading that looks off.', l5: 'You remember what happened between visits.', l6: 'You know what normal feels like for you.', l7: 'And you\u2019re the one who can say, \u201csomething\u2019s not right.\u201d', l8: 'Your doctor is your partner.', l9: 'But the best advocate for your health\u2026 is you.' };
const DUR = 28.8; window.DUR = DUR;
const T = { lead: .15, you: 2.3, not: 3.4, why: 5.5, r1: 6.85, ache: 8.9, tired: 9.85, off: 11.2, r2: 13.0, r3: 15.6, r4: 18.25, partner: 21.7, back: 23.85, you2: 26.1 };

// ───────── type helpers: clip-reveal from below the baseline, knife cut to the midline
function rise(txt, x, y, font, t0, t, col = INK, d = .3, exit = null) {
  const u = bez(seg(t, t0, t0 + d)); if (u <= 0) return 0;
  c.save(); c.font = font; c.textBaseline = 'alphabetic'; const m = c.measureText(txt), w = m.width, a = m.actualBoundingBoxAscent, dsc = m.actualBoundingBoxDescent + 4;
  let k = 1; if (exit) { k = 1 - bez(seg(t, exit[0], exit[0] + .18)); if (k <= 0) { c.restore(); return w; } }
  const mid = y - a / 2;
  c.beginPath(); c.rect(x - 2, y - a - 6, w + 6, (a + dsc + 6)); c.clip();
  if (exit && k < 1) { c.translate(0, mid); c.scale(1, k); c.translate(0, -mid); }
  c.fillStyle = col; c.fillText(txt, x, y + (1 - u) * (a + dsc)); c.restore();
  if (exit) { const kl = seg(t, exit[0] - .16, exit[0]); if (kl > 0 && k > 0) { c.save(); c.fillStyle = INK; c.fillRect(x - 20 * K, mid - 1.5 * K, (w + 40 * K) * kl, 3 * K); c.restore(); } }
  return w;
}
function rule(x, y, w, t0, t, d = .3) { const u = bez(seg(t, t0, t0 + d)); if (u <= 0) return; c.fillStyle = INK; c.fillRect(x, y, w * u, 1.5 * K); }
function note(txt, x, y, t0, t, col = INK, size = 24, w = 600) { return rise(txt, x, y, F(500, size), t0, t, col, .25); }

function scene(t) {
  c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
  const S = x => x * K;
  // caption row at the top, always: the topic, and the wordmark at the right
  rule(S(M), S(118), S(1080 - 2 * M), 0, t, .4);
  rise('Health advocacy', S(M), S(152), F(600, 26), .05, t);
  if (LOGO) { const w = S(250), h = w * LOGO.height / LOGO.width, u = bez(seg(t, .2, .6)); c.save(); c.beginPath(); c.rect(S(1080 - M) - w, S(124), w * u, h + 8); c.clip(); c.drawImage(LOGO, S(1080 - M) - w, S(128), w, h); c.restore(); }

  // ── 1 · the hook: the best advocate for your health is YOU (giant, the one orange thing)
  const h1out = [T.why - .1];
  if (t < T.why + .3) {
    rise('The best advocate', S(M), S(380), F(700, 76), T.lead, t, INK, .3, h1out);
    rise('for your health is', S(M), S(470), F(500, 64), T.lead + .9, t, INK, .3, h1out);
    rise('YOU.', S(M - 14), S(900), F(900, 400), T.you, t, SIG, .3, h1out);
    rise('Not your doctor. You.', S(M), S(1040), F(600, 44), T.not, t, G2, .25, h1out);
  }
  // ── 2 · why: four reasons, flush left, numerals giant, the current one in ink and the rest light grey
  if (t >= T.why - .1 && t < T.partner + .3) {
    const out = [T.partner - .1];
    rise('Here’s why', S(M), S(300), F(800, 96), T.why, t, INK, .3, out);
    const R = [['01', 'notice the change first', T.r1], ['02', 'remember between visits', T.r2], ['03', 'know your normal', T.r3], ['04', 'can say “it’s not right”', T.r4]];
    R.forEach(([n, s, t0], i) => {
      const y = 470 + i * 230, on = t >= t0 && t < (R[i + 1] ? R[i + 1][2] : T.partner);
      rule(S(M), S(y - 70), S(1080 - 2 * M), t0 - .25, t, .25);
      rise(n, S(M - 4), S(y + 60), F(800, 120), t0 - .2, t, on ? INK : G1, .25, out);
      rise('You', S(colX(2) - 10), S(y + 2), F(800, 52), t0, t, SIG, .25, out);
      rise(s, S(colX(2) - 10), S(y + 62), F(600, 50), t0 + .1, t, INK, .25, out);
    });
    // the change you notice first: three small ink tags under reason 01, each on its word
    [['new ache', T.ache], ['tired week', T.tired], ['reading looks off', T.off]].forEach(([s, t0], i) => {
      const x = [colX(2) - 10, colX(2) + 170, colX(2) + 360][i], u = bez(seg(t, t0 - .1, t0 + .15)); if (u <= 0 || t >= T.partner - .1) return;
      c.save(); c.font = F(600, 24); const w = c.measureText(s).width / K + 28;
      c.fillStyle = INK; c.fillRect(S(x), S(562), S(w) * u, S(40)); c.beginPath(); c.rect(S(x), S(562), S(w) * u, S(40)); c.clip(); c.fillStyle = PAGE; c.fillText(s, S(x + 14), S(590)); c.restore();
    });
  }
  // ── 3 · partners: YOU + DOCTOR, two equal blocks
  if (t >= T.partner - .1 && t < T.back + .2) {
    const out = [T.back - .1], g = bez(seg(t, T.back - .15, T.back));
    c.fillStyle = SIG; c.fillRect(S(M), S(560), S(440) * bez(seg(t, T.partner, T.partner + .3)) * (1 - g), S(360));
    c.fillStyle = INK; c.fillRect(S(M + 496), S(560), S(440) * bez(seg(t, T.partner + .15, T.partner + .45)) * (1 - g), S(360));
    rise('YOU', S(M + 30), S(880), F(900, 120), T.partner + .2, t, INK, .25, out);
    rise('DOCTOR', S(M + 526), S(880), F(900, 86), T.partner + .35, t, PAGE, .25, out);
    rise('partners', S(M), S(1020), F(600, 48), T.partner + .6, t, INK, .25, out);
  }
  // ── 4 · the hook again, with the wordmark
  if (t >= T.back) {
    rise('The best advocate', S(M), S(380), F(700, 76), T.back + .05, t, INK, .3);
    rise('for your health is', S(M), S(470), F(500, 64), T.back + .7, t, INK, .3);
    rise('YOU.', S(M - 14), S(900), F(900, 400), T.you2, t, SIG, .3);
    if (LOGO) { const u = bez(seg(t, T.you2 + .5, T.you2 + .9)), w = S(560), h = w * LOGO.height / LOGO.width; c.save(); c.beginPath(); c.rect(S(M), S(1110), w * u, h + 4); c.clip(); c.drawImage(LOGO, S(M), S(1110), w, h); c.restore(); }
  }
  subtitle(t);
}

// ───────── subtitles in the layout: flush left at column 1, each word clip-revealed on its spoken time
function subtitle(t) {
  const id = Object.keys(LINES).find(k => t >= LINES[k].t - .05 && t < Math.max(LINES[k].t + LINES[k].d + .6, LINES[k].t + 1.8)); if (!id) return;
  const L = LINES[id], next = Object.values(LINES).find(q => q.t > L.t); if (next && t >= next.t - .05) return;
  const ws = WORDS.filter(w => w[1] >= L.t - .1 && w[1] < L.t + L.d + .05), words = SAY[id].split(' ');
  c.save(); c.font = F(700, 44); c.textBaseline = 'alphabetic';
  const maxW = (1080 - 2 * M) * K, lh = 54 * K; let x = M * K, line = 0; const pos = [];
  for (const w of words) { const ww = c.measureText(w + ' ').width; if (x + ww - M * K > maxW && x > M * K) { line++; x = M * K; } pos.push([x, line]); x += ww; }
  const base = 1600 * K - (line) * lh;
  c.fillStyle = 'rgba(242,240,234,.94)'; c.fillRect(0, base - 52 * K, W, (line + 1) * lh + 30 * K);
  c.fillStyle = INK; c.fillRect(M * K, base - 62 * K, (1080 - 2 * M) * K, 1.5 * K);
  words.forEach((w, i) => {
    const tw = (ws[Math.min(i, ws.length - 1)] || [0, L.t])[1], u = bez(seg(t, tw - .08, tw + .1)); if (u <= 0) return;
    const [xx, ln] = pos[i], y = base + ln * lh; const m = c.measureText(w);
    c.save(); c.beginPath(); c.rect(xx - 2, y - 46 * K, m.width + 8, 60 * K); c.clip(); c.fillText(w, xx, y + (1 - u) * 50 * K); c.restore();
  });
  c.restore();
}

let LOGO = null;
const ready = Promise.all([
  fetch('vo/words.json').then(r => r.json()).then(j => { WORDS = j; }),
  fetch('vo/timing.json').then(r => r.json()).then(j => { LINES = j; }),
  new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; }),
  ...[500, 600, 700, 800].map(w => document.fonts.load(`${w} 40px Inter`)),
]);
window.render = t => scene(t);
const EV = [{ t: .15, type: 'vo' }];
for (const [k, v] of Object.entries(T)) EV.push({ t: v, type: k });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => {
  const o = [];
  if (t >= T.you + .3 && t < T.why - .1) o.push({ id: 'hook', text: 'The best advocate for your health is YOU.', x0: 66 * K, y0: 300 * K, x1: 1000 * K, y1: 920 * K });
  if (t >= T.you2 + .3) o.push({ id: 'hook2', text: 'The best advocate for your health is YOU.', x0: 66 * K, y0: 300 * K, x1: 1000 * K, y1: 920 * K });
  return o;
};
await ready;
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

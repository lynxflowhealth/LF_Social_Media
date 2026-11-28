// "Morning or night?" (LynxFlow evening lesson 4), style Swiss Motion Graphics, Canvas 2D, vertical 1080x1920.
// A 6-column grid (72 px margins, 24 px gutters); the system is a timetable: 24 rows = 24 hours of one day. Bars are an
// ILLUSTRATIVE daily blood-pressure pattern (no units): low while asleep, a fast rise on waking, high through the day.
// One signal colour (LynxFlow orange) for one thing only: the morning rise, the exception (linear, unsnapped).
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
const SAY = { l1: 'When is your blood pressure highest: morning, or night?', l2: 'Most people guess night, after a long day.', l3: 'But for many people, it climbs fastest in the early morning.', l4: 'Blood pressure follows a daily rhythm.', l5: 'It dips while you sleep, then rises as you wake.', l6: 'That’s why one reading can mislead you.', l7: 'Check at the same times each day, morning and evening, and compare like with like.', l8: 'Which do you check? Comment morning or evening.' };
const DUR = 29.8; window.DUR = DUR;
const T = { q: 1.95, or: 2.62, night: 3.1, guess: 4.55, knife: 6.95, sig: 8.15, grid: 10.6, rhythm: 11.9, sleep: 13.4, wake: 14.67, one: 16.8, same: 19.3, am: 20.93, pm: 21.55, like: 22.5, end: 24.2 };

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

// ───────── the day (illustrative relative blood pressure per hour)
const BP = [.40, .36, .33, .32, .34, .40, .54, .72, .84, .87, .86, .85, .84, .83, .84, .85, .84, .82, .80, .77, .72, .65, .56, .47];
const SURGE = [5, 6, 7, 8];
const GR = { y0: 420, rows: 24, rh: 40, x0: 200, x1: 1008 };
const rowY = h => GR.y0 + h * GR.rh;

function scene(t) {
  c.fillStyle = PAGE; c.fillRect(0, 0, W, H);
  const S = x => x * K;
  // caption row at the top, always: the topic, and a bar counter in the corner
  rule(S(M), S(118), S(1080 - 2 * M), 0, t, .4);
  rise('Blood pressure', S(M), S(152), F(600, 26), .05, t);
  rise('one day, 24 hours', S(colX(3)), S(152), F(500, 26), .2, t, G2);

  // ── 1 · the question (giant, flush left), then the guess, the knife, the exception
  if (t < T.grid + .3) {
    const out = [T.grid - .25];
    rise('When is it highest?', S(M), S(300), F(500, 52), .3, t, INK, .3, out);
    rise('morning', S(M - 6), S(560), F(800, 196), T.q, t, t >= T.sig ? SIG : INK, .3, out);
    rise('or', S(M), S(680), F(500, 52), T.or, t, G2, .25, [T.knife]);
    // night? with the guess: an ink block slides under it (overprint), then the knife cut
    const nightY = 900;
    if (t >= T.guess && t < T.knife + .2) {
      const u = bez(seg(t, T.guess, T.guess + .3)); c.fillStyle = INK; c.fillRect(S(M - 12), S(nightY - 168), S(760) * u, S(210));
    }
    const nightCol = t >= T.guess + .15 && t < T.knife + .2 ? PAGE : INK;
    rise('night?', S(M - 6), S(nightY), F(800, 196), T.night, t, nightCol, .3, [T.knife]);
    rise('most people guess', S(colX(0)), S(nightY + 90), F(500, 28), T.guess + .1, t, INK, .25, [T.knife]);
    // the exception: "morning" turns orange and a line climbs from its baseline, linear, off the grid
    if (t >= T.sig) {
      const u = seg(t, T.sig, T.sig + 1.4);
      c.save(); c.strokeStyle = SIG; c.lineWidth = S(10); c.lineCap = 'butt'; c.beginPath(); c.moveTo(S(M), S(1060)); c.lineTo(S(lerp(M, 1008, u)), S(lerp(1060, 720, u))); c.stroke(); c.restore();
      rise('climbs fastest', S(colX(0)), S(700), F(700, 44), T.sig + .3, t, INK, .25, out);
      rise('in the early morning', S(colX(0)), S(754), F(500, 36), T.sig + .5, t, INK, .25, out);
    }
  }

  // ── 2 · the timetable: 24 rows, bars snapping in, ordered by distance from 07:00
  if (t >= T.grid) {
    const out = t >= T.end ? [T.end + .05] : null;
    rise('a daily', S(M - 4), S(270), F(800, 104), T.grid + .2, t, INK, .3, out ? [T.end] : null);
    rise('rhythm', S(M - 4), S(370), F(800, 104), T.rhythm - .2, t, INK, .3, out ? [T.end] : null);
    rise('illustrative pattern, no units', S(colX(3) - 20), S(360), F(500, 22), T.rhythm, t, G2, .25, out ? [T.end] : null);
    const gone = t >= T.end ? bez(seg(t, T.end, T.end + .3)) : 0;
    // sleep block (secondary voice: light grey under the black)
    const sl = bez(seg(t, T.sleep, T.sleep + .3)) * (1 - gone);
    if (sl > 0) { c.fillStyle = G1; c.fillRect(S(GR.x0 - 16), S(rowY(0) - 4), S(830) * sl, S(6 * GR.rh)); rise('asleep: it dips', S(colX(4) + 20), S(rowY(3) + 4), F(600, 26), T.sleep + .1, t, INK, .25, out); }
    for (let h = 0; h < 24; h++) {
      const y = rowY(h), dist = Math.abs(h - 7), tA = T.grid + .35 + dist * .06, dim = t >= T.same && h !== 7 && h !== 21 ? .28 : 1;
      const a = snap(t, tA, .25) * (1 - gone); if (a <= 0) continue;
      c.save(); c.globalAlpha = dim;
      c.fillStyle = INK; c.font = F(500, 20); c.textBaseline = 'middle';
      c.fillText(String(h).padStart(2, '0') + ':00', S(M), S(y + GR.rh / 2));
      const surge = SURGE.includes(h);
      let len = (GR.x1 - GR.x0) * BP[h];
      if (surge) { const u = seg(t, T.wake - .1 + (h - 5) * .2, T.wake + .3 + (h - 5) * .2); len *= u; c.fillStyle = SIG; }      // linear: the exception
      else { len *= a; c.fillStyle = INK; }
      c.fillRect(S(GR.x0), S(y + 8), S(len) + 1, S(GR.rh - 16));
      c.restore();
    }
    if (t >= T.wake) rise('waking: it rises fast', S(colX(4) + 20), S(rowY(7) + 6), F(600, 26), T.wake + .3, t, INK, .25, [T.same - .1]);
    // one reading = one hour of the day
    const one = seg(t, T.one, T.one + .2) * (1 - seg(t, T.same - .2, T.same));
    if (one > 0) { c.save(); c.globalAlpha = one; c.strokeStyle = INK; c.lineWidth = S(3); c.strokeRect(S(M - 10), S(rowY(15) + 2), S(1080 - 2 * M + 20), S(GR.rh - 4)); c.restore(); }
    if (t < T.same) rise('one reading = one hour out of 24', S(colX(3) - 20), S(312), F(700, 28), T.one + .1, t, INK, .25, [T.same - .2]);
    // same times each day: 07:00 and 21:00 bracketed; a week below, AM with AM, PM with PM
    for (const [h, lab, t0] of [[7, 'AM', T.am], [21, 'PM', T.pm]]) {
      const u = bez(seg(t, t0 - .25, t0)) * (1 - gone); if (u <= 0) continue;
      c.fillStyle = INK; c.fillRect(S(1080 - M - 8), S(rowY(h)), S(8), S(GR.rh) * u); c.font = F(800, 30); c.textAlign = 'right'; c.textBaseline = 'middle'; c.globalAlpha = u; c.fillText(lab, S(1080 - M - 20), S(rowY(h) + GR.rh / 2)); c.globalAlpha = 1; c.textAlign = 'left';
    }
    const wk = 1 - gone;
    if (t >= T.like && wk > 0) {
      const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], y0 = 1420;
      c.save(); c.globalAlpha = wk; c.font = F(700, 22); c.textBaseline = 'middle';
      [['AM', 0], ['PM', 1]].forEach(([lab, r]) => { const y = y0 + r * 44; if (t > T.like + r * .1) c.fillText(lab, S(M), S(y));
        days.forEach((d, i) => { const u = snap(t, T.like + .2 + i * .12 + r * .06, .15); if (u <= 0) return; c.fillStyle = INK; c.beginPath(); c.arc(S(GR.x0 + 10 + i * 70), S(y), S(11) * u, 0, 7); c.fill(); }); });
      c.restore();
    }
  }

  // ── 3 · end: morning or evening, flush left, and the wordmark
  if (t >= T.end) {
    rise('morning', S(M - 6), S(640), F(800, 196), T.end + .35, t, INK);
    rise('or', S(M), S(760), F(500, 52), T.end + .55, t, G2);
    rise('evening?', S(M - 6), S(980), F(800, 196), T.end + .7, t, INK);
    rise('Which do you check? Comment below.', S(M), S(1090), F(600, 34), T.end + 1.0, t, INK);
    if (LOGO) { const u = bez(seg(t, T.end + 1.4, T.end + 1.8)), w = S(560), h = w * LOGO.height / LOGO.width; c.save(); c.beginPath(); c.rect(S(M), S(1200), w * u, h + 4); c.clip(); c.drawImage(LOGO, S(M), S(1200), w, h); c.restore(); }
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
for (let h = 0; h < 24; h++) EV.push({ t: +(T.grid + .35 + Math.abs(h - 7) * .06).toFixed(3), type: 'row', h, surge: SURGE.includes(h) ? 1 : 0 });
for (let i = 0; i < 7; i++) for (let r = 0; r < 2; r++) EV.push({ t: +(T.like + .2 + i * .12 + r * .06).toFixed(3), type: 'dot' });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => {
  const o = [];
  if (t >= T.night + .3 && t < T.knife) o.push({ id: 'q', text: 'morning or night?', x0: 66 * K, y0: 400 * K, x1: 900 * K, y1: 920 * K });
  if (t >= T.rhythm + .3 && t < T.end) o.push({ id: 'rhythm', text: 'a daily rhythm', x0: 68 * K, y0: 180 * K, x1: 700 * K, y1: 380 * K });
  if (t >= T.end + 1.2) o.push({ id: 'end', text: 'morning or evening? Which do you check? Comment below.', x0: 66 * K, y0: 480 * K, x1: 1000 * K, y1: 1100 * K });
  return o;
};
await ready;
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

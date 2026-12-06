// W8 "More people can open an HSA now" — Isometric Infographic (vertical, experimental). Fri 11 Dec 2026, 7 PM ET. Voice: Mark.
// A floating diorama on cream: the Marketplace as five plan blocks (Platinum → Catastrophic); Bronze and Catastrophic keep their
// hue and get an HSA vault dropped on them while the rest desaturate. Then Isotype: one coin stack = $500 → 9 stacks ($4,500 self),
// 18 ($9,000 family), +2 for 55+; then the vault rides a route line across year plates (money doesn't expire). Legend end card.
(function () {
  const { c, W, H, seg, lerp, back, eo, eio, F, at, END, text, logo } = B;
  const GROUND = '#F4EFE4', INK = '#2A2530', DARK = [35, 26, 44];
  const HUE = { plat: '#B9C2CC', gold: '#E1B94B', silver: '#9EA8B3', bronze: '#C27C4E', cat: '#8A7FB0', hsa: '#2BA39A', coin: '#E2A93B', fam: '#E86A5C', soil: '#9C7A5B', grey: '#D3CCC0', plate: '#E9E2D4' };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u)), rgb = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;
  const tones = (h, gray = 0) => { let b = hex(h); if (gray) b = mix(b, hex(HUE.grey), gray); return [rgb(mix(b, [255, 250, 240], .22)), rgb(b), rgb(mix(b, DARK, .25))]; };
  const T = { are: at('are'), starting: at('starting'), bronze: at('bronze'), cat: at('catastrophic'), market: at('marketplace'), elig: at('age'), for: at('for'), n45: at('$4'), or: at('or'), n9: at('$9'),
    plus: at('plus'), from: at('from', 2), and2: at('and', 2), hsa2: at('hsa', 2), expire: at('expire'), more2: at('more', 3), end: END() };
  const DUR = +(T.end + 2.2).toFixed(2);
  const SC = [T.starting - .2, T.n45 - .9, T.and2 - .15, T.more2 - .2];
  // projection
  let OX = 540, OY = 900, K = 1;
  const P = (x, y, z) => [OX + (x - y) * 0.866 * K, OY + ((x + y) * .5 - z) * K];
  function poly(pts, col) { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); c.strokeStyle = col; c.lineWidth = 1; c.stroke(); }
  function box(x, y, z, w, d, h, hue, gray = 0) { const [top, left, right] = tones(hue, gray);
    poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], left);
    poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], right);
    poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top); }
  function board(x, y, w, d) { box(x, y, -60, w, d, 40, HUE.soil); box(x, y, -20, w, d, 20, '#B9A27E'); box(x, y, 0, w, d, 2, '#EDE6D6');
    c.fillStyle = 'rgba(42,37,48,.18)'; for (let i = 0; i < w; i += 60) for (let j = 0; j < d; j += 60) { const p = P(x + i + 30, y + j + 30, 2); c.beginPath(); c.arc(p[0], p[1], 2.5, 0, 7); c.fill(); } }
  function pin(x, y, z, label, sub, t0, t, dir = 1, len = 120) { const u = seg(t, t0, t0 + .3); if (u <= 0) return; const [px, py] = P(x, y, z);
    c.save(); c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = GROUND; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); c.stroke();
    const ty = py - len * eo(u); c.beginPath(); c.moveTo(px, py - 7); c.lineTo(px, ty); c.lineTo(px + dir * 40 * eo(seg(t, t0 + .15, t0 + .35)), ty); c.stroke();
    const a = seg(t, t0 + .2, t0 + .4); halo(label, px + dir * 50, ty + 10, F(700, 30), INK, dir > 0 ? 'left' : 'right', a); if (sub) halo(sub, px + dir * 50, ty + 46, F(500, 26), '#5A5260', dir > 0 ? 'left' : 'right', a); c.restore(); }
  function halo(s, x, y, font, col, al = 'left', a = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = font; c.textAlign = al; c.lineJoin = 'round'; c.strokeStyle = GROUND; c.lineWidth = 14; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  function title(s, y, t0, t, px = 64, col = INK) { const u = seg(t, t0, t0 + .35); if (u <= 0) return; c.save(); c.font = F(800, px); c.letterSpacing = '6px'; c.textAlign = 'center'; c.beginPath(); c.rect(0, y - px - 10, W * eo(u), px + 30); c.clip(); halo(s, 540, y, F(800, px), col, 'center'); c.restore(); }
  function vault(x, y, z, s, t0, t) { const u = t0 == null ? 1 : seg(t, t0, t0 + .35); if (u <= 0) return; const dz = (1 - eo(u)) * 260, sq = u > .7 ? 1 - .18 * Math.sin((u - .7) / .3 * Math.PI) : 1;
    box(x, y, z + dz, s, s, s * .8 * sq, HUE.hsa); const [px, py] = P(x + s / 2, y + s / 2, z + dz + s * .8 * sq); halo('HSA', px, py + 10, F(800, Math.round(s * .32)), '#FFFFFF', 'center'); }
  function coin(x, y, z, hue, t0, t) { const u = seg(t, t0, t0 + .22); if (u <= 0) return; const dz = (1 - back(u, 2)) * 120; box(x, y, z + dz, 36, 36, 46, hue); }
  let CAPS = null;
  function label(t) { const cp = capAt(CAPS, t); if (!cp) return; c.save(); c.font = F(600, 44); const w = c.measureText(cp.s).width, x = 540 - w / 2, y = 1612, u = seg(t, cp.t0 - .05, cp.t0 + .15);
    c.fillStyle = '#FBF8F1'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - 80, y - 52, w + 112, 76, 10); c.fill(); c.stroke();
    const p0 = [x - 46, y - 14]; c.fillStyle = tones(HUE.hsa)[0]; c.beginPath(); c.moveTo(p0[0], p0[1] - 14); c.lineTo(p0[0] + 14, p0[1] - 6); c.lineTo(p0[0], p0[1] + 2); c.lineTo(p0[0] - 14, p0[1] - 6); c.fill();
    c.fillStyle = tones(HUE.hsa)[1]; c.beginPath(); c.moveTo(p0[0] - 14, p0[1] - 6); c.lineTo(p0[0], p0[1] + 2); c.lineTo(p0[0], p0[1] + 18); c.lineTo(p0[0] - 14, p0[1] + 10); c.fill();
    c.fillStyle = tones(HUE.hsa)[2]; c.beginPath(); c.moveTo(p0[0] + 14, p0[1] - 6); c.lineTo(p0[0], p0[1] + 2); c.lineTo(p0[0], p0[1] + 18); c.lineTo(p0[0] + 14, p0[1] + 10); c.fill();
    c.beginPath(); c.rect(x - 2, y - 52, (w + 10) * u, 80); c.clip(); c.fillStyle = INK; c.fillText(cp.s, x, y); c.restore(); }
  function shadow(cx, cy, rx, ry) { c.save(); c.fillStyle = 'rgba(60,45,30,.16)'; c.filter = 'blur(24px)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); c.restore(); }
  function lattice() { c.fillStyle = 'rgba(42,37,48,.07)'; for (let y = 0; y < H; y += 40) for (let x = (y / 40) % 2 ? 0 : 35; x < W; x += 70) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); } }
  function hookScene(t, a) { c.save(); c.globalAlpha = a; OX = 540; OY = 980; K = 1.15;
    shadow(540, 1130, 380, 90); board(-160, -160, 320, 320);
    box(-120, -40, 0, 120, 120, 110, '#E7DCC6'); box(-120, -40, 110, 120, 120, 10, '#B65F4A'); // house
    vault(40, -110, 0, 110, null, t);
    for (let i = 0; i < 3; i++) box(60 + i * 40, 60, 0, 30, 30, 40 + i * 20, HUE.coin);
    title('MORE PEOPLE', 330, -1, t, 92); title('CAN OPEN AN HSA', 440, -1, t, 72, tones(HUE.hsa)[2]);
    if (t < SC[3]) title('ARE YOU ONE OF THEM?', 1400, T.are - .1, t, 52); c.restore(); }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = GROUND; c.fillRect(0, 0, W, H); lattice();
    if (t < SC[0]) hookScene(t, 1 - seg(t, SC[0] - .25, SC[0]));
    if (t >= SC[0] && t < SC[1]) { const a = seg(t, SC[0], SC[0] + .25) * (1 - seg(t, SC[1] - .25, SC[1])); c.save(); c.globalAlpha = a; OX = 540; OY = 1020; K = 1;
      title('THE MARKETPLACE', 300, SC[0], t, 66); halo('2026 →', 540, 360, F(600, 32), '#5A5260', 'center', seg(t, SC[0] + .2, SC[0] + .4));
      shadow(540, 1220, 470, 110); board(-280, -40, 560, 220);
      const plans = [['PLATINUM', 'plat', 230], ['GOLD', 'gold', 190], ['SILVER', 'silver', 150], ['BRONZE', 'bronze', 110], ['CATASTROPHIC', 'cat', 80]];
      const focus = seg(t, T.bronze - .1, T.bronze + .2);
      plans.forEach(([n, h, ht], i) => { const x = -260 + i * 110, sel = i >= 3, g = sel ? 0 : focus * .85, u = back(seg(t, SC[0] + .1 + i * .08, SC[0] + .35 + i * .08), 1.6); if (u <= 0) return;
        box(x, 20, 0, 90, 90, ht * u, HUE[h], g); const [px, py] = P(x + 45, 110, 0); if (!sel) halo(n, px - 6, py + 46 + i * 30, F(700, 24), rgb(mix(hex(INK), hex(HUE.grey), focus * .6)), 'center'); });
      const sel3 = seg(t, T.bronze - .1, T.bronze + .2), sel4 = seg(t, T.cat - .1, T.cat + .2);
      if (sel3 > 0) pin(-260 + 330 + 45, 65, 110, 'BRONZE', null, T.bronze, t, -1, 330);
      if (sel4 > 0) pin(-260 + 440 + 45, 65, 80, 'CATASTROPHIC', null, T.cat, t, 1, 300);
      vault(-260 + 330 + 15, 35, 110, 60, T.elig - .3, t); vault(-260 + 440 + 15, 35, 80, 60, T.elig - .15, t);
      title('NOW HSA-ELIGIBLE', 1420, T.elig, t, 60, tones(HUE.hsa)[2]); c.restore(); }
    if (t >= SC[1] && t < SC[2]) { const a = seg(t, SC[1], SC[1] + .25) * (1 - seg(t, SC[2] - .25, SC[2])); c.save(); c.globalAlpha = a; OX = 540; OY = 760; K = 1;
      title('2027 LIMITS', 300, SC[1], t, 70); halo('1 stack = $500', 540, 370, F(600, 34), '#5A5260', 'center', seg(t, SC[1] + .2, SC[1] + .4));
      shadow(540, 1100, 420, 100); board(-250, -70, 480, 360);
      // self row: 9 stacks; family: +9; 55+: +2 (fam hue)
      for (let i = 0; i < 18; i++) { const r = Math.floor(i / 6), q = i % 6, x = -220 + q * 72, y = -40 + r * 90;
        coin(x, y, 0, i < 9 ? HUE.coin : HUE.fam, i < 9 ? T.n45 - .2 + i * .07 : T.n9 - .2 + (i - 9) * .06, t); }
      for (let i = 0; i < 2; i++) coin(-220 + i * 72, 230, 0, HUE.hsa, T.plus + i * .12, t);
      const self = Math.round(4500 * eo(seg(t, T.n45 - .2, T.n45 + .45))), fam = Math.round(9000 * eo(seg(t, T.n9 - .2, T.n9 + .5)));
      halo('$' + self.toLocaleString() , 120, 1430, F(400, 64), INK, 'left', seg(t, T.n45 - .2, T.n45)); halo('self-only', 120, 1478, F(600, 28), '#5A5260', 'left', seg(t, T.n45 - .2, T.n45));
      halo('$' + fam.toLocaleString(), 540, 1430, F(400, 64), INK, 'center', seg(t, T.n9 - .2, T.n9)); halo('family', 540, 1478, F(600, 28), '#5A5260', 'center', seg(t, T.n9 - .2, T.n9));
      halo('+$1,000', 960, 1430, F(400, 64), tones(HUE.hsa)[2], 'right', seg(t, T.plus, T.plus + .2)); halo('age 55+', 960, 1478, F(600, 28), '#5A5260', 'right', seg(t, T.plus, T.plus + .2));
      c.restore(); }
    if (t >= SC[2] && t < SC[3]) { const a = seg(t, SC[2], SC[2] + .25) * (1 - seg(t, SC[3] - .25, SC[3])); c.save(); c.globalAlpha = a; OX = 540; OY = 900; K = 1;
      title("HSA MONEY DOESN'T EXPIRE", 330, SC[2], t, 54); shadow(540, 1180, 470, 110);
      ['2027', '2028', '2029'].forEach((yr, i) => { const x = -300 + i * 220; box(x, -60 + i * 0, 0, 170, 170, 14, HUE.plate); const [px, py] = P(x + 85, 110, 14); halo(yr, px, py + 70, F(700, 34), INK, 'center'); });
      const u = eio(seg(t, T.hsa2, T.expire + .5)), vx = lerp(-270, 170, u); c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(...P(-215, 25, 14)); c.lineTo(...P(lerp(-215, 225, Math.min(1, u + .15)), 25, 14)); c.stroke(); c.restore();
      vault(vx, -5, 14, 110, SC[2], t); title('ROLLS OVER, YEAR AFTER YEAR', 1400, T.expire, t, 44, tones(HUE.hsa)[2]); c.restore(); }
    if (t >= SC[3]) { const a = seg(t, SC[3], SC[3] + .3); c.save(); c.globalAlpha = a; hookScene(t, 1); c.restore(); c.save(); c.globalAlpha = seg(t, T.end, T.end + .3);
      c.fillStyle = '#FBF8F1'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(110, 1180, 860, 300, 12); c.fill(); c.stroke();
      halo('LEGEND · 2027', 140, 1226, F(700, 26), INK); ['Bronze + catastrophic plans: HSA-eligible', '$4,500 self · $9,000 family · +$1,000 at 55+', 'Unused HSA money rolls over'].forEach((s, i) => halo(s, 140, 1280 + i * 50, F(500, 32), INK));
      halo('Sources: GoodRx · Health Plan News · Truemed', 140, 1452, F(500, 22), '#5A5260'); c.restore(); logo(325, 1530, 430, seg(t, T.end + .3, T.end + .7), '#FBF8F1'); }
    if (t < T.end + .2) label(t);
  }
  CAPS = makeCaps(WORDS, { fix: { 'age': 'HSA-eligible.', 'as': 'as', '$4': '$4,500,', ',500,': '', '$9': '$9,000', ',000': '', '1': '$1,000', '2027,': '2027,' }, max: 28 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  SC.forEach((t) => EV.push({ t: +t.toFixed(3), type: 'whoosh' }));
  for (let i = 0; i < 5; i++) EV.push({ t: +(SC[0] + .3 + i * .08).toFixed(3), type: 'pop' });
  EV.push({ t: T.bronze, type: 'tick' }, { t: T.cat, type: 'tick' }, { t: T.elig - .05, type: 'hit' }, { t: T.elig + .1, type: 'hit' });
  for (let i = 0; i < 9; i++) EV.push({ t: +(T.n45 - .05 + i * .07).toFixed(3), type: 'tick' });
  for (let i = 0; i < 9; i++) EV.push({ t: +(T.n9 - .05 + i * .06).toFixed(3), type: 'tick' });
  EV.push({ t: T.plus + .1, type: 'ding' }, { t: T.expire, type: 'ding' }, { t: T.end + .3, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

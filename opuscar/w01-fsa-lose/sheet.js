// sheet.js: a vertical (1080x1920) Spreadsheet Film engine for the LynxFlow shorts.
// After Lemo-Opuscar's Spreadsheet style (styles/spreadsheet): cells are the pixels, the formula bar speaks,
// the camera is the sheet's zoom and scroll, the shell never moves. Rewritten compact and data-driven:
// a film supplies a scene object S (see w01-fsa-lose/film.js) and calls SheetFilm(S).
(function () {
  const W = 1080, H = 1920;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eo = (t) => 1 - Math.pow(1 - t, 3);
  const ss = (t) => t * t * (3 - 2 * t);
  const EASE = { eio, eo, ss, lin: (x) => x };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join(''); };
  const colName = (i) => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
  window.SK = { clamp, lerp, seg, eio, eo, ss, mix, colName, back: (t) => { const s = 1.6; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); } };

  window.SheetFilm = function (S) {
    const cv = document.getElementById('c'), g = cv.getContext('2d');
    const UI = "'Inter',sans-serif";
    const INK = S.INK || '#17120a', AMBER = S.AMBER || '#ffb21f';
    const TITLE_H = 58, TOOL_H = 76, FBAR_H = 116, TABS_H = 50, STAT_H = 48, ROWH_W = 76;
    const SHEET_B = H - TABS_H - STAT_H, RH = 22, CW = 64, NC = S.nc || 40;
    const EV = (S.EV || []).slice();
    const rect = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    const text = (s, x, y, font, col, align = 'left', base = 'middle') => { g.font = font; g.fillStyle = col; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, col, w = 1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const tw = (s, font) => { g.font = font; return g.measureText(s).width; };
    const tri = (x, y, s, col, dir = 'down') => { g.fillStyle = col; g.beginPath(); if (dir === 'down') { g.moveTo(x - s, y - s / 2); g.lineTo(x + s, y - s / 2); g.lineTo(x, y + s / 2); } else if (dir === 'left') { g.moveTo(x + s / 2, y - s); g.lineTo(x + s / 2, y + s); g.lineTo(x - s / 2, y); } else { g.moveTo(x - s / 2, y - s); g.lineTo(x - s / 2, y + s); g.lineTo(x + s / 2, y); } g.fill(); };

    // formulas -> key events
    const FX = (S.FX || []).map((f) => ({ ...f, flat: f.parts.flatMap(([s, c]) => [...s].map((ch) => [ch, c])) }));
    FX.forEach((f) => { const n = f.flat.length; for (let q = 0; q < n; q++) EV.push({ t: +(f.t0 + (f.t1 - f.t0) * q / n).toFixed(4), type: 'key' }); if (f.enter != null) EV.push({ t: f.enter, type: 'enter' }); });
    EV.sort((a, b) => a.t - b.t);

    // ---- layout: column widths (hidden columns ease open) ----
    const CX = new Float64Array(NC + 2), CWs = new Float64Array(NC + 1);
    function layout(t) {
      for (let i = 0; i < NC; i++) {
        let w = S.colw ? S.colw(i, t) : CW;
        for (const h of S.hidden || []) if (h.cols.includes(i)) { const q = h.cols.indexOf(i); w *= eio(seg(t, h.t0 + q * (h.stagger || 0.12), h.t0 + q * (h.stagger || 0.12) + (h.dur || 0.5))); }
        CWs[i] = w;
      }
      CX[0] = 0; for (let i = 0; i < NC; i++) CX[i + 1] = CX[i] + CWs[i];
    }
    const colX = (i) => (i <= NC ? CX[Math.max(0, i)] : CX[NC] + (i - NC) * CW);
    const colW = (i) => (i < NC ? CWs[Math.max(0, i)] : CW);
    const colXf = (c) => { const i = Math.floor(c); return colX(i) + (c - i) * colW(i); };

    // ---- camera ----
    let CAM, HDR, SHEET_Y, VCX, VCY, VW, VH;
    function camera(t) {
      const K = S.CAM; let k = 0; while (k < K.length - 1 && t >= K[k + 1].t) k++;
      const a = K[k], b = K[Math.min(k + 1, K.length - 1)];
      const u = b === a ? 0 : (EASE[b.e || 'eio'])(seg(t, a.t + (b.hold || 0), b.t));
      const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), u));
      return { x: lerp(colXf(a.c), colXf(b.c), u), y: lerp(a.r, b.r, u) * RH, z };
    }
    function setup(t) {
      layout(t); CAM = camera(t);
      HDR = Math.round(clamp(30 + 6 * CAM.z, 34, 56)); SHEET_Y = TITLE_H + TOOL_H + FBAR_H + HDR;
      VW = W - ROWH_W; VH = SHEET_B - SHEET_Y; VCX = ROWH_W + VW / 2; VCY = SHEET_Y + VH * (S.vcy || 0.4);
      CAM.x = Math.max(CAM.x, (VCX - ROWH_W) / CAM.z); CAM.y = Math.max(CAM.y, (VCY - SHEET_Y) / CAM.z);
    }
    const X = (wx) => VCX + (wx - CAM.x) * CAM.z, Y = (wy) => VCY + (wy - CAM.y) * CAM.z;
    const XC = (i) => Math.round(X(colX(i))), YR = (j) => Math.round(Y(j * RH));
    const XF = (c) => X(colXf(c)), YF = (r) => Y(r * RH);
    const box = (b) => { const [c0, c1, r0, r1] = b; const x = XC(c0), y = YR(r0); return [x, y, XC(c1 + 1) - x, YR(r1 + 1) - y]; };
    const api = { g, rect, text, line, tw, tri, XC, YR, XF, YF, box, UI, INK, get z() { return CAM.z; }, W, H };

    // ---- sheet ----
    function drawSheet(t) {
      const z = CAM.z;
      g.save(); g.beginPath(); g.rect(ROWH_W, SHEET_Y, VW, VH); g.clip();
      rect(ROWH_W, SHEET_Y, VW, VH, '#ffffff');
      const xl = CAM.x - (VCX - ROWH_W) / z, xr = CAM.x + (W - VCX) / z;
      let i0 = 0; while (i0 < NC && colX(i0 + 1) < xl) i0++;
      let i1 = i0; while (colX(i1) < xr && i1 < NC + 40) i1++;
      const j0 = Math.max(0, Math.floor((CAM.y - (VCY - SHEET_Y) / z) / RH)), j1 = Math.ceil((CAM.y + (SHEET_B - VCY) / z) / RH);
      const fs = 11 * z, showVal = fs >= 6.5;
      const light = new Path2D(), dark = new Path2D();
      for (let i = i0; i <= i1; i++) {
        if (colW(i) < 0.5) continue;
        const x = XC(i), w = XC(i + 1) - x;
        for (let j = j0; j <= j1; j++) {
          const y = YR(j), h = YR(j + 1) - y;
          const c = S.cell ? S.cell(i, j, t) : null;
          let painted = false;
          if (c) {
            if (c.fill) { rect(x, y, w, h, c.fill); painted = c.fill !== '#ffffff'; }
            if (c.flash > 0) rect(x, y, w, h, `rgba(255,255,255,${c.flash})`);
            if (showVal && c.val !== undefined && c.val !== '') {
              let v = String(c.val); const f = `${c.bold ? 700 : 500} ${fs}px ${UI}`;
              if (tw(v, f) > w - 4) v = w > 8 ? '#'.repeat(Math.max(1, Math.floor((w - 4) / (fs * 0.6)))) : '';
              text(v, c.align === 'r' ? x + w - 4 * z : x + w / 2, y + h / 2 + 0.5, f, c.ink || '#8a8a84', c.align === 'r' ? 'right' : 'center');
            }
          }
          const p = painted ? dark : light; p.moveTo(x + w + 0.5, y); p.lineTo(x + w + 0.5, y + h); p.moveTo(x, y + h + 0.5); p.lineTo(x + w, y + h + 0.5);
        }
      }
      g.lineWidth = 1; g.strokeStyle = '#dad9d3'; g.stroke(light); g.strokeStyle = 'rgba(6,4,18,0.42)'; g.stroke(dark);
      for (const h of S.hidden || []) for (const i of h.cols) if (colW(i) < 1.5) { const x = XC(i) + 0.5; line(x - 2, SHEET_Y, x - 2, SHEET_B, 'rgba(40,40,40,0.3)', 1.5); line(x + 2, SHEET_Y, x + 2, SHEET_B, 'rgba(40,40,40,0.3)', 1.5); }
      // merged ranges
      for (const m of (S.merged ? S.merged(t) : [])) drawMerged(m);
      if (S.overlay) S.overlay(t, api);
      // reference boxes
      for (const r of (S.refs ? S.refs(t) : [])) { const [x, y, w, h] = box(r.box); g.save(); g.setLineDash([10, 6]); g.lineDashOffset = -t * 30; g.strokeStyle = r.col; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.restore(); rect(x - 1, y - 1, w * 0 + 8, 8, r.col); rect(x + w - 7, y + h - 7, 8, 8, r.col); }
      // selection
      const sb = S.sel ? S.sel(t) : null;
      if (sb) { const [x, y, w, h] = box(sb); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); rect(x + w - 7, y + h - 7, 12, 12, INK); rect(x + w - 5, y + h - 5, 8, 8, '#fff'); rect(x + w - 4, y + h - 4, 6, 6, INK); }
      g.restore();
    }
    function drawMerged(m) {
      const [x, y, w, h] = box([m.c0, m.c1, m.r0, m.r1]);
      const pop = m.pop || 1, z = CAM.z;
      g.save();
      if (pop !== 1) { g.translate(x + w / 2, y + h / 2); g.scale(pop, pop); g.translate(-(x + w / 2), -(y + h / 2)); }
      rect(x, y, w, h, m.fill || '#ffffff');
      if (m.flash > 0) rect(x, y, w, h, `rgba(255,255,255,${m.flash})`);
      const lw = (m.lw || 1.2) * Math.max(1, z * 0.8); g.lineWidth = lw; g.strokeStyle = m.border || INK; g.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
      for (const it of m.items || []) {
        let sz = it.sz * z; const f = () => `${it.w || 700} ${sz}px ${UI}`;
        const pad = (it.pad != null ? it.pad : 5) * z;
        while (tw(it.s, f()) > w - 2 * pad && sz > 6) sz *= 0.95;
        const yy = y + h * (it.y != null ? it.y : 0.5) + 1;
        const xx = it.a === 'r' ? x + w - pad : it.a === 'c' ? x + w / 2 : x + pad;
        text(it.s, xx, yy, f(), it.col || INK, it.a === 'r' ? 'right' : it.a === 'c' ? 'center' : 'left');
      }
      g.restore();
    }

    // ---- headers ----
    function drawHeaders(t) {
      const z = CAM.z, sb = S.sel ? S.sel(t) : null, top = SHEET_Y - HDR;
      rect(0, top, W, HDR, '#ecebe6');
      g.save(); g.beginPath(); g.rect(ROWH_W, top, VW, HDR); g.clip();
      const xl = CAM.x - (VCX - ROWH_W) / z, xr = CAM.x + (W - VCX) / z;
      let i0 = 0; while (i0 < NC && colX(i0 + 1) < xl) i0++;
      const fsz = Math.min(26, 17 * Math.sqrt(Math.max(1, z)));
      for (let i = i0; colX(i) < xr && i < NC + 40; i++) {
        const x = XC(i), w = XC(i + 1) - x, on = sb && i >= sb[0] && i <= sb[1];
        if (w >= 1) {
          if (on) rect(x, top, w, HDR, '#ffd98a');
          if (w > 20) text(colName(i), x + w / 2, top + HDR / 2 + 1, `${on ? 700 : 500} ${fsz}px ${UI}`, on ? INK : '#55554f', 'center');
          line(x + 0.5, top + 5, x + 0.5, SHEET_Y, '#c4c3bc');
        }
        for (const h of S.hidden || []) if (h.cols.includes(i) && colW(i) < 1.5) { const col = h.clue ? mix('#5b5b55', '#e8382d', seg(t, h.clue, h.clue + 0.3)) : '#5b5b55'; line(x - 2, top + 4, x - 2, SHEET_Y - 1, col, 2); line(x + 3, top + 4, x + 3, SHEET_Y - 1, col, 2); }
      }
      g.restore();
      line(0, SHEET_Y - 0.5, W, SHEET_Y - 0.5, '#9a9a94');
      rect(0, SHEET_Y, ROWH_W, VH, '#ecebe6');
      g.save(); g.beginPath(); g.rect(0, SHEET_Y, ROWH_W, VH); g.clip();
      const j0 = Math.max(0, Math.floor((CAM.y - (VCY - SHEET_Y) / z) / RH)), j1 = Math.ceil((CAM.y + (SHEET_B - VCY) / z) / RH);
      for (let j = j0; j <= j1; j++) {
        const y = YR(j), h = YR(j + 1) - y, on = sb && j >= sb[2] && j <= sb[3];
        if (on) rect(0, y, ROWH_W, h, '#ffd98a');
        if (h > 14) text(String(j + 1), ROWH_W - 10, y + h / 2 + 1, `${on ? 700 : 500} ${Math.min(fsz, h - 2)}px ${UI}`, on ? INK : '#5a5a54', 'right');
        line(8, y + 0.5, ROWH_W, y + 0.5, '#cfcec8');
      }
      g.restore();
      line(ROWH_W - 0.5, top, ROWH_W - 0.5, SHEET_B, '#9a9a94');
      rect(0, top, ROWH_W, HDR, '#e0dfd9');
      g.fillStyle = '#a8a8a2'; g.beginPath(); g.moveTo(ROWH_W - 8, SHEET_Y - 8); g.lineTo(ROWH_W - 8, SHEET_Y - HDR + 10); g.lineTo(ROWH_W - HDR + 10, SHEET_Y - 8); g.fill();
    }

    // ---- chrome (never moves) ----
    function appIcon(x, y, s) { rect(x, y, s, s, INK); const q = s / 3, cols = ['#b8f25a', '#e8382d', '#2a2f6c', AMBER, '#b8f25a', '#e8382d', '#dfe6f3', '#b8f25a', '#2a2f6c']; for (let n = 0; n < 9; n++) rect(x + (n % 3) * q + 1, y + Math.floor(n / 3) * q + 1, q - 2, q - 2, cols[n]); }
    function formulaLine(t) {
      let f = null; for (const q of FX) if (t >= q.t0) f = q;
      if (!f) return { parts: S.fx0 || [], name: S.name0 || 'A1', caret: false };
      if (f.enter != null && t >= f.enter) return { parts: f.after || f.parts, name: f.nameAfter || f.name, caret: false };
      const n = Math.floor(seg(t, f.t0, f.t1) * f.flat.length + 1e-6); const L = f.flat.slice(0, n);
      const parts = []; for (const [ch, c] of L) { if (parts.length && parts[parts.length - 1][1] === c) parts[parts.length - 1][0] += ch; else parts.push([ch, c]); }
      return { parts, name: f.name, caret: true };
    }
    function drawChrome(t) {
      rect(0, 0, W, TITLE_H, '#dcdbd5');
      for (let n = 0; n < 3; n++) { g.fillStyle = '#c6c5bf'; g.beginPath(); g.arc(26 + n * 28, TITLE_H / 2, 9, 0, 7); g.fill(); }
      appIcon(118, 17, 24); text(S.file || 'sheet.sheet', 152, TITLE_H / 2 + 1, `600 22px ${UI}`, '#333');
      text(S.saved && t >= S.saved ? 'Saving…' : 'Saved', W - 22, TITLE_H / 2 + 1, `20px ${UI}`, '#7a7a74', 'right');
      line(0, TITLE_H - 0.5, W, TITLE_H - 0.5, '#b5b4ae');
      const ty = TITLE_H; rect(0, ty, W, TOOL_H, '#f1f0eb'); const m = ty + TOOL_H / 2; let x = 16;
      const btn = (w, draw, pressed) => { if (pressed) { rect(x, ty + 9, w, TOOL_H - 18, '#ffe2a3'); g.strokeStyle = '#c9a24f'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, ty + 9.5, w - 1, TOOL_H - 19); } draw(x); x += w + 6; };
      const sep = () => { line(x + 3, ty + 14, x + 3, ty + TOOL_H - 14, '#c8c7c1', 1.5); x += 14; };
      const arrow = (cx, flip) => { g.save(); g.translate(cx, m); if (flip) g.scale(-1, 1); g.strokeStyle = '#444'; g.lineWidth = 2.6; g.beginPath(); g.arc(1, 3, 9, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); tri(-8, 2, 5, '#444', 'down'); g.restore(); };
      btn(40, (a) => arrow(a + 20, false), S.undo && S.undo(t)); btn(40, (a) => arrow(a + 20, true)); sep();
      btn(150, (a) => { rect(a, m - 18, 150, 36, '#fff'); g.strokeStyle = '#bbbab4'; g.lineWidth = 1.5; g.strokeRect(a + 0.5, m - 17.5, 149, 35); text('Inter', a + 12, m + 1, `21px ${UI}`, '#222'); tri(a + 134, m, 6, '#666'); });
      btn(64, (a) => { rect(a, m - 18, 64, 36, '#fff'); g.strokeStyle = '#bbbab4'; g.strokeRect(a + 0.5, m - 17.5, 63, 35); text('11', a + 12, m + 1, `21px ${UI}`, '#222'); tri(a + 50, m, 6, '#666'); }); sep();
      btn(40, (a) => text('B', a + 20, m + 1, `800 24px ${UI}`, '#222', 'center'));
      btn(40, (a) => text('I', a + 20, m + 1, `italic 500 24px ${UI}`, '#222', 'center')); sep();
      btn(46, (a) => { g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(a + 12, m - 13, 20, 17); line(a + 9, m + 12, a + 37, m + 12, AMBER, 6); });
      btn(40, (a) => text('$', a + 20, m + 1, `700 24px ${UI}`, '#222', 'center'), S.dollar && S.dollar(t));
      btn(40, (a) => text('Σ', a + 20, m + 1, `500 26px ${UI}`, '#222', 'center')); sep();
      btn(W - x - 16, (a) => { ['#17120a', '#b8f25a', '#e8382d', '#2a2f6c', AMBER].forEach((c, n) => rect(a + 12 + n * 8, m - 11, 8, 22, c)); text(S.cfLabel || 'Conditional format', a + 64, m + 1, `600 21px ${UI}`, '#222'); }, S.cfOn && S.cfOn(t));
      line(0, ty + TOOL_H - 0.5, W, ty + TOOL_H - 0.5, '#c8c7c1');
      // formula bar: the dialogue
      const fy = TITLE_H + TOOL_H, fm = fy + FBAR_H / 2 + 1; rect(0, fy, W, FBAR_H, '#f8f7f3');
      const F = formulaLine(t);
      rect(14, fy + 30, 150, FBAR_H - 60, '#fff'); g.strokeStyle = '#b3b2ac'; g.lineWidth = 1.5; g.strokeRect(14.5, fy + 30.5, 149, FBAR_H - 61);
      let nf = 26; while (tw(F.name, `700 ${nf}px ${UI}`) > 118 && nf > 12) nf--;
      text(F.name, 26, fm, `700 ${nf}px ${UI}`, INK); tri(150, fm, 6, '#777');
      text('fx', 196, fm, `italic 700 28px ${UI}`, '#333', 'center');
      rect(226, fy + 14, W - 240, FBAR_H - 28, '#fff'); g.strokeStyle = '#b3b2ac'; g.strokeRect(226.5, fy + 14.5, W - 241, FBAR_H - 29);
      const full = F.parts.map((p) => p[0]).join(''); let fz = 46; while (tw(full + ' ', `700 ${fz}px ${UI}`) > W - 290 && fz > 22) fz--;
      let fx = 244; for (const [s, col] of F.parts) { text(s, fx, fm, `700 ${fz}px ${UI}`, col); fx += tw(s, `700 ${fz}px ${UI}`); }
      if (F.caret && Math.floor(t * 8) % 2 === 0) rect(fx + 4, fy + 30, 4, FBAR_H - 60, INK);
      line(0, fy + FBAR_H - 0.5, W, fy + FBAR_H - 0.5, '#b5b4ae');
      // tabs + status
      const by = SHEET_B; rect(0, by, W, TABS_H, '#e5e4de'); line(0, by + 0.5, W, by + 0.5, '#9a9a94');
      tri(24, by + TABS_H / 2, 8, '#888', 'left'); tri(50, by + TABS_H / 2, 8, '#888', 'right');
      let tx = 76;
      for (const [name, on] of (S.tabs || [['Sheet1', true]])) {
        const f = `${on ? 700 : 500} 22px ${UI}`, w = tw(name, f) + 40;
        if (on) { rect(tx, by, w, TABS_H - 4, '#fff'); line(tx, by + TABS_H - 4, tx + w, by + TABS_H - 4, AMBER, 4); }
        text(name, tx + w / 2, by + TABS_H / 2, f, on ? INK : '#555', 'center'); line(tx + w + 0.5, by + 8, tx + w + 0.5, by + TABS_H - 8, '#b5b4ae'); tx += w;
      }
      const sy = by + TABS_H, sm = sy + STAT_H / 2 + 1; rect(0, sy, W, STAT_H, INK);
      const [mode, msg] = S.status ? S.status(t) : ['Ready', ''];
      rect(0, sy, 116, STAT_H, mode === 'Recalc' ? AMBER : mode === 'Ready' ? INK : '#3a3326');
      text(mode, 58, sm, `700 20px ${UI}`, mode === 'Recalc' ? INK : '#fff', 'center');
      text(msg, 134, sm, `500 20px ${UI}`, 'rgba(255,255,255,0.85)');
      text(Math.round(CAM.z * 100) + '%', W - 22, sm, `700 20px ${UI}`, '#fff', 'right');
    }

    // ---- captions: a cell comment docked low (above the platform's own buttons) ----
    const CAPS = S.caps || [];
    function drawCaps(t) {
      const c = window.capAt(CAPS, t); if (!c) return;
      const f = `800 52px ${UI}`, w = Math.min(W - 80, tw(c.s, f) + 64), x = 40, y = S.capY || 1452, h = 96;
      const k = eo(seg(t, c.t0, c.t0 + 0.1));
      g.save(); g.globalAlpha = k;
      rect(x + 6, y + 6, w, h, 'rgba(0,0,0,0.18)');
      rect(x, y, w, h, '#fff4c7'); g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      g.fillStyle = '#e8382d'; g.beginPath(); g.moveTo(x + w - 22, y); g.lineTo(x + w, y); g.lineTo(x + w, y + 22); g.fill();
      let fz = 52; while (tw(c.s, `800 ${fz}px ${UI}`) > w - 56 && fz > 30) fz--;
      text(c.s, x + 30, y + h / 2 + 2, `800 ${fz}px ${UI}`, INK);
      g.restore();
    }

    function render(t) {
      setup(t);
      rect(0, 0, W, H, '#ffffff');
      drawSheet(t); drawHeaders(t); drawChrome(t);
      if (S.screen) S.screen(t, api);
      drawCaps(t);
    }
    window.render = render; window.DUR = S.DUR; window.EV = EV;
    window.TEXTS = (t) => { const c = window.capAt(CAPS, t); return c ? [c.s] : []; };
    return api;
  };
})();

// base.js: shared helpers for the canvas films of the week of 7 Dec (experimental styles). window.B
(function () {
  const cv = document.getElementById('c'), c = cv.getContext('2d');
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
  const eio = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), eo = (u) => 1 - Math.pow(1 - u, 3), ei = (u) => u * u * u;
  const back = (u, s = 1.7) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2));
  const F = (w, s, fam = 'Inter') => `${w} ${s}px ${fam}`;
  const at = (w, n = 1) => { let k = 0; for (const x of window.WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w + ' #' + n); };
  const END = () => window.WORDS[window.WORDS.length - 1][2];
  function fit(txt, w, px, max, fam = 'Inter') { c.save(); c.font = F(w, px, fam); while (c.measureText(txt).width > max && px > 16) { px -= 2; c.font = F(w, px, fam); } c.restore(); return px; }
  function text(s, x, y, font, col, al = 'left', a = 1, stroke = null, sw = 0) { c.save(); c.globalAlpha *= a; c.font = font; c.textAlign = al; c.textBaseline = 'alphabetic'; if (stroke) { c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = sw; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
  function logo(x, y, w, a = 1, plate = null) { const L = window.LOGO; if (!L || !L.naturalWidth || a <= 0) return; const h = w * L.naturalHeight / L.naturalWidth; c.save(); c.globalAlpha *= a; if (plate) { c.fillStyle = plate; c.beginPath(); c.roundRect(x - 28, y - 22, w + 56, h + 44, 12); c.fill(); } c.drawImage(L, x, y, w, h); c.restore(); }
  function shake(t, t0, amp = 14, d = 0.35) { const u = seg(t, t0, t0 + d); if (u <= 0 || u >= 1) return [0, 0]; const k = (1 - u) * (1 - u) * amp; return [Math.sin(t * 91) * k, Math.cos(t * 73) * k]; }
  window.B = { c, W: 1080, H: 1920, clamp, lerp, seg, eio, eo, ei, back, F, at, END, fit, text, logo, shake };
})();

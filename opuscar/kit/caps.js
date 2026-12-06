// caps.js: phrase captions from vo/words.json (film time). Shared by the week-of-7-Dec films.
// makeCaps(words, {fix: {heard: shown}, max: 24}) -> [{t0, t1, s}]
window.makeCaps = function (words, o = {}) {
  const fix = o.fix || {}, max = o.max || 24, out = [];
  let cur = [], t0 = null;
  const flush = () => { if (cur.length) out.push({ t0, s: cur.join(' ') }); cur = []; t0 = null; };
  words.forEach(([w0, a]) => {
    let w = fix[w0] !== undefined ? fix[w0] : w0;
    if (!w) return;
    const len = cur.join(' ').length;
    const ends = /[.?!]$/.test(w);
    if (cur.length && len + 1 + w.length > max + (ends && w.length <= 8 ? 8 : 0)) flush();
    if (t0 === null) t0 = a;
    cur.push(w);
    if (/[.?!:]$/.test(w) || (/,$/.test(w) && cur.join(' ').length >= 12)) flush();
  });
  flush();
  const last = words.length ? words[words.length - 1][2] : 0;
  out.forEach((c, i) => { c.t1 = i + 1 < out.length ? out[i + 1].t0 : last + 0.35; });
  return out;
};
window.capAt = (caps, t) => caps.find((c) => t >= c.t0 && t < c.t1) || null;

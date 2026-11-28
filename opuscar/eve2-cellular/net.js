// "How your reading travels" (LynxFlow evening lesson 2): the route of one blood-pressure reading, drawn as a metro schematic.
// An explanatory diagram, not a map of any real network. Units: G = 1 grid step = 100 world units; x east, y south.
// Stations: id: [x, y, name, second line, tier] (tier 1 hub, 2 interchange, 3 named stop, 4 unnamed).
(function () {
const G = 100;
const ST = {
  CUFF: [0, 0, 'Your BP cuff', 'takes the reading', 1],
  CHIP: [0, 1.2, 'Cellular chip', 'built into the cuff', 3],
  TOWER: [0, 3.4, 'Cell tower', 'mobile network', 2],
  WT: [-3, 3.4, '', '', 4], ET: [3, 3.4, '', '', 4],
  CLOUD: [0, 5.8, 'Secure cloud server', 'stores the reading', 1],
  WEB: [0, 8.0, 'LynxFlow web app', 'your readings, in one place', 1],
  YOU: [-2, 8.9, 'You', '', 3], FAM: [0, 9.2, 'Family', '', 3], CARE: [2, 8.9, 'Care team', '', 3],
};
const LINES = [
  { id: 'N', color: '#24346E', route: ['WT', 'TOWER', 'ET'] },                    // the mobile network (already there)
  { id: 'R', color: '#F2683A', route: ['CUFF', 'CHIP', 'TOWER', 'CLOUD', 'WEB'] }, // the reading's route (LynxFlow orange, the accent)
  { id: 'Y', color: '#0094D8', route: ['WEB', '/', 'YOU'] },
  { id: 'F', color: '#5FA82E', route: ['WEB', 'FAM'] },
  { id: 'C', color: '#8E4FA0', route: ['WEB', '/', 'CARE'] },
];
function pt(it) {
  if (typeof it === 'string') { const s = ST[it]; if (!s) throw new Error('no station ' + it); return [s[0], s[1]]; }
  if (typeof it[0] === 'string') { const s = ST[it[0]]; return [s[0] + it[1], s[1] + it[2]]; }
  return [it[0], it[1]];
}
const sid = it => typeof it === 'string' ? it : (typeof it[0] === 'string' ? it[0] : null);
function expand(route) {
  const out = [], ids = []; let diagFirst = false;
  for (const it of route) {
    if (it === '/') { diagFirst = true; continue; }
    const p = pt(it);
    if (out.length) {
      const a = out[out.length - 1], dx = p[0] - a[0], dy = p[1] - a[1], ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax > 1e-6 && ay > 1e-6 && Math.abs(ax - ay) > 1e-6) {
        const d = Math.min(ax, ay), sx = Math.sign(dx), sy = Math.sign(dy);
        out.push(diagFirst ? [a[0] + sx * d, a[1] + sy * d] : [p[0] - sx * d, p[1] - sy * d]); ids.push(null);
      }
    }
    out.push(p); ids.push(sid(it)); diagFirst = false;
  }
  return { pts: out, ids };
}
window.NET = { G, ST, LINES, WATER: [], LINKS: [], pt, sid, expand };
})();

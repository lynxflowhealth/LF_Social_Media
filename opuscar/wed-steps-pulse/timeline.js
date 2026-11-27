// "Steps and your pulse" — tempo grid, data and every timed event. Single source of truth for picture, score, foley.
// 90 BPM, 4/4. A beat = 2/3 s = 16 frames at 24 fps; a 16th = 4 frames. 30 beats = 20.0 s.
export const BPM = 90, B = 60 / BPM, BAR = 4 * B;
export const T = k => k * B;
export const DUR = 20.0;

// Illustrative example (not real patient data) — the week plan's numbers, unchanged.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const STEPS = [3200, 4100, 5200, 6100, 7000, 7600, 8200];
export const PULSE = [74, 73, 72, 71, 70, 69, 68];

// key times (seconds)
export const K = {
  question: [0.3, 2.45],                  // "Walked more this week?" (blue)
  base: [2.85, 3.35],                     // x baseline ruled
  title: [2.9, 3.6], sub: [3.3, 3.95],
  land: i => T(5 + i),                    // bar i lands on beat 5+i (3.33 … 7.33)
  yaxis: [4.3, 5.0],                      // steps axis grows when "steps" is said
  pull: [6.0, 7.8],
  stop: 8.0, resume: T(13),               // true silence 8.0–8.667
  ratchet: [T(13), T(13.5), T(14)],       // x rescale: days → steps, three clicks
  collapse: [9.3, 9.75],                  // bars fold into dots
  move: [9.75, 10.6],                     // dots travel to their pulse height (staggered)
  pulseAxis: [9.0, 9.8],
  trend: [11.0, 12.0],                    // pencil draws the falling line through the dots
  note: [12.05, 13.2],                    // Sunday note (blue)
  flip: [T(20), T(20) + .45],             // pencil flips to red on beat 20 (13.33)
  label: [13.85, 15.6],                   // "Illustrative example — not real patient data" (red)
  stamp: T(24),                           // LynxFlow logo stamp on beat 24 (16.0)
  strike: [16.05, 16.45], correct: [16.5, 17.5],
  cta: [17.6, 19.0], exit: [19.1, 19.8],
};

// chart geometry (world units = px at zoom 1; full view centre y = -90)
export const BOX = { x0: -420, x1: 420, top: -560, bot: 120 };
export const barX = i => -340 + i * 120;
export const BARW = 70;
export const yStep = s => BOX.bot - s / 9000 * (BOX.bot - BOX.top);
export const xStep = s => BOX.x0 + (s - 2500) / 6000 * (BOX.x1 - BOX.x0);
export const yPulse = p => BOX.bot - (p - 66) / 10 * (BOX.bot - BOX.top);
export const FULL = { x: 0, y: -140, zoom: 1.08, roll: 0 };

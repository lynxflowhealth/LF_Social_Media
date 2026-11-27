import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// LynxFlow's cartoon lynx, drawn in SVG and animated entirely from data:
// - mouth: per-frame openness from the voiceover (scripts/mouth_envelope.py)
// - blinks: on a fixed, natural-looking schedule
// - head bob: small dip on each music beat
// - gestures: wave on the hook, point up when a data card appears,
//   head tilt on questions, happy bounce + thumbs-up on the CTA

export type MascotCues = {
  mouth: number[]; // 0-100 per frame
  beats: number[]; // seconds
  wave: [number, number]; // seconds
  points: number[]; // seconds a card appears
  questions: [number, number][]; // seconds spans of question lines
  cta: number; // seconds the CTA starts
};

const ORANGE_TOP = "#F79A4A";
const ORANGE_BOTTOM = "#F25A34";
const DARK = "#3B2418";
const CREAM = "#FFF4EA";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.33, 1, 0.68, 1);

// How far into a gesture window we are: 0 -> 1 -> 0 with eased in/out.
const pulse = (t: number, start: number, end: number, inT = 0.25, outT = 0.3) =>
  interpolate(t, [start, start + inT, end - outT, end], [0, 1, 1, 0], { ...clamp, easing: ease });

export const LynxMascot: React.FC<{ cues: MascotCues; size?: number }> = ({ cues, size = 520 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Mouth (smoothed in the data already).
  const open = (cues.mouth[frame] ?? 0) / 100;

  // Blink every ~2.8-4.1s, 4 frames long.
  const blinkTimes = [1.1, 4.3, 7.0, 10.6, 13.4, 16.9, 20.2, 23.5];
  const blinking = blinkTimes.some((b) => t >= b && t < b + 4 / fps);

  // Head bob: dip just after each beat.
  const lastBeat = [...cues.beats].reverse().find((b) => b <= t);
  const sinceBeat = lastBeat === undefined ? 1 : t - lastBeat;
  const bob = interpolate(sinceBeat, [0, 0.08, 0.3], [0, 7, 0], clamp);

  // Idle sway so it never looks frozen.
  const sway = Math.sin(t * 1.6) * 1.6;

  // Gestures.
  const wave = pulse(t, cues.wave[0], cues.wave[1]);
  const point = Math.max(0, ...cues.points.map((p) => pulse(t, p, p + 1.4)));
  const question = Math.max(0, ...cues.questions.map(([a, b]) => pulse(t, a, b, 0.3, 0.3)));
  const cta = interpolate(t, [cues.cta, cues.cta + 0.35], [0, 1], { ...clamp, easing: ease });
  const ctaBounce = cta > 0 ? Math.abs(Math.sin((t - cues.cta) * 6)) * 14 * cta * Math.max(0, 1 - (t - cues.cta) / 1.6) : 0;

  const headTilt = sway + question * 9 - wave * 3;
  const earTwitch = interpolate((t % 5.3) / 5.3, [0, 0.04, 0.08, 1], [0, -8, 0, 0], clamp);

  // Right arm (viewer's right): waves on the hook, points up at cards, thumbs-up on CTA.
  const waveAngle = wave * (-150 + Math.sin(t * 14) * 18);
  const pointAngle = point * -128;
  const ctaAngle = cta * -150;
  const rightArm = Math.min(waveAngle, pointAngle, ctaAngle);

  return (
    <svg width={size} height={size} viewBox="0 0 400 400" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ORANGE_TOP} />
          <stop offset="100%" stopColor={ORANGE_BOTTOM} />
        </linearGradient>
      </defs>

      <g transform={`translate(0 ${-ctaBounce})`}>
        {/* Body */}
        <path d="M95 400 C95 300 140 268 200 268 C260 268 305 300 305 400 Z" fill="url(#fur)" />
        <path d="M150 400 C150 330 170 300 200 300 C230 300 250 330 250 400 Z" fill={CREAM} />

        {/* Left arm (resting) */}
        <g transform={`rotate(${-question * 10} 120 310)`}>
          <rect x="88" y="300" width="42" height="96" rx="21" fill="url(#fur)" />
        </g>

        {/* Right arm (gestures) */}
        <g transform={`rotate(${rightArm} 282 312)`}>
          <rect x="268" y="300" width="42" height="100" rx="21" fill="url(#fur)" />
          <circle cx="289" cy="398" r="22" fill={CREAM} />
          {/* pointing finger / thumb, visible only while gesturing */}
          <rect x="282" y="408" width="14" height={26 * Math.max(point, cta)} rx="7" fill={CREAM} />
        </g>

        {/* Head */}
        <g transform={`translate(0 ${bob}) rotate(${headTilt} 200 250)`}>
          {/* Ears with tufts */}
          <g transform={`rotate(${earTwitch} 120 110)`}>
            <path d="M92 150 L118 40 L168 118 Z" fill="url(#fur)" />
            <path d="M108 132 L120 70 L150 118 Z" fill="#FFD9BF" />
            <path d="M118 40 L114 8 L126 38 Z" fill={DARK} />
          </g>
          <path d="M308 150 L282 40 L232 118 Z" fill="url(#fur)" />
          <path d="M292 132 L280 70 L250 118 Z" fill="#FFD9BF" />
          <path d="M282 40 L286 8 L274 38 Z" fill={DARK} />

          {/* Face */}
          <ellipse cx="200" cy="175" rx="122" ry="112" fill="url(#fur)" />
          {/* Cheek ruff */}
          <path d="M84 190 L60 225 L100 222 L84 252 L130 240 Z" fill="url(#fur)" />
          <path d="M316 190 L340 225 L300 222 L316 252 L270 240 Z" fill="url(#fur)" />
          {/* Muzzle */}
          <ellipse cx="200" cy="222" rx="70" ry="54" fill={CREAM} />
          {/* Flow stripes (nod to the logo) */}
          <path d="M150 92 Q170 110 160 135" stroke={CREAM} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M250 92 Q230 110 240 135" stroke={CREAM} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M200 78 L200 118" stroke={CREAM} strokeWidth="7" strokeLinecap="round" opacity="0.8" />

          {/* Eyes */}
          {[150, 250].map((x) =>
            blinking ? (
              <path key={x} d={`M${x - 20} 168 Q${x} 178 ${x + 20} 168`} stroke={DARK} strokeWidth="6" fill="none" strokeLinecap="round" />
            ) : (
              <g key={x}>
                <ellipse cx={x} cy="165" rx="22" ry={24 + cta * 2} fill="white" />
                <circle cx={x + 3} cy={168 - question * 4} r="13" fill={DARK} />
                <circle cx={x + 8} cy={162 - question * 4} r="4.5" fill="white" />
              </g>
            ),
          )}
          {/* Brows: raise on questions */}
          <path d={`M126 ${132 - question * 10} Q150 ${122 - question * 12} 172 ${134 - question * 6}`} stroke={DARK} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d={`M228 ${134 - question * 4} Q250 ${122 - question * 6} 274 ${132 - question * 4}`} stroke={DARK} strokeWidth="6" fill="none" strokeLinecap="round" />

          {/* Nose */}
          <path d="M186 202 Q200 196 214 202 Q207 214 200 216 Q193 214 186 202 Z" fill={DARK} />

          {/* Mouth: a smile line when closed, an open mouth when speaking */}
          {open < 0.08 ? (
            <path d={`M176 232 Q200 ${248 + cta * 8} 224 232`} stroke={DARK} strokeWidth="5.5" fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <path
                d={`M174 230 Q200 ${232 + 46 * open} 226 230 Q200 ${236 + 4 * open} 174 230 Z`}
                fill="#6B2A1E"
                stroke={DARK}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <ellipse cx="200" cy={238 + 26 * open} rx={10 + 6 * open} ry={4 + 6 * open} fill="#F27B7B" opacity={open > 0.25 ? 1 : 0} />
            </g>
          )}
          {/* Whiskers */}
          <path d="M140 222 L100 214 M140 232 L98 236 M260 222 L300 214 M260 232 L302 236" stroke={DARK} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        </g>
      </g>
    </svg>
  );
};

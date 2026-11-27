import { Easing, Interactive, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Visual } from "./scripts";
import { CARD, CARD_BORDER, FONT, MUTED } from "./brand";

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const cardStyle: React.CSSProperties = {
  background: CARD,
  border: `2px solid ${CARD_BORDER}`,
  borderRadius: 36,
  padding: "36px 44px",
  fontFamily: FONT,
  color: "white",
};

const Chart: React.FC<{ v: Extract<Visual, { type: "chart" }>; accent: string; compact?: boolean }> = ({ v, accent, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 860;
  const H = compact ? 300 : 520;
  const pad = 40;
  const min = Math.min(...v.values);
  const max = Math.max(...v.values);
  const range = max - min || 1;
  const pts = v.values.map((val, i) => [
    pad + (i / (v.values.length - 1)) * (W - pad * 2),
    H - pad - ((val - min) / range) * (H - pad * 2),
  ]);
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const progress = interpolate(frame, [0.3 * fps, 2.6 * fps], [0, 1], { ...clamp, easing: ease });
  const shownCount = Math.ceil(progress * v.values.length);
  const last = v.values[Math.max(0, shownCount - 1)];
  const fmt = (n: number) => n.toLocaleString("en-US");

  return (
    <Interactive.Div name="Chart card" style={{ ...cardStyle, width: 940 }}>
      <div style={{ fontSize: 40, color: MUTED, fontWeight: 600 }}>{v.label}</div>
      <div style={{ fontSize: 96, fontWeight: 800, marginTop: 6 }}>
        {fmt(last)} <span style={{ fontSize: 44, color: MUTED, fontWeight: 600 }}>{v.unit}</span>
      </div>
      <svg width={W} height={H} style={{ marginTop: 10, marginLeft: -20 }}>
        {[0, 0.5, 1].map((g) => (
          <line key={g} x1={pad} x2={W - pad} y1={pad + g * (H - pad * 2)} y2={pad + g * (H - pad * 2)} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
        ))}
        <path d={d} fill="none" stroke={accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
        {pts.slice(0, shownCount).map(([x, y], i) => {
          const isHi = i === v.highlight;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={isHi ? interpolate(frame, [2.8 * fps, 3.4 * fps], [12, 22], { ...clamp, easing: ease }) : 9}
              fill={isHi ? "#FF6B5E" : accent}
              stroke="#0B1F3A"
              strokeWidth={4}
            />
          );
        })}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, color: MUTED }}>
        <span>Low {fmt(min)}</span>
        <span>High {fmt(max)}</span>
      </div>
    </Interactive.Div>
  );
};

const Cards: React.FC<{ v: Extract<Visual, { type: "cards" }>; accent: string }> = ({ v, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const big = v.cards.length === 1 && v.cards[0].value.length <= 6;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32, width: 920 }}>
      {v.cards.map((c, i) => {
        const start = (0.2 + i * 0.35) * fps;
        return (
          <Interactive.Div
            key={c.label}
            name={`Card ${c.label}`}
            style={{
              ...cardStyle,
              opacity: interpolate(frame, [start, start + 0.5 * fps], [0, 1], { ...clamp, easing: ease }),
              translate: interpolate(frame, [start, start + 0.7 * fps], ["0px 60px", "0px 0px"], { ...clamp, easing: ease }),
              borderLeft: `14px solid ${accent}`,
            }}
          >
            <div style={{ fontSize: 42, color: MUTED, fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: big ? 200 : 104, fontWeight: 800, lineHeight: 1.05 }}>{c.value}</div>
            {c.note ? <div style={{ fontSize: 40, color: MUTED, marginTop: 6 }}>{c.note}</div> : null}
          </Interactive.Div>
        );
      })}
    </div>
  );
};

const Merge: React.FC<{ v: Extract<Visual, { type: "merge" }>; accent: string }> = ({ v, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const R = 360;
  const pull = interpolate(frame, [3.5 * fps, 6.5 * fps], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const hub = interpolate(frame, [5.5 * fps, 7 * fps], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", width: 980, height: 980, fontFamily: FONT }}>
      {v.sources.map((s, i) => {
        const a = (i / v.sources.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / 4;
        const r = R * (1 - pull * 0.72);
        const appear = interpolate(frame, [(0.2 + i * 0.4) * fps, (0.7 + i * 0.4) * fps], [0, 1], { ...clamp, easing: ease });
        return (
          <Interactive.Div
            key={s}
            name={`Source ${s}`}
            style={{
              position: "absolute",
              left: 490 + Math.cos(a) * r - 170,
              top: 490 + Math.sin(a) * r - 60,
              width: 340,
              height: 120,
              borderRadius: 60,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 46,
              fontWeight: 700,
              color: "white",
              background: CARD,
              border: `2px solid ${CARD_BORDER}`,
              opacity: appear * (1 - hub * 0.85),
              scale: interpolate(appear, [0, 1], [0.6, 1], { ...clamp, output: "perceptual-scale" }),
            }}
          >
            {s}
          </Interactive.Div>
        );
      })}
      <Interactive.Div
        name="Hub"
        style={{
          position: "absolute",
          left: 490 - 230,
          top: 490 - 230,
          width: 460,
          height: 460,
          borderRadius: 230,
          background: accent,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#05202A",
          opacity: hub,
          scale: interpolate(hub, [0, 1], [0.4, 1], { ...clamp, output: "perceptual-scale" }),
          boxShadow: `0 0 120px ${accent}`,
        }}
      >
        <div style={{ fontSize: 84, fontWeight: 900 }}>{v.target}</div>
        <div style={{ fontSize: 38, fontWeight: 700 }}>one timeline</div>
      </Interactive.Div>
    </div>
  );
};

const Alert: React.FC<{ v: Extract<Visual, { type: "alert" }>; accent: string }> = ({ v, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Alert"
      style={{
        ...cardStyle,
        width: 940,
        background: "rgba(255,255,255,0.12)",
        translate: interpolate(frame, [0.2 * fps, 0.9 * fps], ["0px -160px", "0px 0px"], { ...clamp, easing: Easing.spring({ damping: 14 }) }),
        opacity: interpolate(frame, [0.2 * fps, 0.6 * fps], [0, 1], clamp),
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 900, color: "#0B1F3A" }}>L</div>
        <div style={{ fontSize: 36, color: MUTED, fontWeight: 600, flex: 1 }}>LynxFlow</div>
        <div style={{ fontSize: 34, color: MUTED }}>{v.time}</div>
      </div>
      <div style={{ fontSize: 64, fontWeight: 800, marginTop: 24 }}>{v.title}</div>
      <div style={{ fontSize: 46, color: "rgba(255,255,255,0.85)", marginTop: 12, lineHeight: 1.3 }}>{v.body}</div>
    </Interactive.Div>
  );
};

const Checklist: React.FC<{ v: Extract<Visual, { type: "checklist" }>; accent: string; itemStarts: number[] }> = ({ v, accent, itemStarts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 940 }}>
      {v.items.map((item, i) => {
        // Each item appears as the voiceover reads it.
        const start = (itemStarts[i] ?? i * 3) * fps;
        const on = interpolate(frame, [start, start + 0.5 * fps], [0, 1], { ...clamp, easing: ease });
        const tick = interpolate(frame, [start + 1.8 * fps, start + 2.2 * fps], [0, 1], clamp);
        return (
          <Interactive.Div
            key={item}
            name={`Item ${i + 1}`}
            style={{
              ...cardStyle,
              display: "flex",
              alignItems: "center",
              gap: 32,
              padding: "30px 36px",
              opacity: interpolate(on, [0, 1], [0.25, 1]),
              translate: interpolate(on, [0, 1], ["40px 0px", "0px 0px"]),
            }}
          >
            <div style={{ width: 84, height: 84, flexShrink: 0, borderRadius: 24, border: `5px solid ${accent}`, background: tick > 0.5 ? accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, fontWeight: 900, color: "#0B1F3A" }}>
              {tick > 0.5 ? "✓" : i + 1}
            </div>
            <div style={{ fontSize: 50, fontWeight: 700 }}>{item}</div>
          </Interactive.Div>
        );
      })}
    </div>
  );
};

const Quote: React.FC<{ v: Extract<Visual, { type: "quote" }>; accent: string }> = ({ v, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = v.quote.split(" ");
  return (
    <div style={{ width: 920, fontFamily: FONT, color: "white" }}>
      <div style={{ fontSize: 200, color: accent, fontWeight: 900, lineHeight: 0.6, height: 110 }}>“</div>
      <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.2 }}>
        {words.map((w, i) => (
          <span key={i} style={{ opacity: interpolate(frame, [(0.3 + i * 0.18) * fps, (0.6 + i * 0.18) * fps], [0.12, 1], clamp) }}>
            {w}{" "}
          </span>
        ))}
      </div>
      <div style={{ fontSize: 44, color: MUTED, marginTop: 36 }}>— {v.by}</div>
    </div>
  );
};

export const VisualView: React.FC<{ v: Visual; accent: string; itemStarts: number[]; compact?: boolean }> = ({ v, accent, itemStarts, compact }) => {
  switch (v.type) {
    case "chart":
      return <Chart v={v} accent={accent} compact={compact} />;
    case "cards":
      return <Cards v={v} accent={accent} />;
    case "merge":
      return <Merge v={v} accent={accent} />;
    case "alert":
      return <Alert v={v} accent={accent} />;
    case "checklist":
      return <Checklist v={v} accent={accent} itemStarts={itemStarts} />;
    case "quote":
      return <Quote v={v} accent={accent} />;
  }
};

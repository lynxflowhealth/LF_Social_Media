import { AbsoluteFill, Easing, Img, Interactive, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import timeline from "./timeline.json";
import { MusicBed } from "./MusicBed";
import type { SpeechWindow } from "./MusicBed";
import { scripts } from "./scripts";
import type { DayScript, Scene } from "./scripts";
import { BG_BOTTOM, BG_TOP, FONT, LOGO_WORDMARK, MUTED } from "./brand";
import { Captions } from "./Captions";
import { LynxMascot } from "./LynxMascot";
import { VisualView } from "./Visuals";

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type DailyShortProps = { readonly scriptId: string; readonly mascot?: boolean };

const Header: React.FC<{ s: DayScript }> = ({ s }) => (
  <div style={{ position: "absolute", top: 110, left: 80, right: 80, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT }}>
    <div style={{ display: "flex", alignItems: "center", background: "rgba(255,255,255,0.92)", padding: "12px 22px", borderRadius: 20 }}>
      <Img src={staticFile(LOGO_WORDMARK)} style={{ height: 44 }} />
    </div>
    <div style={{ fontSize: 34, fontWeight: 700, color: s.accent, border: `3px solid ${s.accent}`, borderRadius: 40, padding: "8px 26px" }}>{s.day}</div>
  </div>
);

const Hook: React.FC<{ s: DayScript; end: number }> = ({ s, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 90px" }}>
      <Interactive.Div
        name="Hook"
        style={{
          fontFamily: FONT,
          color: "white",
          fontSize: 112,
          fontWeight: 900,
          lineHeight: 1.08,
          textAlign: "center",
          marginTop: -260,
          opacity: interpolate(frame, [0, 0.35 * fps, (end - 0.4) * fps, end * fps], [0, 1, 1, 0], clamp),
          scale: interpolate(frame, [0, 0.6 * fps], [0.9, 1], { ...clamp, easing: ease, output: "perceptual-scale" }),
        }}
      >
        {s.hook}
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; accent: string; itemStarts: number[] }> = ({ scene, accent, itemStarts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = (scene.t1 - scene.t0) * fps;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        paddingTop: 260,
        opacity: interpolate(frame, [0, 0.3 * fps, dur - 0.3 * fps, dur], [0, 1, 1, 0], clamp),
      }}
    >
      <Interactive.Div name="Kicker" style={{ fontFamily: FONT, fontSize: 52, fontWeight: 800, color: accent, marginBottom: 40, letterSpacing: 1 }}>
        {scene.kicker.toUpperCase()}
      </Interactive.Div>
      <VisualView v={scene.visual} accent={accent} itemStarts={itemStarts} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ s: DayScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, marginTop: -260 }}>
      <Interactive.Div
        name="CTA"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], clamp),
          scale: interpolate(frame, [0, 0.6 * fps], [0.85, 1], { ...clamp, easing: ease, output: "perceptual-scale" }),
        }}
      >
        <div style={{ background: "white", padding: "22px 36px", borderRadius: 28 }}>
          <Img src={staticFile(LOGO_WORDMARK)} style={{ height: 76 }} />
        </div>
        <div style={{ fontSize: 56, fontWeight: 700, color: s.accent, textAlign: "center", maxWidth: 900 }}>{s.cta}</div>
        <div style={{ fontSize: 44, color: MUTED }}>lynxflowhealth.com</div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

export type Timeline = {
  duration: number;
  hookEnd: number;
  scenes: { t0: number; t1: number }[];
  vo: { file: string; start: number; duration: number }[];
  captions?: string;
  speech?: SpeechWindow[];
  music?: { file: string; tempo: number; beats: number[] };
  itemStarts: number[];
  lines?: { t0: number; t1: number; text: string }[];
  mouth?: number[]; // per-frame mouth openness for the cartoon lynx
};

export const getTimeline = (id: string) => (timeline as Record<string, Timeline>)[id];

export const DailyShort: React.FC<DailyShortProps> = ({ scriptId, mascot = false }) => {
  const s = scripts.find((x) => x.id === scriptId);
  const { fps } = useVideoConfig();
  if (!s) throw new Error(`Unknown script ${scriptId}`);
  const tl = getTimeline(scriptId);
  // Scene timing follows the voiceover (see scripts/build-timeline.mjs).
  const scenes = s.scenes.map((sc, i) => ({ ...sc, t0: tl.scenes[i].t0, t1: tl.scenes[i].t1 }));
  const lastSceneEnd = Math.max(...scenes.map((x) => x.t1));
  const f = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOTTOM} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 80% 10%, ${s.accent}33 0%, transparent 45%)` }} />
      <Sequence name="Hook" durationInFrames={f(tl.hookEnd)}>
        <Hook s={s} end={tl.hookEnd} />
      </Sequence>
      {scenes.map((scene) => (
        <Sequence key={scene.kicker} name={scene.kicker} from={f(scene.t0)} durationInFrames={f(scene.t1 - scene.t0)}>
          <SceneView scene={scene} accent={s.accent} itemStarts={tl.itemStarts} />
        </Sequence>
      ))}
      <Sequence name="CTA" from={f(lastSceneEnd)}>
        <Cta s={s} />
      </Sequence>
      <Header s={s} />
      {mascot && tl.mouth ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -120, display: "flex", justifyContent: "center" }}>
          <LynxMascot
            size={540}
            cues={{
              mouth: tl.mouth,
              beats: tl.music?.beats ?? [],
              wave: [0.15, Math.min(2.2, tl.hookEnd)],
              points: scenes.map((x) => x.t0 + 0.15),
              questions: (tl.lines ?? []).filter((l) => l.text.includes("?")).map((l) => [l.t0, l.t1] as [number, number]),
              cta: lastSceneEnd,
            }}
          />
        </div>
      ) : null}
      <Captions file={tl.captions ?? `captions/${s.id}.json`} accent={s.accent} bottom={mascot ? 440 : 300} />
      {tl.music && tl.speech ? <MusicBed file={tl.music.file} speech={tl.speech} duration={tl.duration} /> : null}
      {tl.vo.map((v, i) => (
        <Audio key={v.file} name={`Voice ${i + 1}`} src={staticFile(v.file)} from={f(v.start)} durationInFrames={Math.ceil(v.duration * fps) + 2} />
      ))}
    </AbsoluteFill>
  );
};

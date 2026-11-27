import { AbsoluteFill, Easing, Img, Interactive, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { scripts } from "./scripts";
import type { DayScript, Scene } from "./scripts";
import { FONT, LOGO_WORDMARK, MUTED } from "./brand";
import { Captions } from "./Captions";
import { VisualView } from "./Visuals";
import presenterTimeline from "./presenter-timeline.json";
import { MusicBed } from "./MusicBed";
import type { SpeechWindow } from "./MusicBed";

// v2 layout: a lip-synced presenter fills the frame; data cards, hook and
// captions sit in the lower half so her face stays clear.

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type PresenterShortProps = {
  readonly scriptId: string;
  readonly video: string; // lip-synced presenter clip in public/
  readonly audio: string; // single-take voiceover in public/
  readonly captions: string; // aligned Caption JSON in public/
};

type PTimeline = {
  duration: number;
  hookEnd: number;
  scenes: { t0: number; t1: number }[];
  speech?: SpeechWindow[];
  music?: { file: string; tempo: number; beats: number[] };
};
export const getPresenterTimeline = (id: string) => (presenterTimeline as Record<string, PTimeline>)[id];

const Header: React.FC<{ s: DayScript }> = () => (
  <div style={{ position: "absolute", top: 90, left: 70, display: "flex", alignItems: "center", background: "rgba(255,255,255,0.92)", padding: "14px 24px", borderRadius: 22 }}>
    <Img src={staticFile(LOGO_WORDMARK)} style={{ height: 46 }} />
  </div>
);

const Hook: React.FC<{ s: DayScript; end: number }> = ({ s, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520 }}>
      <Interactive.Div
        name="Hook"
        style={{
          fontFamily: FONT,
          color: "white",
          fontSize: 88,
          fontWeight: 900,
          lineHeight: 1.08,
          textAlign: "center",
          maxWidth: 920,
          padding: "28px 36px",
          borderRadius: 32,
          background: "rgba(5,14,30,0.78)",
          borderBottom: `10px solid ${s.accent}`,
          opacity: interpolate(frame, [0, 0.3 * fps, (end - 0.35) * fps, end * fps], [0, 1, 1, 0], clamp),
          scale: interpolate(frame, [0, 0.5 * fps], [0.9, 1], { ...clamp, easing: ease, output: "perceptual-scale" }),
        }}
      >
        {s.hook}
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const SceneCard: React.FC<{ scene: Scene; accent: string }> = ({ scene, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = (scene.t1 - scene.t0) * fps;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 590 }}>
      <Interactive.Div
        name="Data card"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "26px 10px 6px",
          borderRadius: 40,
          background: "rgba(5,14,30,0.82)",
          opacity: interpolate(frame, [0, 0.3 * fps, dur - 0.3 * fps, dur], [0, 1, 1, 0], clamp),
          translate: interpolate(frame, [0, 0.5 * fps], ["0px 60px", "0px 0px"], { ...clamp, easing: ease }),
          scale: 0.52,
          transformOrigin: "bottom center",
        }}
      >
        <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 800, color: accent, marginBottom: 20 }}>{scene.kicker.toUpperCase()}</div>
        <VisualView v={scene.visual} accent={accent} itemStarts={[]} compact />
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ s: DayScript }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520 }}>
      <Interactive.Div
        name="CTA"
        style={{
          fontFamily: FONT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          padding: "30px 48px",
          borderRadius: 36,
          background: "rgba(5,14,30,0.85)",
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], clamp),
          scale: interpolate(frame, [0, 0.5 * fps], [0.85, 1], { ...clamp, easing: ease, output: "perceptual-scale" }),
        }}
      >
        <div style={{ background: "white", padding: "18px 30px", borderRadius: 24 }}>
          <Img src={staticFile(LOGO_WORDMARK)} style={{ height: 64 }} />
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: "white", textAlign: "center", maxWidth: 820 }}>{s.cta}</div>
        <div style={{ fontSize: 38, color: MUTED }}>lynxflowhealth.com</div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

export const PresenterShort: React.FC<PresenterShortProps> = ({ scriptId, video, audio, captions }) => {
  const s = scripts.find((x) => x.id === scriptId);
  const { fps } = useVideoConfig();
  if (!s) throw new Error(`Unknown script ${scriptId}`);
  const tl = getPresenterTimeline(scriptId);
  const scenes = s.scenes.map((sc, i) => ({ ...sc, t0: tl.scenes[i].t0, t1: tl.scenes[i].t1 }));
  const lastSceneEnd = Math.max(...scenes.map((x) => x.t1));
  const f = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#050E1E" }}>
      {/* Presenter video is muted: the clean voiceover track is played separately. */}
      <Video src={staticFile(video)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,14,30,0.35) 0%, transparent 18%, transparent 55%, rgba(5,14,30,0.55) 100%)" }} />
      <Sequence name="Hook" durationInFrames={f(tl.hookEnd)}>
        <Hook s={s} end={tl.hookEnd} />
      </Sequence>
      {scenes.map((scene) => (
        <Sequence key={scene.kicker} name={scene.kicker} from={f(scene.t0)} durationInFrames={f(scene.t1 - scene.t0)}>
          <SceneCard scene={scene} accent={s.accent} />
        </Sequence>
      ))}
      <Sequence name="CTA" from={f(lastSceneEnd)}>
        <Cta s={s} />
      </Sequence>
      <Header s={s} />
      <Captions file={captions} accent={s.accent} />
      <Audio src={staticFile(audio)} name="Voiceover" />
      {tl.music && tl.speech ? <MusicBed file={tl.music.file} speech={tl.speech} duration={tl.duration} /> : null}
    </AbsoluteFill>
  );
};

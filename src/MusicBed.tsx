import { interpolate, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";

// Background music that ducks under the voice.
// Keep these numbers in sync with scripts/audio_check.py, which re-creates the
// same gain curve to measure voice-to-music ratio.
export const MUSIC = {
  free: 0.28, // between lines and on the end card (~ -11 dB)
  duck: 0.07, // while someone is speaking (~ -23 dB)
  ramp: 0.25, // seconds to move between the two
  fadeIn: 0.5,
  fadeOut: 1.0,
};

export type SpeechWindow = { t0: number; t1: number };

export const musicGain = (t: number, speech: SpeechWindow[], duration: number) => {
  // Distance-based duck: full duck inside a line, easing back up within `ramp` of its edges.
  let duckAmount = 0;
  for (const w of speech) {
    const inside = t >= w.t0 && t <= w.t1;
    const near = inside ? 1 : Math.max(0, 1 - Math.min(Math.abs(t - w.t0), Math.abs(t - w.t1)) / MUSIC.ramp);
    duckAmount = Math.max(duckAmount, near);
  }
  const level = MUSIC.free + (MUSIC.duck - MUSIC.free) * duckAmount;
  const fade = Math.min(
    interpolate(t, [0, MUSIC.fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [duration - MUSIC.fadeOut, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  return level * fade;
};

export const MusicBed: React.FC<{ file: string; speech: SpeechWindow[]; duration: number }> = ({ file, speech, duration }) => {
  const { fps } = useVideoConfig();
  return <Audio name="Music" src={staticFile(file)} volume={(f: number) => musicGain(f / fps, speech, duration)} />;
};

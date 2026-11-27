import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Sequence,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import { createTikTokStyleCaptions } from "@remotion/captions";
import type { Caption, TikTokPage } from "@remotion/captions";
import { FONT } from "./brand";

// Pages are split at the end of each script line (pageBreakAfter),
// and also whenever this much time passes.
const SWITCH_CAPTIONS_EVERY_MS = 5000;

const CaptionPage: React.FC<{ page: TikTokPage; accent: string; bottom: number }> = ({ page, accent, bottom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absoluteTimeMs = page.startMs + (frame / fps) * 1000;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: 64,
          fontWeight: 800,
          lineHeight: 1.2,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          maxWidth: 900,
          padding: "20px 32px",
          borderRadius: 28,
          background: "rgba(5, 14, 30, 0.72)",
        }}
      >
        {page.tokens.map((token, i) => {
          const isActive = token.fromMs <= absoluteTimeMs && token.toMs > absoluteTimeMs;
          const isPast = token.toMs <= absoluteTimeMs;
          return (
            <span
              key={`${token.fromMs}-${i}`}
              style={{ color: isActive ? accent : isPast ? "#FFFFFF" : "rgba(255,255,255,0.55)" }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{ file: string; accent: string; bottom?: number }> = ({ file, accent, bottom = 300 }) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender());
  const { fps } = useVideoConfig();

  const fetchCaptions = useCallback(async () => {
    try {
      const response = await fetch(staticFile(file));
      setCaptions(await response.json());
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [file, continueRender, cancelRender, handle]);

  useEffect(() => {
    fetchCaptions();
  }, [fetchCaptions]);

  const pages = useMemo(
    () =>
      captions
        ? createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: SWITCH_CAPTIONS_EVERY_MS }).pages
        : [],
    [captions],
  );

  if (!captions) return null;

  return (
    <AbsoluteFill>
      {pages.map((page, index) => {
        const nextPage = pages[index + 1] ?? null;
        const startFrame = Math.round((page.startMs / 1000) * fps);
        const endFrame = Math.round(
          nextPage ? (nextPage.startMs / 1000) * fps : ((page.startMs + page.durationMs) / 1000) * fps + fps / 2,
        );
        const durationInFrames = endFrame - startFrame;
        // The first line is already shown as the big on-screen hook.
        if (durationInFrames <= 0 || page.startMs < 1000) return null;
        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames} layout="none">
            <CaptionPage page={page} accent={accent} bottom={bottom} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

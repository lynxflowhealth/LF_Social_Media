import { CalculateMetadataFunction, Composition, Folder } from "remotion";
import { DailyShort, getTimeline } from "./DailyShort";
import type { DailyShortProps } from "./DailyShort";
import { getPresenterTimeline, PresenterShort } from "./PresenterShort";
import type { PresenterShortProps } from "./PresenterShort";

// Each video's length follows its voiceover (src/timeline.json, built by scripts/build-timeline.mjs).
const calculateMetadata: CalculateMetadataFunction<DailyShortProps> = ({ props }) => ({
  durationInFrames: Math.round(getTimeline(props.scriptId).duration * 30),
});

const presenterMetadata: CalculateMetadataFunction<PresenterShortProps> = ({ props }) => ({
  durationInFrames: Math.round(getPresenterTimeline(props.scriptId).duration * 30),
});

// One vertical short per day of the week. Scripts live in ./scripts.ts.
export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Folder name="LynxFlow-Week">
      <Composition id="Mon-OneReading" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Mon-OneReading" }} calculateMetadata={calculateMetadata} />
      <Composition id="Tue-ThreeApps" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Tue-ThreeApps" }} calculateMetadata={calculateMetadata} />
      <Composition id="Wed-StepsPulse" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Wed-StepsPulse" }} calculateMetadata={calculateMetadata} />
      <Composition id="Wed-Mascot" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Wed-StepsPulse", mascot: true }} calculateMetadata={calculateMetadata} />
      <Composition id="Thu-Caregiver" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Thu-Caregiver" }} calculateMetadata={calculateMetadata} />
      <Composition id="Fri-MissedDoses" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Fri-MissedDoses" }} calculateMetadata={calculateMetadata} />
      <Composition id="Sat-WeeklyCheck" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Sat-WeeklyCheck" }} calculateMetadata={calculateMetadata} />
      <Composition id="Sun-WhyWeBuild" component={DailyShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Sun-WhyWeBuild" }} calculateMetadata={calculateMetadata} />
    </Folder>
    <Folder name="Presenter-v2">
      <Composition id="Mon-Presenter" component={PresenterShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Mon-OneReading", video: "v2/mon-presenter-lipsync.mp4", audio: "v2/mon-roxie.mp3", captions: "v2/mon-captions.json" }} calculateMetadata={presenterMetadata} />
      <Composition id="Thu-Presenter" component={PresenterShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Thu-Caregiver", video: "v3/thu-presenter-lipsync.mp4", audio: "v3/Thu-voice.mp3", captions: "v3/Thu-captions.json" }} calculateMetadata={presenterMetadata} />
      <Composition id="Sun-Presenter" component={PresenterShort} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ scriptId: "Sun-WhyWeBuild", video: "v3/sun-presenter-lipsync.mp4", audio: "v3/Sun-voice.mp3", captions: "v3/Sun-captions.json" }} calculateMetadata={presenterMetadata} />
    </Folder>
    </>
  );
};

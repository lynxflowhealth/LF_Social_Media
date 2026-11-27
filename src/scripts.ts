// Weekly LynxFlow Health short-form scripts.
// Each script drives one 1080x1920 composition. `lines` are the on-screen
// narration captions (seconds); scripts/make-captions.mjs turns them into
// word-timed Caption JSON in public/captions/<id>.json.

export type Line = { t0: number; t1: number; text: string };

export type Visual =
  | { type: "chart"; label: string; values: number[]; highlight?: number; unit: string }
  | { type: "cards"; cards: { label: string; value: string; note?: string }[] }
  | { type: "merge"; sources: string[]; target: string }
  | { type: "alert"; title: string; body: string; time: string }
  | { type: "checklist"; items: string[] }
  | { type: "quote"; quote: string; by: string };

export type Scene = { t0: number; t1: number; kicker: string; visual: Visual };

export type DayScript = {
  id: string;
  day: string;
  pillar: string;
  hook: string;
  durationSec: number;
  accent: string;
  scenes: Scene[];
  lines: Line[];
  cta: string;
  postCaption: string;
};

const TEAL = "#19C3B1";
const CORAL = "#FF6B5E";
const AMBER = "#FFB547";
const SKY = "#4DA3FF";
const VIOLET = "#9B7BFF";

export const scripts: DayScript[] = [
  {
    id: "Mon-OneReading",
    day: "Monday",
    pillar: "Myth-buster",
    hook: "One blood pressure reading tells you almost nothing.",
    durationSec: 20,
    accent: CORAL,
    scenes: [
      {
        t0: 3,
        t1: 10,
        kicker: "A single reading",
        visual: { type: "cards", cards: [{ label: "Systolic", value: "142", note: "Tuesday, 8:05 AM · after coffee" }] },
      },
      {
        t0: 10,
        t1: 17,
        kicker: "The 14-day pattern",
        visual: {
          type: "chart",
          label: "Systolic, last 14 mornings",
          values: [124, 121, 126, 142, 123, 120, 125, 122, 119, 124, 121, 123, 120, 122],
          highlight: 3,
          unit: "mmHg",
        },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "One blood pressure reading tells you almost nothing." },
      { t0: 3, t1: 6.5, text: "Coffee, stress, a rushed morning… they all move the number." },
      { t0: 6.5, t1: 10, text: "So a single high reading can scare you for no reason." },
      { t0: 10, t1: 13.5, text: "What matters is the pattern, over days and weeks." },
      { t0: 13.5, t1: 17, text: "LynxFlow lines up every reading, so you see the trend, not the noise." },
      { t0: 17, t1: 19.7, text: "Share the trend with your doctor, not the scare." },
    ],
    cta: "Follow for a daily health habit",
    postCaption:
      "One reading ≠ your blood pressure. Look at the pattern. 📈 #bloodpressure #hearthealth #healthtips #remotemonitoring #lynxflow",
  },
  {
    id: "Tue-ThreeApps",
    day: "Tuesday",
    pillar: "Product demo",
    hook: "Your watch, your cuff and your scale don't talk to each other.",
    durationSec: 20,
    accent: TEAL,
    scenes: [
      {
        t0: 3,
        t1: 17,
        kicker: "All in one place",
        visual: { type: "merge", sources: ["⌚ Watch", "🩺 BP cuff", "⚖️ Scale", "👟 Steps"], target: "LynxFlow" },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Your watch, your cuff and your scale don't talk to each other." },
      { t0: 3, t1: 6.5, text: "That's three apps, three logins and zero answers." },
      { t0: 6.5, t1: 10.5, text: "LynxFlow pulls blood pressure, pulse, steps and your watch into one place." },
      { t0: 10.5, t1: 14, text: "With new device integrations being added all the time." },
      { t0: 14, t1: 17, text: "One timeline. One place to look." },
      { t0: 17, t1: 19.7, text: "Which devices do you use? Tell us below." },
    ],
    cta: "Comment your devices 👇",
    postCaption:
      "3 devices. 3 apps. 0 answers. LynxFlow puts it all on one timeline. Which devices do you use? 👇 #wearables #healthtech #fitnesstracker #lynxflow",
  },
  {
    id: "Wed-StepsPulse",
    day: "Wednesday",
    pillar: "Relationship behind the numbers",
    hook: "Walked more this week? Look at what your resting pulse did.",
    durationSec: 20,
    accent: SKY,
    scenes: [
      {
        t0: 3,
        t1: 10,
        kicker: "Daily steps",
        visual: { type: "chart", label: "Steps per day", values: [3200, 4100, 5200, 6100, 7000, 7600, 8200], unit: "steps" },
      },
      {
        t0: 10,
        t1: 17,
        kicker: "Resting pulse, same week",
        visual: { type: "chart", label: "Resting pulse", values: [74, 73, 72, 71, 70, 69, 68], unit: "bpm" },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Walked more this week? Look at what your resting pulse did." },
      { t0: 3, t1: 6.5, text: "On their own, step counts are just a number." },
      { t0: 6.5, t1: 10, text: "But put them next to your resting pulse, and a story appears." },
      { t0: 10, t1: 13.5, text: "This is an illustrative example. Your own data will look different." },
      { t0: 13.5, t1: 17, text: "LynxFlow shows the relationship behind the numbers." },
      { t0: 17, t1: 19.7, text: "Small habits. Visible results." },
    ],
    cta: "Save this for your next walk",
    postCaption:
      "Numbers alone don't tell a story. Numbers side by side do. 🚶‍♀️❤️ (Illustrative example.) #walking #restingheartrate #healthyhabits #lynxflow",
  },
  {
    id: "Thu-Caregiver",
    day: "Thursday",
    pillar: "Caregiver story",
    hook: "Checking on Mom's health from 500 miles away.",
    durationSec: 20,
    accent: VIOLET,
    scenes: [
      {
        t0: 3,
        t1: 10,
        kicker: "Mom's morning check-in",
        visual: {
          type: "cards",
          cards: [
            { label: "Blood pressure", value: "128/82", note: "7:40 AM" },
            { label: "Pulse", value: "71 bpm", note: "7:40 AM" },
            { label: "Morning meds", value: "Taken ✓", note: "8:02 AM" },
          ],
        },
      },
      {
        t0: 10,
        t1: 17,
        kicker: "When something's off",
        visual: { type: "alert", title: "Evening reading missed", body: "No blood pressure logged since 7:40 AM.", time: "9:15 PM" },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Checking on Mom's health from 500 miles away." },
      { t0: 3, t1: 6.5, text: "Instead of asking, \"Did you take your reading?\" every night," },
      { t0: 6.5, t1: 10, text: "you see her check-in come through, with her permission." },
      { t0: 10, t1: 13.5, text: "And if a reading is missed, you get a gentle nudge." },
      { t0: 13.5, t1: 17, text: "Less nagging. More peace of mind for both of you." },
      { t0: 17, t1: 19.7, text: "Tag someone who looks after a parent." },
    ],
    cta: "Tag a caregiver 💜",
    postCaption:
      "For everyone looking after a parent from far away. 💜 Tag someone who needs this. #caregiver #caregiving #agingparents #remotemonitoring #lynxflow",
  },
  {
    id: "Fri-MissedDoses",
    day: "Friday",
    pillar: "Tip / insight",
    hook: "Missed doses usually happen at the same time every day.",
    durationSec: 20,
    accent: AMBER,
    scenes: [
      {
        t0: 3,
        t1: 10,
        kicker: "Doses taken this month",
        visual: {
          type: "cards",
          cards: [
            { label: "Morning", value: "29 / 30", note: "97%" },
            { label: "Evening", value: "21 / 30", note: "70%" },
          ],
        },
      },
      {
        t0: 10,
        t1: 17,
        kicker: "Suggestion",
        visual: { type: "alert", title: "Try moving the reminder", body: "Evening doses are missed most. A dinnertime reminder may help.", time: "Insight" },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Missed doses usually happen at the same time every day." },
      { t0: 3, t1: 6.5, text: "For a lot of people, it's the evening, not the morning." },
      { t0: 6.5, t1: 10, text: "When you can see the pattern, you can fix the routine." },
      { t0: 10, t1: 13.5, text: "LynxFlow spots it and suggests a better reminder time." },
      { t0: 13.5, t1: 17, text: "Always talk to your doctor before changing when you take medication." },
      { t0: 17, t1: 19.7, text: "Morning or evening, which one do you forget?" },
    ],
    cta: "Morning or evening? 👇",
    postCaption:
      "Most missed doses aren't random. They follow a pattern. ⏰ Morning or evening, which do you forget? #medicationadherence #healthtips #routine #lynxflow",
  },
  {
    id: "Sat-WeeklyCheck",
    day: "Saturday",
    pillar: "Weekend habit",
    hook: "Your 60-second weekend health check.",
    durationSec: 20,
    accent: TEAL,
    scenes: [
      {
        t0: 3,
        t1: 17,
        kicker: "Every weekend, check:",
        visual: {
          type: "checklist",
          items: ["Average blood pressure", "Resting pulse trend", "Total steps vs last week", "Any missed readings or doses"],
        },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Your 60-second weekend health check." },
      { t0: 3, t1: 6, text: "One: your average blood pressure for the week." },
      { t0: 6, t1: 9, text: "Two: is your resting pulse going up or down?" },
      { t0: 9, t1: 12, text: "Three: your total steps compared with last week." },
      { t0: 12, t1: 15, text: "Four: any missed readings or doses." },
      { t0: 15, t1: 19.7, text: "LynxFlow puts all four on one screen. Save this for Sunday." },
    ],
    cta: "Save for Sunday 🔖",
    postCaption:
      "The 60-second weekly health check. Save this for Sunday. 🔖 #selfcare #weeklyreset #healthhabits #wellness #lynxflow",
  },
  {
    id: "Sun-WhyWeBuild",
    day: "Sunday",
    pillar: "Founder / behind the scenes",
    hook: "Why we're building LynxFlow.",
    durationSec: 20,
    accent: TEAL,
    scenes: [
      {
        t0: 3,
        t1: 13,
        kicker: "The problem",
        visual: { type: "quote", quote: "Health data is everywhere, but it rarely tells you what it means.", by: "The LynxFlow team" },
      },
      {
        t0: 13,
        t1: 17,
        kicker: "Coming soon",
        visual: { type: "cards", cards: [{ label: "LynxFlow Personal", value: "Launching soon", note: "Join the early list" }] },
      },
    ],
    lines: [
      { t0: 0.3, t1: 3, text: "Why we're building LynxFlow." },
      { t0: 3, t1: 6.5, text: "Our health data lives in too many apps and devices." },
      { t0: 6.5, t1: 10, text: "And none of them tell you what the numbers mean together." },
      { t0: 10, t1: 13, text: "We want self-care to feel clear, not confusing." },
      { t0: 13, t1: 17, text: "LynxFlow Personal is launching soon." },
      { t0: 17, t1: 19.7, text: "Follow along and be first to try it." },
    ],
    cta: "Follow to be first in line",
    postCaption:
      "Why we're building LynxFlow, and what's coming next. 🚀 Follow to be first to try LynxFlow Personal. #buildinpublic #healthtech #startup #selfcare #lynxflow",
  },
];

import qaridiyyahTiming from "../episodes/qaridiyyah/phrases.json";
import type { EpisodeConfig, EpisodeTiming } from "./types";

export const DEFAULT_SERIES_TITLE = "مَقَامَاتُ بَدِيعِ الزَّمَانِ الْهَمَذَانِيِّ";

export const EPISODES: EpisodeConfig[] = [
  {
    slug: "qaridiyyah",
    compositionId: "Qaridiyyah",
    previewCompositionId: "QaridiyyahPreview15s",
    headerTitle: "الْمَقَامَةُ الْقَرِيضِيَّةُ",
    seriesTitle: DEFAULT_SERIES_TITLE,
    imageFile: "bg.jpeg",
    audioFile: "audio.mp3",
    timing: qaridiyyahTiming as EpisodeTiming,
    theme: {
      // Harmonized with qaridiyyah/bg.jpeg (#E3DECA paper & #0E3B6A indigo wave)
      paperBg: "#EFECE0",
      matBg: "#FAF8F1",
      frameBorder: "#C7BFA8",
      ruleColor: "#D6CFBD",
      inkColor: "#141D26",
      accentColor: "#0E3B6A",
      mutedColor: "#5C646E",
    },
  },
];

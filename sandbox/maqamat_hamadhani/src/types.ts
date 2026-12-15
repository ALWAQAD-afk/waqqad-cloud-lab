export type PhraseKind = "title" | "prose" | "verse";

export interface PhraseItem {
  id: number;
  start: number;
  end: number;
  kind: PhraseKind;
  text: string;
  lines?: string[];
}

export interface EpisodeTiming {
  episodeId: string;
  title: string;
  author: string;
  fps: number;
  durationSec: number;
  phrases: PhraseItem[];
}

export interface EpisodeTheme {
  paperBg: string;
  matBg: string;
  frameBorder: string;
  ruleColor: string;
  inkColor: string;
  accentColor: string;
  mutedColor: string;
}

export interface EpisodeConfig {
  slug: string;
  compositionId: string;
  previewCompositionId: string;
  headerTitle: string;
  seriesTitle: string;
  imageFile: string;
  audioFile: string;
  timing: EpisodeTiming;
  theme: EpisodeTheme;
}

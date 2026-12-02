export interface TimelineMilestone {
  date: string;
  description: string;
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
}

export interface LineageNode {
  name: string;
  order: string;
  badge?: string;
  highlight?: boolean;
}

export interface RecapStat {
  value: string;
  label: string;
}

export interface EpisodeData {
  meta: {
    seriesLabel: string;
    episodeLabel: string;
    footerNote: string;
  };
  scene1: {
    title: string;
    subtitle: string;
  };
  scene2: {
    eyebrow: string;
    heading: string;
    milestones: TimelineMilestone[];
  };
  scene3: {
    eyebrow: string;
    heading: string;
    pillars: PillarItem[];
  };
  scene4: {
    eyebrow: string;
    heading: string;
    nodes: LineageNode[];
  };
  scene5: {
    eyebrow: string;
    heading: string;
    stats: RecapStat[];
  };
}

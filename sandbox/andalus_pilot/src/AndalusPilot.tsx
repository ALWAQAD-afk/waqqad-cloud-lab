import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import ep1Data from "./data/ep1.json";
import ep2Data from "./data/ep2.json";
import ep3Data from "./data/ep3.json";
import ep4Data from "./data/ep4.json";
import { EpisodeData } from "./types";
import { ManuscriptFrame } from "./components/ManuscriptFrame";
import { Scene1Title } from "./components/Scene1Title";
import { Scene2Timeline } from "./components/Scene2Timeline";
import { Scene3Pillars } from "./components/Scene3Pillars";
import { Scene4Lineage } from "./components/Scene4Lineage";
import { Scene5Recap } from "./components/Scene5Recap";

export interface AndalusEpisodeProps {
  data: EpisodeData;
}

export const AndalusEpisode: React.FC<AndalusEpisodeProps> = ({ data }) => {
  return (
    <AbsoluteFill>
      {/* Persistent archival parchment canvas, grain texture, and manuscript border */}
      <ManuscriptFrame footerNote={data.meta.footerNote} />

      {/* Scene 1 — Opening Title (0s–6s, frames 0–180) */}
      <Sequence from={0} durationInFrames={180} name="Scene1-OpeningTitle">
        <Scene1Title data={data.scene1} meta={data.meta} />
      </Sequence>

      {/* Scene 2 — Animated RTL Historical Timeline (6s–22s, frames 180–660) */}
      <Sequence from={180} durationInFrames={480} name="Scene2-Timeline">
        <Scene2Timeline data={data.scene2} />
      </Sequence>

      {/* Scene 3 — Three Pillars (22s–35s, frames 660–1050) */}
      <Sequence from={660} durationInFrames={390} name="Scene3-ThreePillars">
        <Scene3Pillars data={data.scene3} />
      </Sequence>

      {/* Scene 4 — Connected Lineage / Concepts Flow (35s–46s, frames 1050–1380) */}
      <Sequence from={1050} durationInFrames={330} name="Scene4-LineageFlow">
        <Scene4Lineage data={data.scene4} />
      </Sequence>

      {/* Scene 5 — Exam Quick-Recap Card (46s–52s, frames 1380–1560) */}
      <Sequence from={1380} durationInFrames={180} name="Scene5-QuickRecap">
        <Scene5Recap data={data.scene5} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const AndalusPilot: React.FC = () => (
  <AndalusEpisode data={ep1Data as EpisodeData} />
);

export const AndalusEp2: React.FC = () => (
  <AndalusEpisode data={ep2Data as EpisodeData} />
);

export const AndalusEp3: React.FC = () => (
  <AndalusEpisode data={ep3Data as EpisodeData} />
);

export const AndalusEp4: React.FC = () => (
  <AndalusEpisode data={ep4Data as EpisodeData} />
);

import React from "react";
import { Composition } from "remotion";
import {
  AndalusEp2,
  AndalusEp3,
  AndalusEp4,
  AndalusPilot,
} from "./AndalusPilot";
import { LAYOUT } from "./theme";

const EPISODE_DURATION = 1560; // 52 seconds at 30fps

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AndalusPilot"
        component={AndalusPilot}
        durationInFrames={EPISODE_DURATION}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
      <Composition
        id="AndalusEp2"
        component={AndalusEp2}
        durationInFrames={EPISODE_DURATION}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
      <Composition
        id="AndalusEp3"
        component={AndalusEp3}
        durationInFrames={EPISODE_DURATION}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
      <Composition
        id="AndalusEp4"
        component={AndalusEp4}
        durationInFrames={EPISODE_DURATION}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
    </>
  );
};

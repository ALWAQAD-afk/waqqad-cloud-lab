import React from "react";
import { Composition } from "remotion";
import { AndalusPilot } from "./AndalusPilot";
import { LAYOUT } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AndalusPilot"
      component={AndalusPilot}
      durationInFrames={1560}
      fps={LAYOUT.fps}
      width={LAYOUT.width}
      height={LAYOUT.height}
    />
  );
};

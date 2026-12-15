import React from "react";
import { Composition } from "remotion";
import { EPISODES } from "./episodes";
import { MaqamaVideo, type MaqamaVideoProps } from "./MaqamaVideo";

const FPS = 24;
const WIDTH = 1920;
const HEIGHT = 1080;
const PREVIEW_SECONDS = 15;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {EPISODES.map((episode) => {
        const fullFrames = Math.ceil(episode.timing.durationSec * FPS);
        const previewFrames = Math.min(fullFrames, PREVIEW_SECONDS * FPS);
        const defaultProps: MaqamaVideoProps = { episode };

        return (
          <React.Fragment key={episode.slug}>
            <Composition
              id={episode.previewCompositionId}
              component={MaqamaVideo}
              durationInFrames={previewFrames}
              fps={FPS}
              width={WIDTH}
              height={HEIGHT}
              defaultProps={defaultProps}
            />
            <Composition
              id={episode.compositionId}
              component={MaqamaVideo}
              durationInFrames={fullFrames}
              fps={FPS}
              width={WIDTH}
              height={HEIGHT}
              defaultProps={defaultProps}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};

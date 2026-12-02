import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EpisodeData } from "../types";
import {
  COLORS,
  EASE_EDITORIAL,
  FONTS,
  LAYOUT,
  getKenBurnsScale,
  getSceneEnvelopeOpacity,
} from "../theme";

interface Scene5RecapProps {
  data: EpisodeData["scene5"];
}

export const Scene5Recap: React.FC<Scene5RecapProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const envelope = getSceneEnvelopeOpacity(frame, durationInFrames, 14, 18);
  const kenBurns = getKenBurnsScale(frame, durationInFrames);

  // Heading entrance
  const headerOpacity = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });
  const headerDrift = interpolate(frame, [0, 22], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  const ruleExpand = interpolate(frame, [10, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        overflow: "hidden",
        opacity: envelope,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: LAYOUT.safePadding,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          boxSizing: "border-box",
          transform: `scale(${kenBurns})`,
          transformOrigin: "center center",
        }}
      >
      {/* Centered Section Heading */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          marginBottom: 64,
          opacity: headerOpacity,
          transform: `translateY(${headerDrift}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.meta,
            fontSize: 22,
            fontWeight: 500,
            color: COLORS.gold,
            marginBottom: 12,
          }}
        >
          {data.eyebrow}
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONTS.display,
            fontSize: 58,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.35,
          }}
        >
          {data.heading}
        </h2>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: 26,
            opacity: ruleExpand,
          }}
        >
          <div
            style={{
              width: 140 * ruleExpand,
              height: 1.5,
              backgroundColor: COLORS.gold,
              opacity: 0.75,
            }}
          />
          <div
            style={{
              width: 8,
              height: 8,
              backgroundColor: COLORS.emerald,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              width: 140 * ruleExpand,
              height: 1.5,
              backgroundColor: COLORS.gold,
              opacity: 0.75,
            }}
          />
        </div>
      </div>

      {/* Three Large Editorial Numerals Side by Side */}
      <div
        style={{
          width: "100%",
          maxWidth: 1580,
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          justifyContent: "center",
        }}
      >
        {data.stats.map((stat, idx) => {
          const statSpring = spring({
            frame: Math.max(0, frame - (18 + idx * 18)),
            fps,
            config: { damping: 200, stiffness: 95, mass: 1 },
          });
          const statDrift = interpolate(statSpring, [0, 1], [26, 0]);

          const dividerGrow = interpolate(
            frame,
            [28 + idx * 18, 56 + idx * 18],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_EDITORIAL,
            }
          );

          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "28px 36px",
                  textAlign: "center",
                  opacity: statSpring,
                  transform: `translateY(${statDrift}px)`,
                }}
              >
                {/* Monumental Numeral */}
                <div
                  style={{
                    fontFamily: FONTS.meta,
                    fontSize: 88,
                    fontWeight: 700,
                    color: COLORS.emerald,
                    lineHeight: 1.25,
                    marginBottom: 20,
                  }}
                >
                  {stat.value}
                </div>

                {/* Fine Gold Accent Tick */}
                <div
                  style={{
                    width: 64,
                    height: 2,
                    backgroundColor: COLORS.gold,
                    opacity: 0.8,
                    marginBottom: 22,
                  }}
                />

                {/* Editorial Label */}
                <div
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: 38,
                    fontWeight: 700,
                    color: COLORS.sepia,
                    lineHeight: 1.45,
                  }}
                >
                  {stat.label}
                </div>
              </div>

              {/* Thin Vertical Hairline Separator */}
              {idx < data.stats.length - 1 ? (
                <div
                  style={{
                    width: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 1.5,
                      height: `${dividerGrow * 78}%`,
                      backgroundColor: COLORS.hairline,
                    }}
                  />
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
      </div>
    </AbsoluteFill>
  );
};

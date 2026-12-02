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
  getSceneEnvelopeOpacity,
} from "../theme";

interface Scene3PillarsProps {
  data: EpisodeData["scene3"];
}

export const Scene3Pillars: React.FC<Scene3PillarsProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const envelope = getSceneEnvelopeOpacity(frame, durationInFrames, 14, 16);

  // Heading entrance
  const headerOpacity = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });
  const headerDrift = interpolate(frame, [0, 24], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  const headerRuleWidth = interpolate(frame, [10, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  // Sequential start frames for the 3 columns
  const columnStartFrames = [26, 108, 190];
  const dividerStartFrames = [92, 174];

  return (
    <AbsoluteFill
      dir="rtl"
      lang="ar"
      style={{
        padding: LAYOUT.safePadding,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        opacity: envelope,
      }}
    >
      {/* Top Editorial Heading */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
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
            marginBottom: 10,
          }}
        >
          {data.eyebrow}
        </div>
        <h2
          style={{
            margin: 0,
            fontFamily: FONTS.display,
            fontSize: 56,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.35,
          }}
        >
          {data.heading}
        </h2>
        <div
          style={{
            marginTop: 22,
            width: `${headerRuleWidth * 100}%`,
            height: 1.5,
            background: `linear-gradient(270deg, ${COLORS.gold} 0%, ${COLORS.hairline} 35%, ${COLORS.hairline} 100%)`,
          }}
        />
      </div>

      {/* Three Clean Open Columns Separated by Vertical Gold/Hairline Rules */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          marginTop: 56,
          marginBottom: 42,
        }}
      >
        {data.pillars.map((pillar, idx) => {
          const startFrame = columnStartFrames[idx] ?? 26 + idx * 82;
          const colSpring = spring({
            frame: Math.max(0, frame - startFrame),
            fps,
            config: { damping: 200, stiffness: 95, mass: 1 },
          });
          const colDrift = interpolate(colSpring, [0, 1], [26, 0]);

          const dividerStart = dividerStartFrames[idx];
          const dividerGrow =
            dividerStart !== undefined
              ? interpolate(frame, [dividerStart, dividerStart + 32], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASE_EDITORIAL,
                })
              : 0;

          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  paddingTop: 28,
                  paddingBottom: 28,
                  paddingRight: idx === 0 ? 0 : 48,
                  paddingLeft: idx === data.pillars.length - 1 ? 0 : 48,
                  opacity: colSpring,
                  transform: `translateY(${colDrift}px)`,
                }}
              >
                {/* Column Editorial Numeral */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    marginBottom: 28,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.meta,
                      fontSize: 28,
                      fontWeight: 700,
                      color: COLORS.gold,
                      direction: "ltr",
                    }}
                  >
                    {pillar.number}
                  </span>
                  <div
                    style={{
                      width: 44,
                      height: 1.5,
                      backgroundColor: COLORS.gold,
                      opacity: 0.65,
                    }}
                  />
                </div>

                {/* Column Title */}
                <h3
                  style={{
                    margin: 0,
                    marginBottom: 24,
                    fontFamily: FONTS.display,
                    fontSize: 40,
                    fontWeight: 700,
                    color: COLORS.emerald,
                    lineHeight: 1.4,
                  }}
                >
                  {pillar.title}
                </h3>

                {/* Column Historical Body */}
                <p
                  style={{
                    margin: 0,
                    fontFamily: FONTS.body,
                    fontSize: 36,
                    fontWeight: 400,
                    color: COLORS.ink,
                    lineHeight: 1.7,
                  }}
                >
                  {pillar.description}
                </p>
              </div>

              {/* Thin Vertical Gold/Hairline Rule between columns */}
              {idx < data.pillars.length - 1 ? (
                <div
                  style={{
                    width: 2,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 24,
                    paddingBottom: 24,
                  }}
                >
                  <div
                    style={{
                      width: 1.5,
                      height: `${dividerGrow * 100}%`,
                      background: `linear-gradient(180deg, ${COLORS.gold} 0%, ${COLORS.hairline} 28%, ${COLORS.hairline} 100%)`,
                      opacity: 0.9,
                    }}
                  />
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

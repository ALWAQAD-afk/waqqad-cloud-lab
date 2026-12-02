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
import { RichText } from "./RichText";

interface Scene2TimelineProps {
  data: EpisodeData["scene2"];
}

export const Scene2Timeline: React.FC<Scene2TimelineProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const envelope = getSceneEnvelopeOpacity(frame, durationInFrames, 14, 16);
  const kenBurns = getKenBurnsScale(frame, durationInFrames);

  const milestones = data.milestones;
  const count = milestones.length;
  const framesPerMilestone = Math.floor(durationInFrames / count); // 120 frames = 4s each

  const activeIndex = Math.min(
    count - 1,
    Math.floor(frame / framesPerMilestone)
  );
  const localFrame = frame - activeIndex * framesPerMilestone;

  // Header entrance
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

  // Track geometry inside 1760px safe width (RTL: index 0 on the right, index 3 on the left)
  const svgW = 1760;
  const svgH = 220;
  const trackY = 148;
  const rightX = 1530;
  const leftX = 230;
  const stepX = count > 1 ? (rightX - leftX) / (count - 1) : 0;

  const nodePositions = milestones.map((_, idx) => rightX - idx * stepX);

  // Smooth animated progress along the RTL timeline track
  const prevX = activeIndex === 0 ? rightX : nodePositions[activeIndex - 1];
  const targetX = nodePositions[activeIndex];
  const segmentProgress = interpolate(localFrame, [0, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });
  const currentTipX =
    activeIndex === 0
      ? rightX
      : interpolate(segmentProgress, [0, 1], [prevX, targetX]);

  // Active caption cross-fade & gentle drift
  const captionIn = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 200, stiffness: 100, mass: 1 },
  });
  const captionOut =
    activeIndex < count - 1
      ? interpolate(
          localFrame,
          [framesPerMilestone - 16, framesPerMilestone - 2],
          [1, 0],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }
        )
      : 1;
  const captionOpacity = Math.min(captionIn, captionOut);
  const captionDrift = interpolate(captionIn, [0, 1], [20, 0]);

  const activeMilestone = milestones[activeIndex];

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
          justifyContent: "space-between",
          boxSizing: "border-box",
          transform: `scale(${kenBurns})`,
          transformOrigin: "center center",
        }}
      >
        {/* Top Section Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderBottom: `1px solid ${COLORS.hairline}`,
            paddingBottom: 20,
            opacity: headerOpacity,
            transform: `translateY(${headerDrift}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONTS.meta,
                fontSize: 24,
                fontWeight: 500,
                color: COLORS.gold,
                marginBottom: 8,
              }}
            >
              {data.eyebrow}
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: FONTS.display,
                fontSize: 52,
                fontWeight: 700,
                color: COLORS.ink,
                lineHeight: 1.3,
              }}
            >
              {data.heading}
            </h2>
          </div>

          {/* Clean editorial step counter */}
          <div
            style={{
              fontFamily: FONTS.meta,
              fontSize: 26,
              fontWeight: 500,
              color: COLORS.sepia,
              direction: "ltr",
            }}
          >
            <span style={{ color: COLORS.emerald, fontWeight: 700 }}>
              0{activeIndex + 1}
            </span>
            <span style={{ color: COLORS.hairline, margin: "0 10px" }}>/</span>
            <span>0{count}</span>
          </div>
        </div>

        {/* Middle Horizontal RTL SVG Timeline */}
        <div
          style={{
            position: "relative",
            width: svgW,
            height: svgH,
            marginTop: 12,
            marginBottom: 4,
          }}
        >
          {/* Date labels positioned cleanly above each node */}
          {milestones.map((m, idx) => {
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;
            const x = nodePositions[idx];
            const labelScale = isActive
              ? interpolate(localFrame, [0, 20], [1, 1.06], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: EASE_EDITORIAL,
                })
              : 1;

            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: x - 200,
                  top: 8,
                  width: 400,
                  height: 92,
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  textAlign: "center",
                  fontFamily: FONTS.meta,
                  fontSize: isActive ? 31 : 26,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive
                    ? COLORS.emerald
                    : isPassed
                    ? COLORS.ink
                    : COLORS.sepia,
                  opacity: isActive ? 1 : isPassed ? 0.78 : 0.45,
                  transform: `scale(${labelScale})`,
                  transformOrigin: "center bottom",
                  lineHeight: 1.3,
                }}
              >
                {m.date}
              </div>
            );
          })}

          <svg
            width={svgW}
            height={svgH}
            viewBox={`0 0 ${svgW} ${svgH}`}
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Full base hairline track */}
            <line
              x1={rightX}
              y1={trackY}
              x2={leftX}
              y2={trackY}
              stroke={COLORS.hairline}
              strokeWidth={2.5}
            />

            {/* Subtle RTL directional arrowhead at leftmost end */}
            <polyline
              points={`${leftX + 12},${trackY - 7} ${leftX - 2},${trackY} ${leftX + 12},${trackY + 7}`}
              fill="none"
              stroke={
                activeIndex === count - 1 ? COLORS.emerald : COLORS.hairline
              }
              strokeWidth={2}
            />

            {/* Animated active emerald-gold track (draws Right -> Left) */}
            <defs>
              <linearGradient
                id="andalusTrackGrad"
                x1="100%"
                y1="0%"
                x2="0%"
                y2="0%"
              >
                <stop offset="0%" stopColor={COLORS.gold} />
                <stop offset="100%" stopColor={COLORS.emerald} />
              </linearGradient>
            </defs>
            <line
              x1={rightX}
              y1={trackY}
              x2={currentTipX}
              y2={trackY}
              stroke="url(#andalusTrackGrad)"
              strokeWidth={4}
              strokeLinecap="round"
            />

            {/* Timeline milestone nodes */}
            {milestones.map((_, idx) => {
              const x = nodePositions[idx];
              const isActive = idx === activeIndex;
              const isPassed = idx < activeIndex;

              const haloRadius = isActive
                ? interpolate(localFrame, [0, 32], [14, 28], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: EASE_EDITORIAL,
                  })
                : 0;

              return (
                <g key={idx}>
                  {isActive ? (
                    <circle
                      cx={x}
                      cy={trackY}
                      r={haloRadius}
                      fill={COLORS.emeraldTint}
                      stroke={COLORS.gold}
                      strokeWidth={1.2}
                      opacity={0.85}
                    />
                  ) : null}

                  <circle
                    cx={x}
                    cy={trackY}
                    r={isActive ? 13 : 9}
                    fill={COLORS.parchment}
                    stroke={
                      isActive || isPassed ? COLORS.emerald : COLORS.hairline
                    }
                    strokeWidth={isActive ? 3.5 : 2.5}
                  />

                  {isActive ? (
                    <circle cx={x} cy={trackY} r={5} fill={COLORS.gold} />
                  ) : isPassed ? (
                    <circle cx={x} cy={trackY} r={4} fill={COLORS.emerald} />
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Open Editorial Caption Stage (mobile-friendly +21% scale) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            paddingBottom: 26,
            opacity: captionOpacity,
            transform: `translateY(${captionDrift}px)`,
          }}
        >
          {/* Active Milestone Date Accent */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 52,
                height: 1.5,
                backgroundColor: COLORS.gold,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.meta,
                fontSize: 36,
                fontWeight: 700,
                color: COLORS.gold,
              }}
            >
              {activeMilestone.date}
            </span>
            <div
              style={{
                width: 52,
                height: 1.5,
                backgroundColor: COLORS.gold,
              }}
            />
          </div>

          {/* Historical Narration Text (+21% mobile-friendly scale) */}
          <p
            style={{
              margin: 0,
              maxWidth: 1580,
              fontFamily: FONTS.body,
              fontSize: 58,
              fontWeight: 400,
              color: COLORS.ink,
              lineHeight: 1.56,
            }}
          >
            <RichText text={activeMilestone.description} />
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

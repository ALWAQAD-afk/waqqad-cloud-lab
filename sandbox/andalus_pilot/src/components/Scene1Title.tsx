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

interface Scene1TitleProps {
  data: EpisodeData["scene1"];
  meta: EpisodeData["meta"];
}

export const Scene1Title: React.FC<Scene1TitleProps> = ({ data, meta }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const envelope = getSceneEnvelopeOpacity(frame, durationInFrames, 12, 18);
  const kenBurns = getKenBurnsScale(frame, durationInFrames);

  // Subtle Andalusian pointed-arch hairline drawing (0s -> 2.4s)
  const archDraw = interpolate(frame, [4, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  const innerArchDraw = interpolate(frame, [14, 84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  const starReveal = interpolate(frame, [48, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  // Eyebrow entrance
  const eyebrowOpacity = interpolate(frame, [10, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });
  const eyebrowDrift = interpolate(frame, [10, 34], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  // Main title calm spring entrance (no bounce)
  const titleSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 200, stiffness: 90, mass: 1 },
  });
  const titleDrift = interpolate(titleSpring, [0, 1], [28, 0]);

  // Center antique gold divider rule
  const ruleProgress = interpolate(frame, [34, 68], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  // Subtitle entrance
  const subtitleOpacity = interpolate(frame, [42, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });
  const subtitleDrift = interpolate(frame, [42, 74], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  const outerArchLength = 2500;
  const innerArchLength = 2350;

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
          position: "relative",
          width: "100%",
          height: "100%",
          padding: LAYOUT.safePadding,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          boxSizing: "border-box",
          transform: `scale(${kenBurns})`,
          transformOrigin: "center center",
        }}
      >
      {/* Background Andalusian pointed-arch hairline motif */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
        }}
      >
        {/* Outer pointed Andalusian arch */}
        <path
          d="M 420 960 L 420 480 C 420 265, 650 155, 960 112 C 1270 155, 1500 265, 1500 480 L 1500 960"
          fill="none"
          stroke={COLORS.hairline}
          strokeWidth={2}
          strokeDasharray={outerArchLength}
          strokeDashoffset={outerArchLength * (1 - archDraw)}
        />

        {/* Inner concentric gold-tinted arch */}
        <path
          d="M 452 960 L 452 486 C 452 290, 672 186, 960 144 C 1248 186, 1468 290, 1468 486 L 1468 960"
          fill="none"
          stroke={COLORS.gold}
          strokeWidth={1.15}
          opacity={0.38}
          strokeDasharray={innerArchLength}
          strokeDashoffset={innerArchLength * (1 - innerArchDraw)}
        />

        {/* Subtle geometric base line */}
        <line
          x1={380}
          y1={960}
          x2={1540}
          y2={960}
          stroke={COLORS.hairline}
          strokeWidth={1}
          opacity={archDraw * 0.8}
        />

        {/* Delicate 8-pointed Andalusian star emblem at arch apex */}
        <g
          transform="translate(960, 198)"
          opacity={starReveal * 0.72}
          style={{
            transformOrigin: "960px 198px",
          }}
        >
          <rect
            x={-11}
            y={-11}
            width={22}
            height={22}
            fill="none"
            stroke={COLORS.gold}
            strokeWidth={1.3}
          />
          <rect
            x={-11}
            y={-11}
            width={22}
            height={22}
            fill="none"
            stroke={COLORS.gold}
            strokeWidth={1.3}
            transform="rotate(45)"
          />
          <circle cx={0} cy={0} r={3} fill={COLORS.emerald} />
        </g>
      </svg>

      {/* Editorial Title Stack */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          maxWidth: 1320,
          textAlign: "center",
          marginTop: 48,
        }}
      >
        {/* Series eyebrow */}
        <div
          style={{
            fontFamily: FONTS.meta,
            fontSize: 24,
            fontWeight: 500,
            color: COLORS.gold,
            opacity: eyebrowOpacity,
            transform: `translateY(${eyebrowDrift}px)`,
            marginBottom: 26,
          }}
        >
          {meta.seriesLabel} · {meta.episodeLabel}
        </div>

        {/* Main Display Title */}
        <h1
          style={{
            margin: 0,
            fontFamily: FONTS.display,
            fontSize: 86,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.38,
            opacity: titleSpring,
            transform: `translateY(${titleDrift}px)`,
          }}
        >
          {data.title}
        </h1>

        {/* Horizontal gold rule with diamond ornament */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            marginTop: 34,
            marginBottom: 34,
            opacity: ruleProgress,
          }}
        >
          <div
            style={{
              width: 190 * ruleProgress,
              height: 1.5,
              backgroundColor: COLORS.gold,
              opacity: 0.75,
            }}
          />
          <div
            style={{
              width: 9,
              height: 9,
              backgroundColor: COLORS.emerald,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              width: 190 * ruleProgress,
              height: 1.5,
              backgroundColor: COLORS.gold,
              opacity: 0.75,
            }}
          />
        </div>

        {/* Historical Subtitle */}
        <p
          style={{
            margin: 0,
            fontFamily: FONTS.body,
            fontSize: 40,
            fontWeight: 400,
            color: COLORS.sepia,
            lineHeight: 1.55,
            opacity: subtitleOpacity,
            transform: `translateY(${subtitleDrift}px)`,
          }}
        >
          {data.subtitle}
        </p>
      </div>
      </div>
    </AbsoluteFill>
  );
};

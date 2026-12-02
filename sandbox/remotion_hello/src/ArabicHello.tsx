import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const ArabicHello: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const translateY = interpolate(entrance, [0, 1], [40, 0]);

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 35%, #162447 0%, #0B1020 75%)",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          transform: `translateY(${translateY}px)`,
          opacity: entrance,
        }}
      >
        <div
          style={{
            fontFamily: "'Amiri', 'Noto Naskh Arabic', serif",
            fontSize: 88,
            fontWeight: 700,
            color: "#F6C453",
            textAlign: "center",
            lineHeight: 1.35,
          }}
        >
          مرحباً بك في مختبر وقّاد السحابي
        </div>
        <div
          style={{
            width: 320,
            height: 4,
            borderRadius: 2,
            background: "linear-gradient(90deg, transparent, #38BDF8, transparent)",
          }}
        />
        <div
          style={{
            fontFamily: "'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif",
            fontSize: 34,
            color: "#E2E8F0",
            letterSpacing: "0.02em",
            direction: "ltr",
          }}
        >
          Waqqad Cloud Lab — Remotion Smoke Test
        </div>
      </div>
    </AbsoluteFill>
  );
};

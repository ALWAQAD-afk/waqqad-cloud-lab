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

interface Scene4LineageProps {
  data: EpisodeData["scene4"];
}

export const Scene4Lineage: React.FC<Scene4LineageProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const envelope = getSceneEnvelopeOpacity(frame, durationInFrames, 14, 16);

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

  // 2 clean RTL rows of 4 nodes inside 1760 x 650 stage
  const stageW = 1760;
  const stageH = 650;
  const colX = [1480, 1080, 680, 280]; // Right-to-Left column centers
  const row1Y = 112;
  const row2Y = 396;
  const nodeRadius = 15;

  const nodeCoords = data.nodes.map((_, idx) => {
    const row = idx < 4 ? 0 : 1;
    const col = idx % 4;
    return {
      x: colX[col],
      y: row === 0 ? row1Y : row2Y,
    };
  });

  // Staggered reveal schedule across 330 frames (11s)
  const nodeStartFrame = (idx: number): number => {
    if (idx < 4) {
      return 20 + idx * 24; // 20, 44, 68, 92
    }
    return 134 + (idx - 4) * 24; // 134, 158, 182, 206
  };

  // Mid-channel return path connecting Node 4 (left, row 1) -> Node 5 (right, row 2)
  // Routed cleanly outside all text boxes through the open middle channel at y = 276
  const bridgePath = [
    `M ${colX[3] - nodeRadius - 4} ${row1Y}`,
    `L 96 ${row1Y}`,
    `Q 76 ${row1Y} 76 ${row1Y + 20}`,
    `L 76 256`,
    `Q 76 276 96 276`,
    `L 1664 276`,
    `Q 1684 276 1684 296`,
    `L 1684 ${row2Y - 20}`,
    `Q 1684 ${row2Y} 1664 ${row2Y}`,
    `L ${colX[0] + nodeRadius + 6} ${row2Y}`,
  ].join(" ");
  const bridgeLength = 2250;

  const bridgeProgress = interpolate(frame, [104, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_EDITORIAL,
  });

  // Final Caliphate highlight badge bloom
  const badgeSpring = spring({
    frame: Math.max(0, frame - 224),
    fps,
    config: { damping: 200, stiffness: 95, mass: 1 },
  });
  const badgeDrift = interpolate(badgeSpring, [0, 1], [14, 0]);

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
      {/* Top Section Heading */}
      <div
        style={{
          borderBottom: `1px solid ${COLORS.hairline}`,
          paddingBottom: 22,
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
            lineHeight: 1.32,
          }}
        >
          {data.heading}
        </h2>
      </div>

      {/* Connected SVG Lineage Chain Stage */}
      <div
        style={{
          position: "relative",
          width: stageW,
          height: stageH,
          marginTop: 24,
          marginBottom: 24,
        }}
      >
        <svg
          width={stageW}
          height={stageH}
          viewBox={`0 0 ${stageW} ${stageH}`}
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Row 1 horizontal RTL connectors (0->1, 1->2, 2->3) */}
          {[0, 1, 2].map((idx) => {
            const from = nodeCoords[idx];
            const to = nodeCoords[idx + 1];
            const startX = from.x - nodeRadius - 6;
            const endX = to.x + nodeRadius + 6;
            const segStart = nodeStartFrame(idx) + 10;
            const progress = interpolate(frame, [segStart, segStart + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_EDITORIAL,
            });
            const currentX = interpolate(progress, [0, 1], [startX, endX]);

            return (
              <g key={`r1-${idx}`}>
                <line
                  x1={startX}
                  y1={from.y}
                  x2={endX}
                  y2={to.y}
                  stroke={COLORS.hairline}
                  strokeWidth={1.5}
                  opacity={0.5}
                />
                {progress > 0 ? (
                  <line
                    x1={startX}
                    y1={from.y}
                    x2={currentX}
                    y2={to.y}
                    stroke={COLORS.gold}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                ) : null}
                {/* Subtle RTL chevron midpoint */}
                <polyline
                  points={`${(startX + endX) / 2 + 6},${from.y - 5} ${(startX + endX) / 2 - 4},${from.y} ${(startX + endX) / 2 + 6},${from.y + 5}`}
                  fill="none"
                  stroke={COLORS.gold}
                  strokeWidth={1.8}
                  opacity={progress}
                />
              </g>
            );
          })}

          {/* Row 1 -> Row 2 clean S-channel bridge */}
          <path
            d={bridgePath}
            fill="none"
            stroke={COLORS.hairline}
            strokeWidth={1.5}
            strokeDasharray="6 6"
            opacity={0.55}
          />
          <path
            d={bridgePath}
            fill="none"
            stroke={COLORS.gold}
            strokeWidth={2.2}
            strokeDasharray={bridgeLength}
            strokeDashoffset={bridgeLength * (1 - bridgeProgress)}
            strokeLinecap="round"
          />

          {/* Row 2 horizontal RTL connectors (4->5, 5->6, 6->7) */}
          {[4, 5, 6].map((idx) => {
            const from = nodeCoords[idx];
            const to = nodeCoords[idx + 1];
            const startX = from.x - nodeRadius - 6;
            const endX = to.x + nodeRadius + 6;
            const segStart = nodeStartFrame(idx) + 10;
            const progress = interpolate(frame, [segStart, segStart + 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_EDITORIAL,
            });
            const currentX = interpolate(progress, [0, 1], [startX, endX]);
            const isFinalSegment = idx === 6;

            return (
              <g key={`r2-${idx}`}>
                <line
                  x1={startX}
                  y1={from.y}
                  x2={endX}
                  y2={to.y}
                  stroke={COLORS.hairline}
                  strokeWidth={1.5}
                  opacity={0.5}
                />
                {progress > 0 ? (
                  <line
                    x1={startX}
                    y1={from.y}
                    x2={currentX}
                    y2={to.y}
                    stroke={isFinalSegment ? COLORS.emerald : COLORS.gold}
                    strokeWidth={isFinalSegment ? 3 : 2.5}
                    strokeLinecap="round"
                  />
                ) : null}
                <polyline
                  points={`${(startX + endX) / 2 + 6},${from.y - 5} ${(startX + endX) / 2 - 4},${from.y} ${(startX + endX) / 2 + 6},${from.y + 5}`}
                  fill="none"
                  stroke={isFinalSegment ? COLORS.emerald : COLORS.gold}
                  strokeWidth={1.8}
                  opacity={progress}
                />
              </g>
            );
          })}

          {/* Lineage Nodes */}
          {data.nodes.map((node, idx) => {
            const coord = nodeCoords[idx];
            const reveal = spring({
              frame: Math.max(0, frame - nodeStartFrame(idx)),
              fps,
              config: { damping: 200, stiffness: 120, mass: 1 },
            });
            const isHighlighted = Boolean(node.highlight);
            const isFounder = idx === 0;

            return (
              <g key={`node-${idx}`} opacity={reveal}>
                {/* Subtle emerald halo for Al-Nasir (Caliphate node) */}
                {isHighlighted ? (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={28 * badgeSpring}
                    fill={COLORS.emeraldTint}
                    stroke={COLORS.emerald}
                    strokeWidth={1.3}
                    opacity={badgeSpring * 0.9}
                  />
                ) : null}

                {/* Main node circle */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={isHighlighted ? 17 : nodeRadius}
                  fill={isHighlighted ? COLORS.emerald : COLORS.parchment}
                  stroke={
                    isHighlighted || isFounder ? COLORS.emerald : COLORS.gold
                  }
                  strokeWidth={isHighlighted || isFounder ? 3 : 2.2}
                />

                {/* Inner accent dot */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={isHighlighted ? 5.5 : 4.5}
                  fill={
                    isHighlighted
                      ? COLORS.parchment
                      : isFounder
                      ? COLORS.emerald
                      : COLORS.gold
                  }
                />
              </g>
            );
          })}
        </svg>

        {/* Crisp RTL Typography Labels for each node */}
        {data.nodes.map((node, idx) => {
          const coord = nodeCoords[idx];
          const reveal = spring({
            frame: Math.max(0, frame - nodeStartFrame(idx)),
            fps,
            config: { damping: 200, stiffness: 110, mass: 1 },
          });
          const drift = interpolate(reveal, [0, 1], [12, 0]);
          const isHighlighted = Boolean(node.highlight);
          const isFounder = idx === 0;

          return (
            <React.Fragment key={`label-${idx}`}>
              {/* Ordinal number above node */}
              <div
                style={{
                  position: "absolute",
                  left: coord.x - 40,
                  top: coord.y - 54,
                  width: 80,
                  textAlign: "center",
                  fontFamily: FONTS.meta,
                  fontSize: 20,
                  fontWeight: 500,
                  color: isHighlighted ? COLORS.emerald : COLORS.gold,
                  opacity: reveal * 0.85,
                  direction: "ltr",
                }}
              >
                0{node.order}
              </div>

              {/* Emir / Caliph Name below node */}
              <div
                style={{
                  position: "absolute",
                  left: coord.x - 160,
                  top: coord.y + 34,
                  width: 320,
                  textAlign: "center",
                  fontFamily: isHighlighted || isFounder ? FONTS.display : FONTS.body,
                  fontSize: isHighlighted ? 30 : 28,
                  fontWeight: isHighlighted || isFounder ? 700 : 700,
                  color: isHighlighted ? COLORS.emerald : COLORS.ink,
                  lineHeight: 1.4,
                  opacity: reveal,
                  transform: `translateY(${drift}px)`,
                }}
              >
                {node.name}
              </div>

              {/* Emerald Accent Badge for Abd al-Rahman al-Nasir */}
              {node.badge ? (
                <div
                  style={{
                    position: "absolute",
                    left: coord.x - 160,
                    top: coord.y + 104,
                    width: 320,
                    display: "flex",
                    justifyContent: "center",
                    opacity: badgeSpring,
                    transform: `translateY(${badgeDrift}px)`,
                  }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "10px 24px",
                      backgroundColor: COLORS.emerald,
                      color: COLORS.parchment,
                      fontFamily: FONTS.meta,
                      fontSize: 23,
                      fontWeight: 700,
                      borderRadius: 4,
                      border: `1px solid ${COLORS.gold}`,
                      lineHeight: 1.3,
                    }}
                  >
                    {node.badge}
                  </div>
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

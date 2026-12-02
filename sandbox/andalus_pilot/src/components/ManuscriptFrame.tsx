import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, FONTS, LAYOUT } from "../theme";

interface ManuscriptFrameProps {
  footerNote?: string;
}

export const ManuscriptFrame: React.FC<ManuscriptFrameProps> = ({
  footerNote,
}) => {
  const inset = LAYOUT.frameInset;
  const w = LAYOUT.width;
  const h = LAYOUT.height;
  const innerW = w - inset * 2;
  const innerH = h - inset * 2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.parchment,
        backgroundImage: `radial-gradient(ellipse at 50% 42%, ${COLORS.parchment} 0%, ${COLORS.parchment} 62%, ${COLORS.parchmentWarm} 100%)`,
        pointerEvents: "none",
      }}
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter id="parchmentGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        {/* Ultra-subtle tactile archival parchment grain */}
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          filter="url(#parchmentGrain)"
          opacity={0.035}
        />

        {/* Outer archival hairline */}
        <rect
          x={inset}
          y={inset}
          width={innerW}
          height={innerH}
          fill="none"
          stroke={COLORS.hairline}
          strokeWidth={1.5}
        />

        {/* Subtle inner parallel hairline */}
        <rect
          x={inset + 8}
          y={inset + 8}
          width={innerW - 16}
          height={innerH - 16}
          fill="none"
          stroke={COLORS.hairline}
          strokeWidth={0.75}
          opacity={0.7}
        />

        {/* Delicate antique gold corner diamonds */}
        {[
          [inset, inset],
          [w - inset, inset],
          [inset, h - inset],
          [w - inset, h - inset],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx}, ${cy})`}>
            <polygon
              points="0,-6 6,0 0,6 -6,0"
              fill={COLORS.parchment}
              stroke={COLORS.gold}
              strokeWidth={1.25}
              opacity={0.75}
            />
          </g>
        ))}
      </svg>

      {footerNote ? (
        <div
          dir="rtl"
          lang="ar"
          style={{
            position: "absolute",
            bottom: inset + 14,
            left: LAYOUT.safePadding,
            right: LAYOUT.safePadding,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: FONTS.meta,
            fontSize: 18,
            color: COLORS.sepia,
            opacity: 0.65,
          }}
        >
          <span>{footerNote}</span>
          <span style={{ color: COLORS.gold }}>❖</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

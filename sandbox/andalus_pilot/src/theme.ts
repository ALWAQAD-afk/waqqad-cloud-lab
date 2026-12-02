import { Easing, interpolate } from "remotion";

export const COLORS = {
  parchment: "#F5EFE4",
  parchmentWarm: "#EFE6D5",
  ink: "#1C1917",
  sepia: "#57534E",
  emerald: "#1B4D3E",
  emeraldTint: "rgba(27, 77, 62, 0.08)",
  emeraldBorder: "rgba(27, 77, 62, 0.28)",
  gold: "#9A6B2F",
  goldTint: "rgba(154, 107, 47, 0.14)",
  hairline: "#D6CCBC",
} as const;

export const FONTS = {
  display: "'Reem Kufi', 'Amiri', serif",
  body: "'Amiri', 'Noto Naskh Arabic', serif",
  meta: "'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif",
} as const;

export const LAYOUT = {
  width: 1920,
  height: 1080,
  fps: 30,
  safePadding: 80,
  frameInset: 34,
} as const;

export const EASE_EDITORIAL = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_CALM = Easing.bezier(0.4, 0, 0.2, 1);

export const getSceneEnvelopeOpacity = (
  frame: number,
  durationInFrames: number,
  fadeInFrames = 14,
  fadeOutFrames = 16
): number => {
  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_CALM,
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - fadeOutFrames, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASE_CALM,
    }
  );
  return Math.min(fadeIn, fadeOut);
};

export const getKenBurnsScale = (
  frame: number,
  durationInFrames: number
): number =>
  interpolate(frame, [0, durationInFrames], [1.0, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

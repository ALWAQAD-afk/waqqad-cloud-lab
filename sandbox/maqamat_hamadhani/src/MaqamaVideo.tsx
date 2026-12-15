import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { EpisodeConfig, PhraseItem } from "./types";

export interface MaqamaVideoProps {
  episode: EpisodeConfig;
}

const FONT_FAMILY = "'Amiri', 'Noto Naskh Arabic', serif";
const FADE_DURATION_SEC = 0.15; // 150ms calm fade only

const getActivePhrase = (
  phrases: PhraseItem[],
  currentTimeSec: number
): PhraseItem | null => {
  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    if (currentTimeSec >= p.start && currentTimeSec <= p.end) {
      return p;
    }
  }
  return null;
};

const getPhraseOpacity = (
  phrase: PhraseItem,
  currentTimeSec: number
): number => {
  const duration = phrase.end - phrase.start;
  const fade = Math.min(FADE_DURATION_SEC, duration / 3);
  const elapsed = currentTimeSec - phrase.start;
  const remaining = phrase.end - currentTimeSec;

  const fadeIn = interpolate(elapsed, [0, fade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(remaining, [0, fade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return Math.min(fadeIn, fadeOut);
};

export const MaqamaVideo: React.FC<MaqamaVideoProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeSec = frame / fps;

  const { theme, timing } = episode;
  const activePhrase = getActivePhrase(timing.phrases, currentTimeSec);
  const phraseOpacity = activePhrase
    ? getPhraseOpacity(activePhrase, currentTimeSec)
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.paperBg,
        direction: "rtl",
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Audio src={staticFile(`${episode.slug}/${episode.audioFile}`)} />

      {/* Quiet classical book-page running header */}
      <div
        style={{
          width: 1480,
          paddingTop: 42,
          paddingBottom: 16,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "baseline",
          borderBottom: `1px solid ${theme.ruleColor}`,
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 400,
            color: theme.mutedColor,
            lineHeight: 1.4,
          }}
        >
          {episode.seriesTitle}
        </div>
        <div
          style={{
            fontSize: 25,
            fontWeight: 700,
            color: theme.accentColor,
            lineHeight: 1.4,
          }}
        >
          {episode.headerTitle}
        </div>
      </div>

      {/* Fixed, unstretched artwork frame */}
      <div
        style={{
          marginTop: 36,
          backgroundColor: theme.matBg,
          border: `1px solid ${theme.frameBorder}`,
          padding: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 880,
            height: 440,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.paperBg,
          }}
        >
          <Img
            src={staticFile(`${episode.slug}/${episode.imageFile}`)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>
      </div>

      {/* Wide, clean text region with high contrast */}
      <div
        style={{
          flex: 1,
          width: 1420,
          paddingTop: 28,
          paddingBottom: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {activePhrase && (
          <div
            style={{
              opacity: phraseOpacity,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {activePhrase.kind === "title" ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 68,
                    fontWeight: 700,
                    color: theme.accentColor,
                    textAlign: "center",
                    lineHeight: 1.6,
                  }}
                >
                  {activePhrase.text}
                </div>
                <div
                  style={{
                    width: 96,
                    height: 2,
                    backgroundColor: theme.frameBorder,
                  }}
                />
              </div>
            ) : activePhrase.kind === "verse" && activePhrase.lines ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {activePhrase.lines.slice(0, 2).map((line, index) => (
                  <div
                    key={index}
                    style={{
                      fontSize: 52,
                      fontWeight: 400,
                      color: theme.inkColor,
                      textAlign: "center",
                      lineHeight: 1.95,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  fontSize: 54,
                  fontWeight: 400,
                  color: theme.inkColor,
                  textAlign: "center",
                  lineHeight: 1.95,
                  maxWidth: 1360,
                }}
              >
                {activePhrase.text}
              </div>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { COLORS } from "../theme";

interface RichTextProps {
  text: string;
  highlightColor?: string;
}

/**
 * Renders Arabic prose with **highlighted** spans without splitting characters,
 * preserving full Arabic cursive shaping and ligatures.
 */
export const RichText: React.FC<RichTextProps> = ({
  text,
  highlightColor = COLORS.emerald,
}) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          const content = part.slice(2, -2);
          return (
            <strong
              key={index}
              style={{
                color: highlightColor,
                fontWeight: 700,
              }}
            >
              {content}
            </strong>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
};

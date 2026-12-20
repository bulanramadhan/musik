import type { CSSProperties, FC } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type TimedLyricWord = {
  text: string;
  start: number;
  end: number;
};

type TimedLyricWordsProps = {
  words: TimedLyricWord[];
  fontSize: number;
  color: string;
  align?: "left" | "center";
};

export const TimedLyricWords: FC<TimedLyricWordsProps> = ({
  words,
  fontSize,
  color,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: align === "left" ? "flex-start" : "center",
    alignItems: "baseline",
    columnGap: fontSize * 0.16,
    rowGap: fontSize * 0.08,
    fontSize,
    fontWeight: 900,
    letterSpacing: -4,
    lineHeight: 0.95,
    color,
    textAlign: align,
  };

  return (
    <div style={containerStyle}>
      {words.map((word, index) => {
        const wordFrame = frame - Math.round(word.start * fps);
        const progress = spring({
          frame: wordFrame,
          fps,
          config: { damping: 18, stiffness: 120, mass: 0.7 },
        });
        const opacity = interpolate(progress, [0, 1], [0, 1]);
        const translateY = interpolate(progress, [0, 1], [80, 0]);
        const blur = interpolate(progress, [0, 1], [10, 0]);

        return (
          <span
            key={`${index}-${word.start}-${word.text}`}
            style={{
              display: "inline-block",
              opacity,
              transform: `translateY(${translateY}px)`,
              filter: `blur(${blur}px)`,
              whiteSpace: "pre",
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

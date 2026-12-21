import type { CSSProperties, FC } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type KineticTextMode = "word" | "line";

export type KineticTextProps = {
  text: string;
  mode?: KineticTextMode;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  letterSpacing?: number;
  lineHeight?: number;
  startFrame?: number;
  staggerFrames?: number;
  rise?: number;
  style?: CSSProperties;
};

export const KineticText: FC<KineticTextProps> = ({
  text,
  mode = "word",
  fontSize = 150,
  color = "#171717",
  fontWeight = 900,
  letterSpacing = -4,
  lineHeight = 0.95,
  startFrame = 0,
  staggerFrames = 4,
  rise = 90,
  style,
}) => {
  const frame = useCurrentFrame() - startFrame;
  const { fps } = useVideoConfig();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const items = mode === "line" ? [text] : words;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: mode === "word" ? fontSize * 0.16 : 0,
        rowGap: fontSize * 0.08,
        color,
        fontSize,
        fontWeight,
        letterSpacing,
        lineHeight,
        ...style,
      }}
    >
      {items.map((item, index) => {
        const localFrame = frame - index * staggerFrames;
        const progress = spring({
          frame: localFrame,
          fps,
          config: { damping: 18, stiffness: 120, mass: 0.7 },
        });
        const opacity = interpolate(progress, [0, 1], [0, 1]);
        const translateY = interpolate(progress, [0, 1], [rise, 0]);
        const blur = interpolate(progress, [0, 1], [12, 0]);

        return (
          <span
            key={`${index}-${item}`}
            style={{
              display: "inline-block",
              opacity,
              transform: `translateY(${translateY}px)`,
              filter: `blur(${blur}px)`,
              whiteSpace: "pre",
            }}
          >
            {item}
          </span>
        );
      })}
    </div>
  );
};

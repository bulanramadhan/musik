import type { CSSProperties, FC } from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type MaskedHeadlineProps = {
  text: string;
  fontSize?: number;
  color?: string;
  backgroundColor?: string;
  startFrame?: number;
  durationFrames?: number;
  style?: CSSProperties;
};

export const MaskedHeadline: FC<MaskedHeadlineProps> = ({
  text,
  fontSize = 260,
  color = "#F4F0E8",
  backgroundColor = "#E43D30",
  startFrame = 0,
  durationFrames = 20,
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        overflow: "hidden",
        padding: "0.08em 0.16em 0.14em",
        backgroundColor,
        color,
        fontSize,
        fontWeight: 900,
        lineHeight: 0.95,
        letterSpacing: "-0.055em",
        clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

import type { CSSProperties, FC } from "react";

type DiagonalStripeProps = {
  color: string;
  width: number;
  height: number;
  angle?: number;
  style?: CSSProperties;
};

export const DiagonalStripe: FC<DiagonalStripeProps> = ({
  color,
  width,
  height,
  angle = -24,
  style,
}) => (
  <div
    aria-hidden="true"
    style={{
      position: "absolute",
      width,
      height,
      backgroundColor: color,
      transform: `rotate(${angle}deg)`,
      ...style,
    }}
  />
);

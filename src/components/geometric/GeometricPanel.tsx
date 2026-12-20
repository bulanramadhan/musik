import type { CSSProperties, FC } from "react";

type GeometricPanelProps = {
  width: number;
  height: number;
  color: string;
  style?: CSSProperties;
};

export const GeometricPanel: FC<GeometricPanelProps> = ({
  width,
  height,
  color,
  style,
}) => (
  <div
    aria-hidden="true"
    style={{
      position: "absolute",
      width,
      height,
      backgroundColor: color,
      ...style,
    }}
  />
);

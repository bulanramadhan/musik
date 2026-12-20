import type { CSSProperties, FC } from "react";

type GeometricCircleProps = {
  size: number;
  color: string;
  style?: CSSProperties;
  borderWidth?: number;
  borderColor?: string;
};

export const GeometricCircle: FC<GeometricCircleProps> = ({
  size,
  color,
  style,
  borderWidth = 0,
  borderColor = color,
}) => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: "50%",
        boxSizing: "border-box",
        backgroundColor: borderWidth > 0 ? "transparent" : color,
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : "none",
        ...style,
      }}
    />
  );
};

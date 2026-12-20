import type { CSSProperties, FC } from "react";
import { mixHex } from "../../utils/colors";

type IsometricBlockProps = {
  width: number;
  height: number;
  depth: number;
  color: string;
  rotationX?: number;
  rotationY?: number;
  style?: CSSProperties;
};

export const IsometricBlock: FC<IsometricBlockProps> = ({
  width,
  height,
  depth,
  color,
  rotationX = -18,
  rotationY = 28,
  style,
}) => {
  const faceBase: CSSProperties = {
    position: "absolute",
    left: "50%",
    top: "50%",
    backfaceVisibility: "hidden",
    boxSizing: "border-box",
  };

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width,
        height,
        perspective: 1200,
        pointerEvents: "none",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          transform: `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`,
        }}
      >
        <div
          style={{
            ...faceBase,
            width,
            height,
            backgroundColor: color,
            transform: `translate(-50%, -50%) translateZ(${depth / 2}px)`,
          }}
        />
        <div
          style={{
            ...faceBase,
            width: depth,
            height,
            backgroundColor: mixHex(color, "#000000", 0.28),
            transform: `translate(-50%, -50%) rotateY(90deg) translateZ(${width / 2}px)`,
          }}
        />
        <div
          style={{
            ...faceBase,
            width,
            height: depth,
            backgroundColor: mixHex(color, "#FFFFFF", 0.2),
            transform: `translate(-50%, -50%) rotateX(90deg) translateZ(${height / 2}px)`,
          }}
        />
      </div>
    </div>
  );
};

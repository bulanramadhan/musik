import type { CSSProperties, FC } from "react";

type EditorialGridProps = {
  color?: string;
  opacity?: number;
  cellSize?: number;
};

export const EditorialGrid: FC<EditorialGridProps> = ({
  color = "#77756F",
  opacity = 0.16,
  cellSize = 120,
}) => {
  const style: CSSProperties = {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    opacity,
    backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
    backgroundSize: `${cellSize}px ${cellSize}px`,
  };

  return <div aria-hidden="true" style={style} />;
};

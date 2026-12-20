import type { FC } from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DiagonalStripe,
  EditorialGrid,
  GeometricCircle,
  GeometricPanel,
} from "../components/geometric";
import { EDITORIAL_PALETTE as palette } from "../config/video";

type EditorialGeometricPreviewProps = {
  title: string;
};

export const EditorialGeometricPreview: FC<EditorialGeometricPreviewProps> = ({
  title,
}) => {
  const titleWords = title.trim().split(/\s+/);
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    delay: 8,
    config: { damping: 18, stiffness: 90, mass: 0.8 },
  });

  const titleY = interpolate(entrance, [0, 1], [180, 0]);
  const titleOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const redRotation = interpolate(frame, [0, durationInFrames], [-18, 24]);
  const blueScale = interpolate(
    frame,
    [0, 50, 110, 180, 250, durationInFrames],
    [0.72, 1.08, 0.92, 1.12, 0.94, 1.04],
    { extrapolateRight: "clamp" },
  );
  const yellowX = interpolate(frame, [0, durationInFrames], [120, -90]);
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 28, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        overflow: "hidden",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <EditorialGrid color={palette.muted} opacity={0.16} cellSize={120} />

      <GeometricCircle
        size={1040}
        color={palette.blue}
        style={{
          right: -380,
          top: 470,
          transform: `scale(${blueScale})`,
        }}
      />

      <GeometricPanel
        width={720}
        height={720}
        color={palette.red}
        style={{
          left: -310,
          bottom: 620,
          transform: `rotate(${redRotation}deg)`,
        }}
      />

      <GeometricCircle
        size={430}
        color={palette.yellow}
        style={{
          right: 130,
          bottom: 390,
          transform: `translateX(${yellowX}px)`,
        }}
      />

      <DiagonalStripe
        color={palette.ink}
        width={900}
        height={18}
        angle={-32}
        style={{ top: 1030, right: -240, opacity: 0.9 }}
      />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 150,
          right: 150,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: 5,
        }}
      >
        <span>MV / 001</span>
        <span>EDITORIAL GEOMETRIC</span>
      </div>

      <GeometricPanel
        width={150}
        height={16}
        color={palette.red}
        style={{ left: 150, top: 300 }}
      />

      <div
        style={{
          position: "absolute",
          left: 135,
          top: "50%",
          width: 1890,
          transform: `translateY(calc(-50% + ${titleY}px))`,
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            fontSize: 92,
            fontWeight: 900,
            letterSpacing: 15,
            lineHeight: 1,
            marginBottom: 34,
          }}
        >
          A STORY IN MOTION
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: 440,
            fontWeight: 900,
            letterSpacing: -28,
            lineHeight: 0.82,
            textTransform: "uppercase",
          }}
        >
          <div>{titleWords[0] ?? "LARI"}</div>
          <div style={{ marginLeft: 210 }}>{titleWords[1] ?? "DARI"}</div>
          <div style={{ color: palette.red, marginLeft: 30 }}>
            {titleWords.slice(2).join(" ") || "KENANGAN"}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 105,
          top: "42%",
          writingMode: "vertical-rl",
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: 8,
        }}
      >
        MOVE FORWARD / 2026
      </div>

      <div
        style={{
          position: "absolute",
          left: 150,
          bottom: 145,
          right: 150,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 4,
        }}
      >
        <span>TYPE / FORM / RHYTHM</span>
        <span>9:16 — 4K</span>
      </div>

      <GeometricCircle
        size={210}
        color={palette.ink}
        borderWidth={18}
        style={{
          right: 210,
          top: 340,
          transform: `rotate(${redRotation * -1}deg)`,
        }}
      />

      <AbsoluteFill
        style={{
          backgroundColor: palette.ink,
          opacity: 1 - outroOpacity,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

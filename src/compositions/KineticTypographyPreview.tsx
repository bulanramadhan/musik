import type { FC } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EditorialGrid, GeometricCircle, GeometricPanel } from "../components/geometric";
import { KineticText, MaskedHeadline } from "../components/typography";
import { EDITORIAL_PALETTE as palette } from "../config/video";

type KineticTypographyPreviewProps = {
  phrase: string;
};

export const KineticTypographyPreview: FC<KineticTypographyPreviewProps> = ({ phrase }) => {
  const frame = useCurrentFrame();
  const accentX = interpolate(frame, [0, 180], [-180, 220], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        overflow: "hidden",
        padding: 150,
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <EditorialGrid color={palette.muted} opacity={0.14} cellSize={120} />
      <GeometricPanel
        width={520}
        height={520}
        color={palette.blue}
        style={{ right: -180, top: 540, transform: "rotate(18deg)" }}
      />
      <GeometricCircle
        size={620}
        color={palette.yellow}
        style={{ left: -300, bottom: 420 }}
      />
      <GeometricPanel
        width={1000}
        height={24}
        color={palette.red}
        style={{ right: -180, top: 1500, transform: `translateX(${accentX}px) rotate(-28deg)` }}
      />

      <div style={{ position: "relative", zIndex: 2, marginTop: 400 }}>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: 10, marginBottom: 90 }}>
          TYPE STUDY / 002
        </div>
        <KineticText
          text={phrase}
          mode="word"
          fontSize={300}
          color={palette.ink}
          staggerFrames={6}
          rise={180}
          style={{ maxWidth: 1800 }}
        />
        <div style={{ marginTop: 100 }}>
          <MaskedHeadline
            text="LEPASKAN!"
            fontSize={180}
            color={palette.paper}
            backgroundColor={palette.red}
            startFrame={48}
            durationFrames={24}
          />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          zIndex: 3,
          bottom: 150,
          left: 150,
          right: 150,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: 5,
        }}
      >
        <span>WORD / LINE / MASK</span>
        <span>FRAME-DRIVEN TYPE</span>
      </div>
    </AbsoluteFill>
  );
};

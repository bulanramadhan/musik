import type { FC } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { AudioEnvelope } from "../../types/audio";
import { getAudioBandsAtTime, getBeatPulseAtTime } from "../../utils/audio";

type AudioReactiveShapesProps = {
  envelope: AudioEnvelope;
  color?: string;
  secondaryColor?: string;
  timeOffsetSeconds?: number;
};

const BAR_ANGLES = Array.from({ length: 24 }, (_, index) => index * 15);

export const AudioReactiveShapes: FC<AudioReactiveShapesProps> = ({
  envelope,
  color = "#3155D9",
  secondaryColor = "#F04438",
  timeOffsetSeconds = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = timeOffsetSeconds + frame / fps;
  const bands = getAudioBandsAtTime(envelope, time);
  const beatPulse = getBeatPulseAtTime(envelope.beats ?? [], time);
  const pulse = 1 + bands.bass * 0.2 + beatPulse * 0.14;
  const ringScale = interpolate(
    Math.min(1, bands.amplitude + beatPulse * 0.18),
    [0, 1],
    [0.82, 1.16],
  );

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: 1040,
        height: 1040,
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) scale(${pulse})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 120,
          border: `${12 + bands.mid * 18 + beatPulse * 10}px solid ${color}`,
          borderRadius: "50%",
          transform: `scale(${ringScale})`,
          opacity: 0.25 + bands.amplitude * 0.55 + beatPulse * 0.2,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 250,
          border: `${8 + bands.treble * 12}px solid ${secondaryColor}`,
          borderRadius: "50%",
          transform: `scale(${1 + bands.treble * 0.3 + beatPulse * 0.08})`,
          opacity: 0.2 + bands.treble * 0.7,
        }}
      />
      {BAR_ANGLES.map((angle, index) => {
        const band = index % 3 === 0 ? bands.bass : index % 3 === 1 ? bands.mid : bands.treble;
        const length = 60 + band * 260 + beatPulse * 36;
        return (
          <div
            key={angle}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 12,
              height: length,
              backgroundColor: index % 2 === 0 ? color : secondaryColor,
              borderRadius: 8,
              opacity: 0.35 + band * 0.65,
              transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-390px)`,
              transformOrigin: "center",
            }}
          />
        );
      })}
    </div>
  );
};

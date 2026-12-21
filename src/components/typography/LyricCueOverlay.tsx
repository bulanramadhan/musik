import type { FC } from "react";
import { useVideoConfig } from "remotion";
import { KineticText } from "./KineticText";
import { MaskedHeadline } from "./MaskedHeadline";
import { TimedLyricWords } from "./TimedLyricWords";
import type { LyricCue } from "../../types/lyrics";

type LyricCueOverlayProps = {
  cue: LyricCue | null;
  fontSize?: number;
  color?: string;
};

export const LyricCueOverlay: FC<LyricCueOverlayProps> = ({
  cue,
  fontSize = 190,
  color = "#151515",
}) => {
  const { fps } = useVideoConfig();
  if (!cue) return null;

  const emphasisScale = cue.emphasis === "impact" ? 1.14 : cue.emphasis === "accent" ? 1.05 : 1;
  const startFrame = Math.round(cue.start * fps);
  const align = cue.mode === "phrase" ? "left" : "center";

  return (
    <div
      style={{
        position: "absolute",
        left: align === "left" ? 190 : 150,
        right: 150,
        top: cue.mode === "phrase" ? "46%" : "50%",
        transform: `translateY(-50%) scale(${emphasisScale})`,
        transformOrigin: align === "left" ? "left center" : "center",
        zIndex: 10,
      }}
    >
      {cue.emphasis === "impact" ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <MaskedHeadline
            text={cue.text}
            fontSize={fontSize}
            color="#F1EFE8"
            backgroundColor="#F04438"
            startFrame={startFrame}
            durationFrames={16}
          />
        </div>
      ) : cue.words?.length ? (
        <TimedLyricWords words={cue.words} fontSize={fontSize} color={color} align={align} />
      ) : (
        <KineticText
          text={cue.text}
          mode={cue.mode === "word" ? "word" : "line"}
          fontSize={fontSize}
          color={color}
          startFrame={startFrame}
          staggerFrames={cue.emphasis === "accent" ? 2 : 4}
          rise={80}
          style={{
            justifyContent: align === "left" ? "flex-start" : "center",
            textAlign: align,
          }}
        />
      )}
    </div>
  );
};

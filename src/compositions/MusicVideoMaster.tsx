import type { FC } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioReactiveShapes } from "../components/audio";
import { EditorialGrid, GeometricCircle, GeometricPanel, IsometricBlock } from "../components/geometric";
import { LyricCueOverlay } from "../components/typography";
import type { AudioEnvelope } from "../types/audio";
import type { LyricCue } from "../types/lyrics";
import { getActiveLyricCue } from "../utils/lyrics";
import { getAudioBandsAtTime } from "../utils/audio";
import { getAdaptivePalette } from "../utils/colors";

export type MusicVideoProps = {
  title: string;
  audioSrc: string;
  durationInSeconds: number;
  sourceStartSeconds: number;
  audioEnvelope: AudioEnvelope;
  lyricCues: LyricCue[];
};

export const MusicVideoMaster: FC<MusicVideoProps> = ({
  title,
  audioSrc,
  durationInSeconds,
  sourceStartSeconds,
  audioEnvelope,
  lyricCues,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sourceTime = sourceStartSeconds + frame / fps;
  const bands = getAudioBandsAtTime(audioEnvelope, sourceTime);
  const adaptivePalette = getAdaptivePalette(bands.amplitude);
  const activeCue = getActiveLyricCue(lyricCues, sourceTime);
  const cueForComposition = activeCue
    ? {
        ...activeCue,
        start: activeCue.start - sourceStartSeconds,
        end: activeCue.end - sourceStartSeconds,
        words: activeCue.words?.map((word) => ({
          ...word,
          start: word.start - sourceStartSeconds,
          end: word.end - sourceStartSeconds,
        })),
      }
    : null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: adaptivePalette.background,
        color: adaptivePalette.foreground,
        overflow: "hidden",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <Audio
        src={staticFile(audioSrc)}
        trimBefore={Math.round(sourceStartSeconds * fps)}
        durationInFrames={Math.round(durationInSeconds * fps)}
      />
      <EditorialGrid color={adaptivePalette.foreground} opacity={0.12} cellSize={120} />
      <GeometricCircle
        size={1120 + bands.bass * 260}
        color={adaptivePalette.accent}
        style={{ right: -420, top: 520, opacity: 0.82 }}
      />
      <GeometricPanel
        width={780 + bands.mid * 240}
        height={42 + bands.treble * 70}
        color={adaptivePalette.secondary}
        style={{
          left: -260,
          bottom: 720,
          transform: `rotate(${-24 + bands.treble * 18}deg)`,
        }}
      />
      <GeometricCircle
        size={340}
        color={adaptivePalette.tertiary}
        borderWidth={18 + bands.treble * 20}
        style={{ right: 190, bottom: 420, opacity: 0.82 }}
      />
      <IsometricBlock
        width={520}
        height={520}
        depth={150}
        color={adaptivePalette.tertiary}
        rotationX={-22 + bands.mid * 10}
        rotationY={24 + bands.bass * 14}
        style={{ right: 260, top: 1120, opacity: 0.86 }}
      />
      <AudioReactiveShapes
        envelope={audioEnvelope}
        timeOffsetSeconds={sourceStartSeconds}
        color={adaptivePalette.accent}
        secondaryColor={adaptivePalette.secondary}
      />
      <div
        style={{
          position: "absolute",
          top: 140,
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: 7,
          zIndex: 5,
          color: adaptivePalette.foreground,
        }}
      >
        <span>MV / 001</span>
        <span>{title.toUpperCase()}</span>
      </div>
      <LyricCueOverlay
        cue={cueForComposition}
        fontSize={activeCue?.emphasis === "impact" ? 250 : 190}
        color={adaptivePalette.foreground}
      />
      <div
        style={{
          position: "absolute",
          bottom: 140,
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "space-between",
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 5,
          zIndex: 5,
          color: adaptivePalette.foreground,
        }}
      >
        <span>EDITORIAL / GEOMETRIC</span>
        <span>
          {Math.floor(sourceTime / 60).toString().padStart(2, "0")}:
          {Math.floor(sourceTime % 60).toString().padStart(2, "0")}
        </span>
      </div>
    </AbsoluteFill>
  );
};

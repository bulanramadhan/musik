import { Composition } from "remotion";
import { EditorialGeometricPreview } from "./compositions/EditorialGeometricPreview";
import { KineticTypographyPreview } from "./compositions/KineticTypographyPreview";
import { MusicVideoMaster } from "./compositions/MusicVideoMaster";
import { AUDIO_ENVELOPE, LYRIC_CUES } from "./data/project";
import { SONG_CONFIG } from "./config/song";
import { VIDEO_CONFIG } from "./config/video";

const MASTER_DURATION_IN_FRAMES = Math.max(
  1,
  Math.floor(AUDIO_ENVELOPE.durationInSeconds * VIDEO_CONFIG.fps),
);
const MASTER_DURATION_IN_SECONDS = MASTER_DURATION_IN_FRAMES / VIDEO_CONFIG.fps;

const DEFAULT_MUSIC_VIDEO_PROPS = {
  title: SONG_CONFIG.title,
  audioSrc: SONG_CONFIG.audioSrc,
  durationInSeconds: MASTER_DURATION_IN_SECONDS,
  sourceStartSeconds: 0,
  audioEnvelope: AUDIO_ENVELOPE,
  lyricCues: LYRIC_CUES,
};

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="EditorialGeometricPreview"
        component={EditorialGeometricPreview}
        durationInFrames={VIDEO_CONFIG.durationInSeconds * VIDEO_CONFIG.fps}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{ title: "LARI DARI KENANGAN" }}
      />
      <Composition
        id="KineticTypographyPreview"
        component={KineticTypographyPreview}
        durationInFrames={VIDEO_CONFIG.durationInSeconds * VIDEO_CONFIG.fps}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{ phrase: "LARI DARI KENANGAN" }}
      />
      <Composition
        id="MusicVideoMaster"
        component={MusicVideoMaster}
        durationInFrames={MASTER_DURATION_IN_FRAMES}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={DEFAULT_MUSIC_VIDEO_PROPS}
      />
      <Composition
        id="MusicVideoHighlightTemplate"
        component={MusicVideoMaster}
        durationInFrames={SONG_CONFIG.highlightDurationInSeconds * VIDEO_CONFIG.fps}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
        defaultProps={{
          ...DEFAULT_MUSIC_VIDEO_PROPS,
          durationInSeconds: SONG_CONFIG.highlightDurationInSeconds,
        }}
      />
    </>
  );
};

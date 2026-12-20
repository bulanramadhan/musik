import { Composition } from "remotion";
import { EditorialGeometricPreview } from "./compositions/EditorialGeometricPreview";
import { KineticTypographyPreview } from "./compositions/KineticTypographyPreview";
import { VIDEO_CONFIG } from "./config/video";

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
    </>
  );
};

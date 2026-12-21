import { existsSync, mkdirSync, statSync, unlinkSync, copyFileSync, readFileSync } from "node:fs";
import { resolve, dirname, basename } from "node:path";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { combineChunks, renderMedia, selectComposition } from "@remotion/renderer";

const root = process.cwd();
const outputLocation = resolve(process.env.RENDER_OUTPUT ?? "out/lari-dari-kenangan-master.mp4");
const checkpointDirectory = resolve(process.env.RENDER_CHUNK_DIR ?? "out/render-checkpoints");
const workDirectory = resolve(process.env.RENDER_WORK_DIR ?? "out/render-work");
const chunkFrames = Number(process.env.RENDER_CHUNK_FRAMES ?? 900);
const concurrency = Number(process.env.RENDER_CONCURRENCY ?? 2);
const renderMode = process.env.RENDER_MODE ?? "cpu";
const crf = Number(process.env.RENDER_CRF ?? 18);
const videoBitrate = process.env.RENDER_VIDEO_BITRATE ?? "18M";
const compositionId = process.env.RENDER_COMPOSITION_ID ?? "MusicVideoMaster";
const inputProps = JSON.parse(process.env.RENDER_INPUT_PROPS ?? "{}");
const fpsExpected = 30;
const audioEnvelope = JSON.parse(readFileSync(resolve(root, "src/data/audio-envelope.json"), "utf8"));
const lyricCues = JSON.parse(readFileSync(resolve(root, "src/data/lyric-cues.json"), "utf8"));
const sourceSampleRate = Number(audioEnvelope.sourceSampleRate ?? 48000);
if (!Number.isInteger(sourceSampleRate) || sourceSampleRate < 8000) {
  throw new Error("Audio envelope does not contain a valid source sample rate.");
}
if (!Array.isArray(audioEnvelope.points) || audioEnvelope.points.length === 0) {
  throw new Error("Audio envelope is empty. Run npm run analyze:audio first.");
}
if (!Array.isArray(lyricCues) || lyricCues.length === 0) {
  throw new Error("Lyric cue data is empty. Add verified cues to src/data/lyric-cues.json first.");
}

const validateCueData = () => {
  const ids = new Set();
  const ordered = [...lyricCues].sort((a, b) => a.start - b.start);
  for (const cue of ordered) {
    if (!cue.id || ids.has(cue.id) || !cue.text?.trim()) {
      throw new Error("Every lyric cue needs a unique id and non-empty text.");
    }
    ids.add(cue.id);
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start || cue.end > audioEnvelope.durationInSeconds) {
      throw new Error(`Invalid time range in lyric cue: ${cue.id}`);
    }
    if (!["word", "phrase", "line"].includes(cue.mode)) {
      throw new Error(`Invalid display mode in lyric cue: ${cue.id}`);
    }
    if (cue.emphasis && !["normal", "accent", "impact"].includes(cue.emphasis)) {
      throw new Error(`Invalid emphasis in lyric cue: ${cue.id}`);
    }
    const words = [...(cue.words ?? [])].sort((a, b) => a.start - b.start);
    for (const word of words) {
      if (!word.text?.trim() || !Number.isFinite(word.start) || !Number.isFinite(word.end) || word.start < cue.start || word.end > cue.end || word.end <= word.start) {
        throw new Error(`Invalid word timing in lyric cue: ${cue.id}`);
      }
    }
    for (let index = 1; index < words.length; index++) {
      if (words[index].start < words[index - 1].end) {
        throw new Error(`Overlapping word timings in lyric cue: ${cue.id}`);
      }
    }
  }
  for (let index = 1; index < ordered.length; index++) {
    if (ordered[index].start < ordered[index - 1].end) {
      throw new Error(`Overlapping lyric cues: ${ordered[index - 1].id} and ${ordered[index].id}`);
    }
  }
};
validateCueData();

const validateAudioData = () => {
  let previousTime = -1;
  for (const [index, point] of audioEnvelope.points.entries()) {
    if (!Number.isFinite(point.time) || point.time <= previousTime || point.time > audioEnvelope.durationInSeconds + 0.1) {
      throw new Error(`Audio envelope timestamps are invalid at sample ${index}.`);
    }
    previousTime = point.time;
    for (const key of ["amplitude", "bass", "mid", "treble"]) {
      const value = point[key] ?? point.amplitude;
      if (!Number.isFinite(value) || value < 0 || value > 1) {
        throw new Error(`Audio envelope has an invalid ${key} value at sample ${index}.`);
      }
    }
  }
  const beats = audioEnvelope.beats ?? [];
  for (let index = 0; index < beats.length; index++) {
    if (!Number.isFinite(beats[index]) || beats[index] < 0 || beats[index] > audioEnvelope.durationInSeconds + 0.1 || (index > 0 && beats[index] <= beats[index - 1])) {
      throw new Error(`Audio beat timestamps are invalid at index ${index}.`);
    }
  }
};
validateAudioData();


if (!Number.isInteger(chunkFrames) || chunkFrames < 1) {
  throw new Error("RENDER_CHUNK_FRAMES must be a positive integer.");
}
if (!Number.isInteger(concurrency) || concurrency < 1) {
  throw new Error("RENDER_CONCURRENCY must be a positive integer.");
}
if (!["cpu", "gpu"].includes(renderMode)) {
  throw new Error("RENDER_MODE must be either 'cpu' or 'gpu'.");
}

mkdirSync(checkpointDirectory, { recursive: true });
mkdirSync(workDirectory, { recursive: true });
mkdirSync(dirname(outputLocation), { recursive: true });

const probeDuration = (file) => {
  const value = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file],
    { encoding: "utf8" },
  ).trim();
  const duration = Number(value);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Could not read media duration: ${file}`);
  }
  return duration;
};

const isValidCheckpoint = (file, expectedDuration, tolerance) => {
  try {
    if (!existsSync(file) || statSync(file).size < 1024) return false;
    return Math.abs(probeDuration(file) - expectedDuration) <= tolerance;
  } catch {
    return false;
  }
};

const logProgress = (label) => {
  let lastLogged = -10;
  return ({ progress }) => {
    const percent = Math.floor(progress * 100);
    if (percent >= lastLogged + 10 || percent === 100) {
      console.log(`  ${label}: ${percent}%`);
      lastLogged = percent;
    }
  };
};

const main = async () => {
  console.log("Bundling Remotion project...");
  const serveUrl = await bundle({
    entryPoint: resolve(root, "src/index.ts"),
    onProgress: (progress) => {
      const percent = Math.floor(progress * 100);
      if (percent % 20 === 0) console.log(`Bundle: ${percent}%`);
    },
  });

  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    inputProps,
  });

  if (composition.fps !== fpsExpected) {
    throw new Error(`Expected ${fpsExpected} fps, received ${composition.fps} fps.`);
  }
  if (composition.width !== 2160 || composition.height !== 3840) {
    throw new Error(`Expected 2160x3840 portrait output, received ${composition.width}x${composition.height}.`);
  }
  const expectedDuration = composition.durationInFrames / composition.fps;
  const sourceStartSeconds = Number(inputProps.sourceStartSeconds ?? 0);
  const requestedDuration = Number(inputProps.durationInSeconds ?? expectedDuration);
  if (!Number.isFinite(sourceStartSeconds) || sourceStartSeconds < 0 || !Number.isFinite(requestedDuration) || Math.abs(requestedDuration - expectedDuration) > 0.05) {
    throw new Error("Render inputProps contain an invalid source offset or duration.");
  }
  if (sourceStartSeconds + expectedDuration > audioEnvelope.durationInSeconds + 0.1) {
    throw new Error("Requested composition range extends beyond the source audio.");
  }

  const totalFrames = composition.durationInFrames;
  const ranges = [];
  for (let start = 0; start < totalFrames; start += chunkFrames) {
    ranges.push([start, Math.min(start + chunkFrames - 1, totalFrames - 1)]);
  }

  const videoFiles = [];
  const audioFiles = [];

  console.log(`Composition: ${compositionId} / ${composition.width}x${composition.height} @ ${composition.fps} fps`);
  console.log(`Frames: ${totalFrames}; chunks: ${ranges.length}; mode: ${renderMode}`);

  for (let index = 0; index < ranges.length; index++) {
    const [startFrame, endFrame] = ranges[index];
    const expectedDuration = (endFrame - startFrame + 1) / composition.fps;
    const chunkId = `${String(startFrame).padStart(6, "0")}-${String(endFrame).padStart(6, "0")}`;
    const videoCheckpoint = resolve(checkpointDirectory, `video-${chunkId}.ts`);
    const audioCheckpoint = resolve(checkpointDirectory, `audio-${chunkId}.aac`);
    const localVideo = resolve(workDirectory, `video-${chunkId}.ts`);
    const localAudio = resolve(workDirectory, `audio-${chunkId}.aac`);

    const videoValid = isValidCheckpoint(videoCheckpoint, expectedDuration, 0.35);
    const audioValid = isValidCheckpoint(audioCheckpoint, expectedDuration, 0.8);

    if (videoValid && audioValid) {
      console.log(`[${index + 1}/${ranges.length}] Reusing verified checkpoint ${chunkId}`);
      videoFiles.push(videoCheckpoint);
      audioFiles.push(audioCheckpoint);
      continue;
    }

    for (const file of [videoCheckpoint, audioCheckpoint, localVideo, localAudio]) {
      if (existsSync(file)) unlinkSync(file);
    }

    console.log(`[${index + 1}/${ranges.length}] Rendering frames ${startFrame}-${endFrame}`);

    const renderOptions = {
      composition,
      serveUrl,
      codec: "h264-ts",
      outputLocation: localVideo,
      inputProps,
      frameRange: [startFrame, endFrame],
      compositionStart: 0,
      audioCodec: "aac",
      separateAudioTo: localAudio,
      forSeamlessAacConcatenation: true,
      enforceAudioTrack: true,
      numberOfGifLoops: null,
      sampleRate: sourceSampleRate,
      concurrency,
      logLevel: "info",
      onProgress: logProgress(`Chunk ${index + 1}/${ranges.length}`),
      ...(renderMode === "gpu"
        ? {
            hardwareAcceleration: "if-possible",
            videoBitrate,
            chromiumOptions: { gl: "angle-egl" },
            chromeMode: "chrome-for-testing",
          }
        : {
            hardwareAcceleration: "disable",
            crf,
            chromeMode: "headless-shell",
          }),
    };

    await renderMedia(renderOptions);

    if (!isValidCheckpoint(localVideo, expectedDuration, 0.35)) {
      throw new Error(`Rendered video chunk failed verification: ${basename(localVideo)}`);
    }
    if (!isValidCheckpoint(localAudio, expectedDuration, 0.8)) {
      throw new Error(`Rendered audio chunk failed verification: ${basename(localAudio)}`);
    }

    copyFileSync(localVideo, videoCheckpoint);
    copyFileSync(localAudio, audioCheckpoint);
    unlinkSync(localVideo);
    unlinkSync(localAudio);

    videoFiles.push(videoCheckpoint);
    audioFiles.push(audioCheckpoint);
    console.log(`Checkpoint saved to Drive/work directory: ${chunkId}`);
  }

  if (existsSync(outputLocation)) unlinkSync(outputLocation);
  console.log("Combining verified audio/video chunks...");

  await combineChunks({
    videoFiles,
    audioFiles,
    outputLocation,
    codec: "h264",
    fps: composition.fps,
    framesPerChunk: chunkFrames,
    audioCodec: "aac",
    preferLossless: false,
    compositionDurationInFrames: composition.durationInFrames,
    frameRange: [0, composition.durationInFrames - 1],
    numberOfGifLoops: null,
    sampleRate: sourceSampleRate,
    onProgress: ({ totalProgress, frames }) => {
      console.log(`Combine: ${Math.floor(totalProgress * 100)}% (${frames} frames)`);
    },
  });

  const finalDuration = probeDuration(outputLocation);
  const expectedTotalDuration = composition.durationInFrames / composition.fps;
  if (Math.abs(finalDuration - expectedTotalDuration) > 0.75) {
    throw new Error(`Final duration mismatch: expected ${expectedTotalDuration}s, got ${finalDuration}s.`);
  }

  console.log(`Render complete: ${outputLocation}`);
  console.log(`Verified duration: ${finalDuration.toFixed(2)}s`);
};

main().catch((error) => {
  console.error("Master render failed. Verified checkpoints are preserved for retry.");
  console.error(error);
  process.exitCode = 1;
});

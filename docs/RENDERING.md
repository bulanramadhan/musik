# Rendering Pipeline

## Master target

- Composition: `MusicVideoMaster`
- Canvas: 2160 × 3840 (9:16)
- Frame rate: 30 fps
- Duration: 176 seconds / 5280 frames
- Output: MP4 / H.264 with AAC audio

## Prerequisites

Install Node.js 20.18+, project dependencies, and FFmpeg/FFprobe. The source MP3 is tracked at `public/assets/audio/AUD-20260728-WA0005.mp3`.

## Prepare deterministic audio data

The checked-in 30-point envelope is a bootstrap downsample and is not suitable for smooth high-quality audio-reactive motion. Regenerate it from the source:

```bash
python -m pip install librosa numpy
npm run analyze:audio
```

The analyzer defaults to 0.1-second sampling, detects beats, and writes `src/data/audio-envelope.json`. Keep this generated JSON in version control so all machines render identical motion.

## Validate and render

```bash
npm install
npm run typecheck
npm run test:utils
npm run render:master
```

The renderer bundles the project, selects `MusicVideoMaster`, checks 2160×3840 at 30 fps, and renders 30-second chunks by default. Each video and AAC chunk is verified with FFprobe before it is accepted as a checkpoint. Remotion's `combineChunks()` stitches the audio/video chunks and the final duration is verified.

## CPU and GPU modes

CPU compatibility mode:

```bash
RENDER_MODE=cpu RENDER_CONCURRENCY=2 npm run render:master
```

GPU acceleration request:

```bash
RENDER_MODE=gpu RENDER_VIDEO_BITRATE=18M npm run render:master
```

GPU compositing and hardware encoding are separate capabilities. The renderer requests hardware acceleration where supported; it may fall back depending on the host's Chromium and encoder support. Verify actual host capabilities before relying on GPU.

## Recovery and tuning

- `RENDER_CHUNK_FRAMES=900`: default 30-second chunks; lower this if memory is constrained.
- `RENDER_CONCURRENCY=2`: conservative default for 4K.
- `RENDER_CHUNK_DIR=out/render-checkpoints`: verified reusable chunks.
- `RENDER_WORK_DIR=out/render-work`: temporary chunk files.
- `RENDER_OUTPUT=out/lari-dari-kenangan-master.mp4`: final output.
- `RENDER_CRF=18`: CPU H.264 quality.
- `RENDER_VIDEO_BITRATE=18M`: GPU target bitrate.

If rendering fails, valid checkpoints remain available. The renderer discards invalid/incomplete chunks and retries them on the next run. Do not delete the checkpoint directory until the final MP4 passes playback and sync inspection.

## Delivery profiles

Render both deliverables in sequence:

```bash
npm run render:deliveries
```

This renders the native 2160×3840 master first, then creates a 1080×1920 derivative with FFmpeg Lanczos scaling while copying the already-encoded AAC audio. The standalone command is `npm run render:1080p`. Do not upscale a 1080p render to claim 4K.

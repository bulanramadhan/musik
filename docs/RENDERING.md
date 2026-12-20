# Rendering Pipeline

## Target

- Composition: `MusicVideoMaster`
- Canvas: 2160 × 3840
- Frame rate: 30 fps
- Duration: 176 seconds / 5280 frames
- Final container: MP4 / H.264 with AAC audio

## Checkpointed rendering

`scripts/render_master.mjs` uses the Remotion programmatic renderer:

1. Bundle the Remotion entry point and select `MusicVideoMaster`.
2. Split the full composition into ordered frame ranges (default: 900 frames / 30 seconds).
3. Render each video chunk as H.264 transport stream and its audio as a separate AAC chunk.
4. Enable seamless AAC chunk handling and enforce an audio track for every chunk.
5. Verify each chunk with FFprobe, then copy it to the persistent checkpoint directory. Preserve the source recording's sample rate for AAC encoding.
6. Use Remotion's `combineChunks()` API to create the final H.264 MP4.
7. Verify the final duration before reporting success.

Video and audio chunks are stored separately because they must be combined with Remotion's audio-aware stitching process. Do not concatenate the chunk files with a generic MP4 concat command.

## Recovery behavior

The Colab notebook stores verified chunks in `MyDrive/Musik/exports/render_chunks`. If a Colab session stops:
- Run the notebook again.
- Valid chunks are checked and skipped.
- Missing or invalid chunks are rendered again.
- If final stitching fails, all verified chunks remain available for another stitching attempt.

A failed chunk is never marked complete until both its video and audio files pass duration checks.

## CPU mode

Default and most compatible:
- Software video encoding.
- H.264 CRF 18.
- Chrome headless shell.
- Concurrency 2 to control RAM use.

## GPU mode

Select `RENDER_MODE = 'gpu'` in the Colab notebook:
- Chromium uses Chrome for Testing with the `angle-egl` OpenGL backend.
- Hardware video encoding is requested with `if-possible`.
- Target video bitrate: 18 Mbps.
- If hardware encoding is unavailable, Remotion can fall back to software encoding.

GPU compositing and hardware video encoding are separate capabilities. The actual runtime GPU and encoder must be verified; the notebook does not assume that a GPU is available.

## Short-form highlights

The same renderer accepts `RENDER_COMPOSITION_ID=MusicVideoHighlightTemplate` and JSON `RENDER_INPUT_PROPS` containing `sourceStartSeconds` and `durationInSeconds: 30`. The Colab notebook reads optional entries from `src/data/highlights.json` and exports each 30-second cut to the Drive `highlights` folder. The actual start times are intentionally left empty until the song's hook/chorus ranges are selected.

## Operational notes

- Keep concurrency conservative on 4K frames; increase only after measuring RAM and GPU memory.
- The 30-second chunk size can be lowered with `RENDER_CHUNK_FRAMES` if a Colab session runs out of memory.
- Do not delete the Drive checkpoint directory until the final MP4 has passed metadata and playback checks.
- The notebook copies the final MP4 to `MyDrive/Musik/exports` only after rendering and duration validation succeed. Optional 30-second highlight cuts are defined in `src/data/highlights.json` and exported under `MyDrive/Musik/exports/highlights`.

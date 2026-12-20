# Musik — Remotion Music Video Engine

A modular music-video creation engine built with Remotion, React, and TypeScript. The first production target is **Lari dari Kenangan**.

## Creative specification

- Portrait 9:16, 2160 × 3840 (4K UHD), 30 fps.
- Editorial Geometric art direction: structured grids, asymmetric composition, layered geometry, oversized kinetic type.
- Adaptive palette and mixed motion language driven by musical context.
- Lyric display can switch between word, phrase, and line, with optional verified word-level timing.
- Audio-reactive geometry uses a precomputed envelope and detected beat grid so rendering stays deterministic.
- Full-length master composition and a reusable short-form highlight template.
- Development and preview outside Colab; final rendering in Google Colab with assets and exports on Google Drive.

## Getting started

Requirements: Node.js 20.18.0 or newer and npm.

```bash
npm install
npm run dev
npm run typecheck
npm run test:utils
```

Render a visual design study:

```bash
npm run render:preview
```

The design studies are not the finished song video.

## Registered compositions

| Composition | Purpose |
| --- | --- |
| `EditorialGeometricPreview` | Editorial layout and geometric motion study |
| `KineticTypographyPreview` | Word reveal and masked headline study |
| `MusicVideoMaster` | Full-length audio-synced composition (176 seconds) |
| `MusicVideoHighlightTemplate` | Reusable short-form cut template (30 seconds) |

## Engine modules

| Module | Responsibility |
| --- | --- |
| `src/components/geometric` | Reusable editorial shapes and grid |
| `src/components/typography` | Kinetic type, timed words, and lyric cue overlay |
| `src/components/audio` | Audio- and beat-reactive geometry |
| `src/types/audio.ts` | Audio envelope and beat-grid data contract |
| `src/utils/audio.ts` | Audio-band interpolation, beat pulse, and envelope validation |
| `src/types/lyrics.ts` | Lyric cue and section data contracts |
| `src/utils/lyrics.ts` | Active cue lookup and word-level timing validation |
| `src/engine/timeline.ts` | Scene timeline lookup and validation |
| `src/utils/colors.ts` | Smooth audio-energy-driven palette transitions |
| `scripts/analyze_audio.py` | RMS, frequency-band, beat and BPM analysis |
| `scripts/render_master.mjs` | Checkpointed chunk render and audio-safe stitching |
| `scripts/test_utils.cjs` | Deterministic utility assertions |

## Source assets and data

For local preview, place the master audio at:

`public/assets/audio/lari-dari-kenangan.mp3`

Generated audio analysis is written to `src/data/audio-envelope.json`. The approved, manually verified lyric cues belong in `src/data/lyric-cues.json`. Cue timestamps are seconds from the start of the source recording. Short-form cut ranges are listed in `src/data/highlights.json` as `id` and `startSeconds` values.

Keep licensed fonts and visual assets under `public/assets/fonts` and `public/assets/images`. Do not commit generated render output or temporary analysis files.

## Final rendering in Google Colab

Open the [Final Render notebook in Google Colab](https://colab.research.google.com/github/bulanramadhan/musik/blob/setup/remotion-foundation/notebooks/Final_Render_Colab.ipynb). See `docs/RENDERING.md` for CPU/GPU settings and checkpoint recovery. The notebook:
1. Clones this private repository branch.
2. Copies the source audio from Google Drive.
3. Installs Node.js and project dependencies.
4. Generates the audio envelope and checks TypeScript and lyric cue data.
5. Stops safely if verified lyric cues are still missing.
6. Renders 30-second master chunks, preserves verified checkpoints in Drive, combines audio/video with Remotion, verifies output duration, and copies the MP4 to Drive.
7. Optionally renders each 30-second highlight listed in `src/data/highlights.json`.

Add a Colab secret named `GITHUB_TOKEN` with read access to this private repository. Put the original audio file `AUD-20260728-WA0005.mp3` in `MyDrive/Musik/`. The final output is copied to `MyDrive/Musik/exports`.

## Production status

- [x] Remotion foundation and registered visual studies.
- [x] Reusable editorial geometry.
- [x] Kinetic typography with cue-relative entrance timing.
- [x] Word-level lyric animation for verified word timestamps.
- [x] Full-length master composition with audio track and audio-reactive design layer.
- [x] Short-form highlight template.
- [x] Audio envelope and beat-grid data contracts.
- [x] Lyric cue and scene timeline validation.
- [x] Audio analysis script and Colab final-render workflow.
- [x] Utility tests for timing, palette, and interpolation logic.
- [ ] Actual dependency-backed TypeScript check and Remotion render.
- [ ] Place the original source audio in the expected Google Drive folder.
- [ ] Add approved lyric master and verify word/phrase timestamps.
- [ ] Generate the real audio envelope from the master audio.
- [ ] Choose final highlight ranges from the song structure.
- [ ] Run and inspect the full 4K MP4 and short-form outputs.

**Release gate:** the ASR transcript is only a rough reference. It is not treated as final lyric text or word-level synchronization. The master render must not be signed off until the original audio, approved lyric master, verified cue timestamps, and final playback check are complete.

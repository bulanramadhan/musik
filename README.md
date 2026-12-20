# Musik — Remotion Music Video Engine

A modular Remotion, React, and TypeScript project for the music video **Lari dari Kenangan**.

## Production target

- Portrait 9:16, 2160 × 3840 (4K) at 30 fps.
- Editorial Geometric art direction with kinetic Indonesian lyrics.
- Adaptive color, audio-reactive geometry, beat pulses, and cinematic motion.
- MP4 / H.264 with AAC audio.
- The same composition supports a 1080p downscaled delivery and a native 4K master.

## Requirements

- Node.js 20.18 or newer
- npm
- FFmpeg / FFprobe available on PATH
- Python 3.10+ with `librosa` and `numpy` only when regenerating audio analysis

## Setup and validation

```bash
npm install
npm run typecheck
npm run test:utils
npm run dev
```

The source audio is already tracked at `public/assets/audio/AUD-20260728-WA0005.mp3`.

## Audio analysis

The checked-in envelope is a compact bootstrap dataset. The master render command automatically regenerates the full-resolution envelope from the tracked MP3 before rendering. Install the Python analysis dependencies once:

```bash
python -m pip install -r requirements-audio.txt
```

The analyzer defaults to 100 ms samples and writes `src/data/audio-envelope.json`. The render command uses that generated file for deterministic audio-reactive motion.

## Render

Render the full master using the Remotion programmatic renderer:

```bash
npm run render:master
```

Useful environment variables:

- `RENDER_MODE=cpu|gpu` — CPU is the compatibility default; GPU requests available hardware acceleration.
- `RENDER_CHUNK_FRAMES=900` — 30-second chunks at 30 fps.
- `RENDER_CONCURRENCY=2` — conservative memory use.
- `RENDER_OUTPUT=out/lari-dari-kenangan-master.mp4`
- `RENDER_CHUNK_DIR=out/render-checkpoints`
- `RENDER_WORK_DIR=out/render-work`
- `RENDER_CRF=18` — CPU H.264 quality.
- `RENDER_VIDEO_BITRATE=18M` — GPU target bitrate.

The renderer validates composition dimensions, frame rate, lyric cues, audio envelope, chunk durations, and final output duration. Verified chunks are preserved for recovery.

## Project structure

- `src/components/audio` — audio-reactive visual components
- `src/components/geometric` — reusable editorial shapes
- `src/components/typography` — kinetic typography and lyric overlays
- `src/compositions` — full-length master and design studies
- `src/data` — deterministic audio envelope, lyric cues, and project data
- `src/engine` and `src/utils` — timing, audio, color, and lyric logic
- `scripts/analyze_audio.py` — source-audio analysis
- `scripts/render_master.mjs` — checkpointed Remotion renderer

## Release checks

A successful typecheck and utility test do not equal a rendered video. The final MP4 must still be rendered and inspected for visual quality, duration, audio sync, and playback integrity. Lyric cue timestamps are currently phrase/line-level estimates and must be listened through before final publication; no word-level timing is fabricated.

## Google Colab CLI from Termux

The Termux launcher and Colab worker are in `tools/colab-render/`:

- `tools/colab-render/render_musik.sh` — interactive Termux launcher.
- `tools/colab-render/render_musik.py` — worker executed in the Colab runtime.

Clone the production branch on Termux and run the launcher:

```bash
git clone --branch setup/remotion-foundation https://github.com/bulanramadhan/musik.git
cd musik
bash tools/colab-render/render_musik.sh
```

The launcher asks for a GitHub token only when the repository is private, starts or reuses a Colab CLI session, mounts Google Drive, and submits the worker. The worker checks out the selected branch in Colab, installs dependencies, validates the project, regenerates audio analysis, renders the 4K master and 1080p derivative, verifies duration/file size, and copies both MP4 files to the selected Drive folder. Render checkpoints are stored in that Drive folder.

The Colab CLI commands used by the launcher must match the installed `colab` CLI version. The complete remote execution has not yet been exercised end-to-end; confirm the CLI's `new`, `status`, `drivemount`, and `exec` syntax against the installed version if a command is rejected.

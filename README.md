# Musik — Remotion Music Video Engine

Production foundation for an **Editorial Geometric** music-video engine built with Remotion, React, and TypeScript.

## Creative direction

- Vertical 9:16 video, target resolution 2160 × 3840 (4K UHD).
- 30 frames per second.
- Editorial geometric visual language: grids, asymmetric layouts, bold typography, layered shapes, and controlled visual density.
- Adaptive color palettes and mixed motion styles.
- Adaptive lyric animation, audio-reactive visuals, and reusable scene compositions.
- Full-length music video and short-form highlight outputs.

## Requirements

- Node.js 20.18.0 or newer.
- npm.

## Getting started

Install dependencies:

```bash
npm install
```

Start Remotion Studio:

```bash
npm run dev
```

Run the TypeScript check:

```bash
npm run typecheck
```

Render the current visual foundation:

```bash
npm run render:preview
```

Render a still frame:

```bash
npm run render:still
```

The current composition is a visual foundation preview, not the finished music video.

## Repository structure

```text
public/
  assets/
    audio/
    fonts/
    images/
src/
  compositions/
  config/
  scenes/
  components/
  engine/
  index.ts
  Root.tsx
docs/
```

Folders for upcoming modules will be introduced as their implementation begins.

## Rendering strategy

Development and preview happen outside Google Colab. Google Colab is reserved for final rendering, with Google Drive used for source assets and rendered deliverables.

## Current status

**Stage 1 — Remotion foundation:** scaffold and first editorial-geometric preview composition.

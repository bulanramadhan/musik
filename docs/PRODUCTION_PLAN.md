# Production Plan

## Approved creative specification

- Project: Lari dari Kenangan
- Visual direction: Editorial Geometric
- Canvas: 2160 × 3840, portrait 9:16
- Frame rate: 30 fps
- Delivery: MP4
- Primary output: full music video
- Secondary outputs: short-form highlight edits
- Motion language: smooth cinematic, aggressive, and experimental, selected by musical context
- Typography: adaptive lyric animation (word, phrase, or full line)
- Color: controlled adaptive palette
- Visuals: primarily 2D editorial graphics with selective 3D accents
- Final rendering: Google Colab
- Source control: GitHub

## Implementation stages

1. Remotion and TypeScript foundation.
2. Shared design tokens and geometric visual components.
3. Typography and lyric animation system.
4. Audio analysis and lyric timing pipeline.
5. Scene and transition system.
6. Full music-video composition.
7. Highlight compositions.
8. Rendering workflow, progress reporting, and recovery.
9. Performance testing and 4K delivery validation.

## Audio timing note

The existing ASR subtitle export is only a rough timing reference. It must not be treated as final word-level synchronization. Timing will be refined against the original audio during the audio/lyric integration stage.

## Stage 1 acceptance checks

- Repository contains a reproducible Remotion project scaffold.
- Remotion Studio can discover the registered composition.
- TypeScript check passes.
- A preview render can be produced locally before the Colab final-render workflow is introduced.

# Production Plan

## Approved creative specification

- Project: Lari dari Kenangan
- Visual direction: Editorial Geometric
- Canvas: 2160 × 3840, portrait 9:16
- Frame rate: 30 fps
- Delivery: MP4 / H.264
- Primary output: full music video
- Secondary outputs: short-form highlight edits
- Motion language: smooth cinematic, aggressive, and experimental, selected by musical context
- Typography: adaptive lyric animation (word, phrase, or full line), including optional word-level timestamps
- Color: smoothly interpolated adaptive palette driven by audio energy
- Visuals: primarily 2D editorial graphics with selective 3D accents
- Audio response: amplitude, bass, mid, treble, and beat pulses
- Final rendering: Google Colab
- Source control: GitHub

## Implementation status

1. **Foundation — implemented:** Remotion, React, TypeScript, visual-study compositions, and project documentation.
2. **Geometric design system — implemented:** reusable grids, circles, panels, and diagonal accents.
3. **Typography — implemented:** word/line kinetic text, masked impact headline, and timed word entrances.
4. **Audio analysis — implemented, awaiting source audio run:** librosa script generates RMS, frequency bands, beat timestamps, and estimated BPM.
5. **Lyric timing — framework implemented, awaiting approved cue data:** cue contracts, validation, active cue lookup, and word-level animation are available.
6. **Master composition — registered:** 176-second audio-synced composition and 30-second highlight template.
7. **Colab workflow — implemented, awaiting source data:** Drive input, dependency setup, audio analysis, render mode selection, output checks, and Drive export.
8. **Final acceptance — pending:** actual dependency-backed typecheck, full 4K render, visual inspection, audio-sync inspection, and final highlight selection.

## Audio timing note

The existing ASR subtitle export is only a rough timing reference. It must not be treated as final word-level synchronization. The master audio and approved lyric text remain the source of truth.

## Current release blockers

- GitHub Actions has reported job failures without exposing job steps or logs; the actual dependency-backed TypeScript check remains unverified.
- The original audio must be placed in the Google Drive location expected by the Colab notebook.
- `src/data/lyric-cues.json` must be populated with the approved lyrics and verified cue timestamps. The notebook intentionally blocks the final render while this file is empty.
- The audio envelope must be generated from the actual recording.

## Acceptance checks

- Remotion Studio discovers all registered compositions.
- Actual TypeScript validation passes with installed dependencies.
- Audio duration and envelope are validated.
- Lyric cues are verified against the source recording.
- A preview render is inspected before the full 4K render.
- Final MP4 metadata, audio synchronization, visual quality, and short-form cuts are checked.

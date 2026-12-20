# Production Plan

## Approved creative specification

- Project: Lari dari Kenangan
- Visual direction: Editorial Geometric
- Canvas: 2160 × 3840, portrait 9:16
- Frame rate: 30 fps
- Delivery: MP4 / H.264 + AAC
- Primary output: full music video
- Secondary output: optional short-form highlight edits
- Motion: cinematic, aggressive, and experimental according to musical context
- Typography: adaptive word, phrase, or line lyric animation
- Audio response: amplitude, bass, mid, treble, and beat pulses
- Rendering: Remotion programmatic renderer; no Colab dependency

## Implementation status

1. Remotion foundation and visual studies — implemented.
2. Editorial geometric component system — implemented.
3. Kinetic typography and lyric overlay — implemented.
4. Audio-analysis pipeline — implemented; full-resolution envelope regeneration remains a pre-render preparation step.
5. Lyric cue data — populated with 34 phrase/line cues; timing needs listening verification.
6. Full-length master composition — registered at 176 seconds, 30 fps, 4K portrait.
7. Checkpointed rendering script — implemented; host-side execution and output verification remain.
8. Final acceptance — pending actual render and playback inspection.

## Release gates

- Dependency-backed typecheck passes.
- Utility tests pass against installed dependencies.
- Full-resolution audio envelope generated from the checked-in source MP3.
- Lyric cue timings checked against the source recording.
- Master 4K MP4 rendered and inspected.
- 1080p derivative rendered and inspected.
- Audio sync, full duration, and playback integrity verified.

No MP4 render is claimed until those checks have actually completed.

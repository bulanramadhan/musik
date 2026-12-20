# Kinetic Typography

The typography module provides deterministic text animation primitives for Remotion scenes.

## KineticText

Use `KineticText` for staggered word or line entrances. It supports:
- `mode="word"` for sequential word entrances.
- `mode="line"` for a phrase or complete line entrance.
- Cue-relative `startFrame`, adjustable size, weight, color, stagger, and vertical travel.

Animation is derived from `useCurrentFrame()` and Remotion's `spring()`; it does not rely on CSS keyframes or wall-clock time.

## TimedLyricWords

Use `TimedLyricWords` when a phrase has verified per-word start times. Each word begins from its own timestamp rather than an estimated stagger.

## MaskedHeadline

Use `MaskedHeadline` for bold editorial title reveals using a frame-driven clipping mask. It is suitable for selected impact words and short chorus hooks.

## LyricCueOverlay

The overlay selects the visual treatment from the cue data:
- Normal cues use kinetic word or line entrances.
- Cues with word timestamps reveal each word at its verified time.
- Impact cues use a masked headline treatment.

## Usage guidance

- Use line mode for narrative lyric phrases.
- Use word mode for rhythmic or emphatic lyric delivery.
- Reserve masked headlines for selected impact words.
- Keep lyric source text and timing data separate from presentation components. These components never infer or invent audio timing.

# Kinetic Typography

The typography module provides deterministic text animation primitives for Remotion scenes.

## KineticText

Use `KineticText` for staggered word or line entrances. It supports:
- `mode="word"` for sequential word entrances.
- `mode="line"` for a single phrase entrance.
- Adjustable size, weight, color, stagger, duration, and vertical travel.

Animation is derived from `useCurrentFrame()` and Remotion's `spring()`; it does not rely on CSS keyframes or wall-clock time.

## MaskedHeadline

Use `MaskedHeadline` for bold editorial title reveals using a frame-driven clipping mask. It is suitable for emphasis words and short chorus hooks.

## Usage guidance

- Use line mode for narrative lyric phrases.
- Use word mode for rhythmic or emphatic lyric delivery.
- Reserve masked headlines for selected impact words such as “LARI”, “HANCUR”, and “BEBAS”.
- Keep the lyric source and timing data separate from presentation components. These primitives do not infer audio timing.

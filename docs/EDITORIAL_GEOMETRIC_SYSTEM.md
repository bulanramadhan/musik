# Editorial Geometric Design System

This module contains reusable, presentation-only primitives for scene composition.

## Components

- `EditorialGrid`: subtle alignment grid. Props: `color`, `opacity`, `cellSize`.
- `GeometricCircle`: filled circle or outlined ring. Props: `size`, `color`, optional `borderWidth`, `borderColor`, and position/transform `style`.
- `GeometricPanel`: rectangular color panel. Props: `width`, `height`, `color`, and position/transform `style`.
- `DiagonalStripe`: rotated rectangular accent. Props: `color`, `width`, `height`, optional `angle`, and `style`.

All primitives are decorative and marked `aria-hidden`. They do not own timing or audio state. Scene components calculate motion from Remotion's frame APIs and pass frame-derived values through props/styles.

## Audio response

`AudioReactiveShapes` reads the precomputed envelope at the current composition time. Bass, mid, treble, amplitude, and detected beat pulses drive ring scale, bar length, stroke weight, and opacity. A source-time offset keeps the same analysis aligned when rendering a highlight cut.

`getAdaptivePalette` smoothly interpolates the background, foreground, and accent colors from the current normalized energy. The palette changes are deterministic and never randomized.

## Design rules

1. Keep text readable above decorative layers.
2. Use a small set of palette tokens from `src/config/video.ts` and the adaptive palette helper.
3. Prefer a few purposeful shapes over random decoration.
4. Keep component geometry reusable; put scene-specific placement in the scene.
5. Avoid browser-time animation. Motion must be deterministic from the Remotion frame.

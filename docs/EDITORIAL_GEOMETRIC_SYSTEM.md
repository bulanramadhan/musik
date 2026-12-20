# Editorial Geometric Design System

This module contains reusable, presentation-only primitives for scene composition.

## Components

- `EditorialGrid`: subtle alignment grid. Props: `color`, `opacity`, `cellSize`.
- `GeometricCircle`: filled circle or outlined ring. Props: `size`, `color`, optional `borderWidth`, `borderColor`, and position/transform `style`.
- `GeometricPanel`: rectangular color panel. Props: `width`, `height`, `color`, and position/transform `style`.
- `DiagonalStripe`: rotated rectangular accent. Props: `color`, `width`, `height`, optional `angle`, and `style`.

All primitives are decorative and marked `aria-hidden`. They do not own timing or audio state. Scene components should calculate motion from Remotion's frame APIs and pass frame-derived values through props/styles.

## Design rules

1. Keep text readable above decorative layers.
2. Use a small set of palette tokens from `src/config/video.ts`.
3. Prefer a few purposeful shapes over random decoration.
4. Keep component geometry reusable; put scene-specific placement in the scene.
5. Avoid browser-time animation. Motion must be deterministic from the Remotion frame.

The preview composition demonstrates these primitives together on a 9:16 canvas.

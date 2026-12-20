export type TimelineScene = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  transitionInFrames?: number;
};

export const getSceneAtFrame = (
  scenes: TimelineScene[],
  frame: number,
): TimelineScene | null =>
  scenes.find(
    (scene) =>
      frame >= scene.startFrame &&
      frame < scene.startFrame + scene.durationInFrames,
  ) ?? null;

export const validateTimeline = (
  scenes: TimelineScene[],
  totalDurationInFrames: number,
): string[] => {
  const errors: string[] = [];
  const ids = new Set<string>();
  const ordered = [...scenes].sort((a, b) => a.startFrame - b.startFrame);

  for (const scene of ordered) {
    if (!scene.id.trim()) errors.push("Scene has an empty id.");
    if (ids.has(scene.id)) errors.push(`Duplicate scene id: ${scene.id}`);
    ids.add(scene.id);

    if (!Number.isInteger(scene.startFrame) || scene.startFrame < 0) {
      errors.push(`Scene ${scene.id} has an invalid start frame.`);
    }
    if (!Number.isInteger(scene.durationInFrames) || scene.durationInFrames <= 0) {
      errors.push(`Scene ${scene.id} has an invalid duration.`);
    }
    if (scene.startFrame + scene.durationInFrames > totalDurationInFrames) {
      errors.push(`Scene ${scene.id} extends beyond the composition duration.`);
    }
  }

  for (let index = 1; index < ordered.length; index++) {
    const previous = ordered[index - 1];
    const current = ordered[index];
    if (current.startFrame < previous.startFrame + previous.durationInFrames) {
      errors.push(`Scenes ${previous.id} and ${current.id} overlap.`);
    }
  }

  return errors;
};

import type { LyricCue } from "../types/lyrics";

export type ActiveLyricCue = LyricCue & {
  progress: number;
};

export const getActiveLyricCue = (
  cues: LyricCue[],
  timeInSeconds: number,
): ActiveLyricCue | null => {
  const cue = cues.find(
    (item) => timeInSeconds >= item.start && timeInSeconds < item.end,
  );

  if (!cue) return null;

  const duration = Math.max(0.001, cue.end - cue.start);
  return {
    ...cue,
    progress: Math.min(1, Math.max(0, (timeInSeconds - cue.start) / duration)),
  };
};

export const validateLyricCues = (cues: LyricCue[]): string[] => {
  const errors: string[] = [];
  const ids = new Set<string>();
  const ordered = [...cues].sort((a, b) => a.start - b.start);

  for (const cue of ordered) {
    if (!cue.id.trim()) errors.push("Lyric cue has an empty id.");
    if (ids.has(cue.id)) errors.push(`Duplicate lyric cue id: ${cue.id}`);
    ids.add(cue.id);

    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end)) {
      errors.push(`Cue ${cue.id} has a non-finite timestamp.`);
    } else if (cue.start < 0 || cue.end <= cue.start) {
      errors.push(`Cue ${cue.id} has an invalid time range.`);
    }

    if (!cue.text.trim()) errors.push(`Cue ${cue.id} has empty text.`);
    if (!["word", "phrase", "line"].includes(cue.mode)) {
      errors.push(`Cue ${cue.id} has an invalid display mode.`);
    }
    if (cue.emphasis && !["normal", "accent", "impact"].includes(cue.emphasis)) {
      errors.push(`Cue ${cue.id} has an invalid emphasis value.`);
    }

    if (cue.words?.length) {
      const words = [...cue.words].sort((a, b) => a.start - b.start);
      for (const word of words) {
        if (!word.text.trim()) errors.push(`Cue ${cue.id} contains an empty word.`);
        if (!Number.isFinite(word.start) || !Number.isFinite(word.end)) {
          errors.push(`Cue ${cue.id} contains a non-finite word timestamp.`);
        } else if (word.start < cue.start || word.end > cue.end || word.end <= word.start) {
          errors.push(`Cue ${cue.id} contains a word outside its time range.`);
        }
      }
      for (let index = 1; index < words.length; index++) {
        if (words[index].start < words[index - 1].end) {
          errors.push(`Cue ${cue.id} contains overlapping word timings.`);
        }
      }
    }
  }

  for (let index = 1; index < ordered.length; index++) {
    if (ordered[index].start < ordered[index - 1].end) {
      errors.push(`Lyric cues ${ordered[index - 1].id} and ${ordered[index].id} overlap.`);
    }
  }

  return errors;
};

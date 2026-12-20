export type LyricDisplayMode = "word" | "phrase" | "line";
export type LyricEmphasis = "normal" | "accent" | "impact";

export type LyricCue = {
  id: string;
  start: number;
  end: number;
  text: string;
  mode: LyricDisplayMode;
  emphasis?: LyricEmphasis;
  /** Optional word-level timing, in seconds from the start of the audio. */
  words?: Array<{ text: string; start: number; end: number }>;
};

export type LyricSection = {
  id: string;
  label: string;
  start: number;
  end: number;
  energy: number;
  cues: LyricCue[];
};

export type LyricProject = {
  title: string;
  audioSrc: string;
  durationInSeconds: number;
  sections: LyricSection[];
};

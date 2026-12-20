import audioEnvelope from "./audio-envelope.json";
import lyricCues from "./lyric-cues.json";
import type { AudioEnvelope } from "../types/audio";
import type { LyricCue } from "../types/lyrics";

export const AUDIO_ENVELOPE: AudioEnvelope = audioEnvelope;
export const LYRIC_CUES: LyricCue[] = lyricCues as LyricCue[];

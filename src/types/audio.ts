export type AudioEnvelopePoint = {
  time: number;
  amplitude: number;
  bass?: number;
  mid?: number;
  treble?: number;
};

export type AudioEnvelope = {
  sampleRate: number;
  sourceSampleRate?: number;
  durationInSeconds: number;
  points: AudioEnvelopePoint[];
  estimatedBpm?: number;
  beats?: number[];
  analysis?: {
    method: string;
    envelopeStepSeconds: number;
    note: string;
  };
};

export type AudioBands = {
  amplitude: number;
  bass: number;
  mid: number;
  treble: number;
};

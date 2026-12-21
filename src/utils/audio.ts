import type { AudioBands, AudioEnvelope } from "../types/audio";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const validateAudioEnvelope = (envelope: AudioEnvelope): string[] => {
  const errors: string[] = [];

  if (!Number.isFinite(envelope.sampleRate) || envelope.sampleRate <= 0) {
    errors.push("Audio envelope has an invalid sample rate.");
  }
  if (envelope.sourceSampleRate !== undefined && (!Number.isInteger(envelope.sourceSampleRate) || envelope.sourceSampleRate <= 0)) {
    errors.push("Audio envelope has an invalid source sample rate.");
  }
  if (!Number.isFinite(envelope.durationInSeconds) || envelope.durationInSeconds <= 0) {
    errors.push("Audio envelope has an invalid duration.");
  }
  if (envelope.points.length === 0) {
    errors.push("Audio envelope contains no samples.");
    return errors;
  }

  if (envelope.beats) {
    for (let index = 0; index < envelope.beats.length; index++) {
      const beat = envelope.beats[index];
      if (!Number.isFinite(beat) || beat < 0 || beat > envelope.durationInSeconds + 0.1) {
        errors.push(`Beat ${index} has an invalid timestamp.`);
      }
      if (index > 0 && beat <= envelope.beats[index - 1]) {
        errors.push("Beat timestamps must be strictly increasing.");
        break;
      }
    }
  }

  for (let index = 0; index < envelope.points.length; index++) {
    const point = envelope.points[index];
    const values = [point.amplitude, point.bass ?? point.amplitude, point.mid ?? point.amplitude, point.treble ?? point.amplitude];

    if (!Number.isFinite(point.time) || point.time < 0 || point.time > envelope.durationInSeconds + 0.1) {
      errors.push(`Audio envelope sample ${index} has an invalid timestamp.`);
    }
    if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 1)) {
      errors.push(`Audio envelope sample ${index} has an invalid normalized value.`);
    }
    if (index > 0 && point.time <= envelope.points[index - 1].time) {
      errors.push("Audio envelope timestamps must be strictly increasing.");
      break;
    }
  }

  return errors;
};

export const getAudioBandsAtTime = (
  envelope: AudioEnvelope,
  timeInSeconds: number,
): AudioBands => {
  const { points } = envelope;

  if (points.length === 0) {
    return { amplitude: 0, bass: 0, mid: 0, treble: 0 };
  }

  if (timeInSeconds <= points[0].time) {
    const point = points[0];
    return {
      amplitude: clamp01(point.amplitude),
      bass: clamp01(point.bass ?? point.amplitude),
      mid: clamp01(point.mid ?? point.amplitude),
      treble: clamp01(point.treble ?? point.amplitude),
    };
  }

  const last = points[points.length - 1];
  if (timeInSeconds >= last.time) {
    return {
      amplitude: clamp01(last.amplitude),
      bass: clamp01(last.bass ?? last.amplitude),
      mid: clamp01(last.mid ?? last.amplitude),
      treble: clamp01(last.treble ?? last.amplitude),
    };
  }

  let low = 0;
  let high = points.length - 1;

  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (points[middle].time <= timeInSeconds) low = middle;
    else high = middle;
  }

  const left = points[low];
  const right = points[high];
  const span = Math.max(0.000001, right.time - left.time);
  const progress = clamp01((timeInSeconds - left.time) / span);
  const mix = (a: number, b: number) => clamp01(a + (b - a) * progress);

  return {
    amplitude: mix(left.amplitude, right.amplitude),
    bass: mix(left.bass ?? left.amplitude, right.bass ?? right.amplitude),
    mid: mix(left.mid ?? left.amplitude, right.mid ?? right.amplitude),
    treble: mix(left.treble ?? left.amplitude, right.treble ?? right.amplitude),
  };
};

export const getBeatPulseAtTime = (
  beats: number[],
  timeInSeconds: number,
  decaySeconds = 0.16,
): number => {
  if (beats.length === 0 || decaySeconds <= 0) return 0;

  let low = 0;
  let high = beats.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (beats[middle] < timeInSeconds) low = middle + 1;
    else high = middle;
  }

  const nextBeat = beats[low];
  const previousBeat = low > 0 ? beats[low - 1] : null;
  const candidates = [nextBeat, previousBeat].filter(
    (value): value is number => value !== null && Number.isFinite(value),
  );
  const nearestDistance = candidates.reduce(
    (distance, beat) => Math.min(distance, Math.abs(timeInSeconds - beat)),
    Number.POSITIVE_INFINITY,
  );

  return clamp01(1 - nearestDistance / decaySeconds);
};

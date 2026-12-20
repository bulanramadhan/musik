const assert = require("node:assert/strict");
const audio = require("../.test-build/utils/audio.js");
const lyrics = require("../.test-build/utils/lyrics.js");
const colors = require("../.test-build/utils/colors.js");
const timeline = require("../.test-build/engine/timeline.js");

const envelope = {
  sampleRate: 22050,
  durationInSeconds: 2,
  beats: [0, 1],
  points: [
    { time: 0, amplitude: 0, bass: 0, mid: 0, treble: 0 },
    { time: 1, amplitude: 1, bass: 1, mid: 0.5, treble: 0.25 },
    { time: 2, amplitude: 0, bass: 0, mid: 0, treble: 0 },
  ],
};

assert.equal(audio.validateAudioEnvelope(envelope).length, 0);
assert.ok(Math.abs(audio.getAudioBandsAtTime(envelope, 0.5).amplitude - 0.5) < 1e-9);
assert.equal(audio.getBeatPulseAtTime([0, 1], 1), 1);
assert.ok(Math.abs(audio.getBeatPulseAtTime([0, 1], 1.08) - 0.5) < 1e-9);
assert.equal(audio.getBeatPulseAtTime([], 1), 0);
assert.notEqual(
  colors.getAdaptivePalette(0).background,
  colors.getAdaptivePalette(1).background,
);

const cues = [
  { id: "a", start: 0, end: 1, text: "Hello", mode: "phrase" },
  { id: "b", start: 1.2, end: 2, text: "World", mode: "word" },
];
assert.equal(lyrics.validateLyricCues(cues).length, 0);
assert.equal(lyrics.getActiveLyricCue(cues, 1.5).id, "b");
assert.equal(lyrics.validateLyricCues([{ id: "words", start: 0, end: 2, text: "Hello world", mode: "phrase", words: [{ text: "Hello", start: 0, end: 0.8 }, { text: "world", start: 0.9, end: 2 }] }]).length, 0);
assert.ok(lyrics.validateLyricCues([{ id: "bad-words", start: 0, end: 2, text: "Hello world", mode: "phrase", words: [{ text: "Hello", start: 0, end: 1.2 }, { text: "world", start: 1, end: 2 }] }]).length > 0);
assert.equal(lyrics.validateLyricCues([{ ...cues[0], end: 1.5 }, cues[1]]).length, 1);

assert.equal(
  timeline.validateTimeline(
    [
      { id: "one", startFrame: 0, durationInFrames: 10 },
      { id: "two", startFrame: 10, durationInFrames: 5 },
    ],
    15,
  ).length,
  0,
);
assert.equal(
  timeline.validateTimeline(
    [
      { id: "one", startFrame: 0, durationInFrames: 10 },
      { id: "two", startFrame: 9, durationInFrames: 5 },
    ],
    15,
  ).length,
  1,
);

console.log("12 utility assertions passed.");

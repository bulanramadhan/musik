# Audio and Lyric Pipeline

## Source of truth

- The master audio is the timing authority.
- The approved lyric text is the text authority.
- Automatic speech recognition is a rough drafting aid only. It must never silently replace the approved lyric text.
- Word-level timestamps must be checked against the waveform and listening playback before release.

## Audio analysis

Run the Python analysis script in an environment with Python, NumPy, and librosa installed:

```bash
python -m pip install librosa numpy
npm run analyze:audio
```

The script reads `public/assets/audio/AUD-20260728-WA0005.mp3` and writes `src/data/audio-envelope.json`.

The output contains:
- Recording duration and sample rate.
- A normalized amplitude envelope.
- Normalized bass, mid, and treble energy values.
- Estimated BPM and beat timestamps.

The energy values are relative to this recording, not calibrated loudness. The analysis is used to drive motion intensity and palette transitions; it does not make creative decisions about lyric wording.

## Envelope contract

The JSON envelope is consumed as `AudioEnvelope` from `src/types/audio.ts`. Points must be sorted by ascending `time`. Each point has a time in seconds and normalized values in the 0–1 range.

The renderer interpolates between neighboring samples by composition time. This keeps the animation deterministic and avoids decoding the full audio spectrum independently on every rendered frame.

## Lyric data

Edit `src/data/lyric-cues.json`. Each cue has:
- A unique `id`.
- `start` and `end` in seconds from the start of the source audio.
- Exact approved `text`.
- `mode`: `word`, `phrase`, or `line`.
- Optional `emphasis`: `normal`, `accent`, or `impact`.

Example structure (replace this sample with the actual verified lyric text and timing):

```json
[
  {
    "id": "verse-01",
    "start": 12.4,
    "end": 13.8,
    "text": "Contoh lirik",
    "mode": "phrase",
    "emphasis": "normal"
  },
  {
    "id": "chorus-impact-01",
    "start": 42.1,
    "end": 42.8,
    "text": "Lepaskan",
    "mode": "word",
    "emphasis": "impact"
  }
]
```

A phrase can be shown as one block while selected words receive separate cues when musical emphasis requires it. Keep cue intervals non-overlapping unless a scene explicitly supports layered text. Timestamps must be checked against the source audio, not estimated from reading speed.

## Synchronization acceptance

1. Confirm the exact audio duration.
2. Listen through the entire recording and compare the approved lyric master.
3. Mark section boundaries (intro, verse, pre-chorus, chorus, interlude, bridge, outro).
4. Refine cue start/end times against the original recording.
5. Check fast syllables and repeated words at normal playback speed.
6. Preview the full composition at 30 fps before rendering 4K.
7. Re-check the rendered MP4 for audio drift and clipped lyric entrances.

## Current release gate

The composition and Colab render notebook are registered, but the master audio must be placed at `MyDrive/Musik/lari-dari-kenangan.mp3` and `src/data/lyric-cues.json` must contain the approved, verified cues. The Colab notebook deliberately stops before rendering if the cue list is empty. Do not substitute the rough ASR transcript for the approved lyric master.

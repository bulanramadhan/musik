#!/usr/bin/env python3
"""Create a compact, deterministic audio envelope for Remotion.

Usage:
  python scripts/analyze_audio.py input.mp3 src/data/audio-envelope.json
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

import librosa
import numpy as np


def probe_duration(source: Path) -> float:
    """Read the container's authoritative duration instead of librosa's decoded length."""
    result = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            source.as_posix(),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    duration = float(result.stdout.strip())
    if not np.isfinite(duration) or duration <= 0:
        raise ValueError(f"Invalid ffprobe duration for {source}: {result.stdout!r}")
    return duration


def analyze_audio(source: Path, destination: Path, sample_rate: int = 22050, step_seconds: float = 0.1) -> None:
    source_sample_rate = librosa.get_samplerate(source.as_posix())
    audio, sr = librosa.load(source.as_posix(), sr=sample_rate, mono=True)
    decoded_duration = float(librosa.get_duration(y=audio, sr=sr))
    container_duration = probe_duration(source)
    # Use the shorter measurement: never advertise more frames than the media contains.
    duration = min(decoded_duration, container_duration)
    safe_sample_count = min(len(audio), int(np.floor(duration * sr)))
    audio = audio[:safe_sample_count]
    duration = min(duration, len(audio) / sr)
    hop_length = max(256, int(sr * step_seconds))

    rms = librosa.feature.rms(y=audio, frame_length=2048, hop_length=hop_length)[0]
    stft = np.abs(librosa.stft(audio, n_fft=2048, hop_length=hop_length))
    frequencies = librosa.fft_frequencies(sr=sr, n_fft=2048)

    def band_energy(low: float, high: float) -> np.ndarray:
        mask = (frequencies >= low) & (frequencies < high)
        if not np.any(mask):
            return np.zeros(stft.shape[1], dtype=np.float32)
        return np.mean(stft[mask], axis=0)

    bands = {
        "bass": band_energy(30, 250),
        "mid": band_energy(250, 4000),
        "treble": band_energy(4000, 10000),
    }

    def normalize(values: np.ndarray) -> np.ndarray:
        peak = float(np.max(values)) if values.size else 0.0
        if peak <= 1e-9:
            return np.zeros_like(values)
        return np.clip(values / peak, 0.0, 1.0)

    amplitude = normalize(rms)
    normalized_bands = {name: normalize(values) for name, values in bands.items()}
    times = librosa.frames_to_time(np.arange(len(amplitude)), sr=sr, hop_length=hop_length)

    points = []
    for index, timestamp in enumerate(times):
        if timestamp >= duration:
            break
        points.append({
            "time": round(float(timestamp), 3),
            "amplitude": round(float(amplitude[index]), 4),
            "bass": round(float(normalized_bands["bass"][index]), 4),
            "mid": round(float(normalized_bands["mid"][index]), 4),
            "treble": round(float(normalized_bands["treble"][index]), 4),
        })

    tempo, beat_frames = librosa.beat.beat_track(y=audio, sr=sr, hop_length=hop_length)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=hop_length)

    payload = {
        "sampleRate": sr,
        "sourceSampleRate": source_sample_rate,
        "durationInSeconds": round(duration, 6),
        "estimatedBpm": round(float(np.asarray(tempo).reshape(-1)[0]), 2),
        "beats": [round(float(value), 3) for value in beat_times if value < duration],
        "points": points,
        "analysis": {
            "method": "librosa-rms-and-frequency-band-energy",
            "envelopeStepSeconds": step_seconds,
            "durationSource": "minimum-of-ffprobe-container-and-decoded-audio",
            "note": "Normalized values are relative to this recording; they are not calibrated loudness measurements.",
        },
    }

    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Duration (decoded/container): {decoded_duration:.3f}s / {container_duration:.3f}s")
    print(f"Duration used: {duration:.3f}s")
    print(f"Estimated BPM: {payload['estimatedBpm']}")
    print(f"Envelope points: {len(points)}")
    print(f"Saved: {destination}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path, help="Path to the source audio file")
    parser.add_argument("output", type=Path, help="Path for the JSON envelope")
    parser.add_argument("--sample-rate", type=int, default=22050)
    parser.add_argument("--step", type=float, default=0.1, help="Envelope spacing in seconds")
    args = parser.parse_args()

    if not args.audio.is_file():
        parser.error(f"Audio file does not exist: {args.audio}")
    if args.step <= 0:
        parser.error("--step must be greater than zero")

    analyze_audio(args.audio, args.output, args.sample_rate, args.step)


if __name__ == "__main__":
    main()

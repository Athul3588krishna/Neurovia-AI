import io
import logging
from typing import Dict
import numpy as np
import soundfile as sf

logger = logging.getLogger("neurovia_voice")


class VoiceAnalyzer:
    """Extracts acoustic stress features from raw audio using NumPy and SoundFile."""

    @staticmethod
    def _frame_audio(data: np.ndarray, frame_length: int = 2048, hop_length: int = 512) -> np.ndarray:
        """Split 1D audio signal into overlapping frames using NumPy."""
        num_frames = 1 + (len(data) - frame_length) // hop_length
        indices = np.arange(frame_length)[None, :] + np.arange(num_frames)[:, None] * hop_length
        return data[indices]

    @staticmethod
    def _estimate_frame_pitches(frames: np.ndarray, sr: int, frame_length: int = 2048) -> np.ndarray:
        """Estimate fundamental frequency (Hz) per frame using normalized autocorrelation."""
        min_lag = max(1, int(sr / 400.0))
        max_lag = min(frame_length - 1, int(sr / 50.0))
        pitches = []

        for frame in frames:
            energy = float(np.sum(frame * frame))
            if energy < 1e-4:
                continue
            centered = frame - np.mean(frame)
            corr = np.correlate(centered, centered, mode="full")[frame_length - 1:]
            if corr[0] <= 0:
                continue
            segment = corr[min_lag:max_lag]
            if len(segment) == 0:
                continue
            best_offset = int(np.argmax(segment))
            peak_val = float(segment[best_offset]) / float(corr[0])
            if peak_val > 0.35:
                pitches.append(sr / float(min_lag + best_offset))

        return np.array(pitches, dtype=np.float32)

    @staticmethod
    def analyze_audio(audio_bytes: bytes) -> Dict[str, float]:
        """Compute pitch variance, RMS energy, jitter, and shimmer from audio bytes."""
        data, sr = sf.read(io.BytesIO(audio_bytes), dtype="float32")
        if data.ndim > 1:
            data = np.mean(data, axis=1)

        if len(data) < 2048:
            return {
                "pitch_variance": 0.0,
                "rms_energy": 0.0,
                "jitter": 0.0,
                "shimmer": 0.0,
            }

        frames = VoiceAnalyzer._frame_audio(data)
        rms_frames = np.sqrt(np.mean(frames * frames, axis=1))
        rms_energy = round(float(np.mean(rms_frames)), 4)

        voiced_f0 = VoiceAnalyzer._estimate_frame_pitches(frames, sr)
        if len(voiced_f0) >= 2:
            pitch_variance = round(float(np.std(voiced_f0)), 2)
            jitter = round(float(np.mean(np.abs(np.diff(voiced_f0)) / voiced_f0[:-1])), 4)
        else:
            pitch_variance = 0.0
            jitter = 0.0

        nonzero_rms = rms_frames[rms_frames > 1e-5]
        if len(nonzero_rms) >= 2:
            shimmer = round(float(np.mean(np.abs(np.diff(nonzero_rms)) / nonzero_rms[:-1])), 4)
        else:
            shimmer = 0.0

        return {
            "pitch_variance": pitch_variance,
            "rms_energy": rms_energy,
            "jitter": jitter,
            "shimmer": shimmer,
        }


voice_analyzer = VoiceAnalyzer()

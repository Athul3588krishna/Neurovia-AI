import io
import numpy as np
import soundfile as sf
from app.services.voice_analyzer import voice_analyzer


def test_voice_analyzer_extracts_real_features():
    sr = 16000
    t = np.linspace(0, 1.0, sr, endpoint=False)
    # Frequency-modulated tone (150 Hz +/- 25 Hz) so pitch variance > 0
    freq = 150.0 + 25.0 * np.sin(2 * np.pi * 3.0 * t)
    signal = 0.2 * np.sin(2 * np.pi * np.cumsum(freq) / sr)

    buf = io.BytesIO()
    sf.write(buf, signal.astype(np.float32), sr, format="WAV")
    features = voice_analyzer.analyze_audio(buf.getvalue())

    assert features["rms_energy"] > 0.05
    assert features["pitch_variance"] > 5.0
    assert features["jitter"] >= 0.0
    assert features["shimmer"] >= 0.0

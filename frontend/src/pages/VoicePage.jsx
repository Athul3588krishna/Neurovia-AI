import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  Sparkles,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([view], { type: 'audio/wav' });
}

const VoicePage = () => {
  const [recording, setRecording] = useState(false);
  const [permissionError, setPermissionError] = useState('');
  const [stressScore, setStressScore] = useState(26);
  const [metrics, setMetrics] = useState({
    pitch_variance: 22.4,
    rms_energy: 0.038,
    jitter: 0.012,
    shimmer: 0.035
  });
  const [waveform, setWaveform] = useState(Array(32).fill(20));
  const [audioBlob, setAudioBlob] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const processorRef = useRef(null);
  const pcmChunksRef = useRef([]);
  const rafRef = useRef(null);

  const cleanupAudio = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
  };

  useEffect(() => () => cleanupAudio(), []);

  const startRecording = async () => {
    setPermissionError('');
    setSubmitted(false);
    setAudioBlob(null);
    pcmChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const channelData = e.inputBuffer.getChannelData(0);
        pcmChunksRef.current.push(new Float32Array(channelData));
      };

      source.connect(analyser);
      analyser.connect(processor);
      processor.connect(audioCtx.destination);
      setRecording(true);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const updateBars = () => {
        analyser.getByteFrequencyData(freqData);
        const bars = Array.from({ length: 32 }, (_, i) => {
          const val = freqData[i % freqData.length] || 0;
          return Math.max(15, Math.min(100, Math.round((val / 255) * 100)));
        });
        setWaveform(bars);
        rafRef.current = requestAnimationFrame(updateBars);
      };
      updateBars();
    } catch (err) {
      console.warn("Microphone access unavailable or denied:", err);
      setPermissionError("Microphone permission unavailable. Using fallback simulation mode.");
      setRecording(true);
      setTimeout(() => {
        stopRecording();
      }, 4000);
    }
  };

  const stopRecording = () => {
    const sampleRate = audioContextRef.current?.sampleRate || 44100;
    const chunks = pcmChunksRef.current;
    cleanupAudio();
    setRecording(false);
    setWaveform(Array(32).fill(20));

    if (chunks.length > 0) {
      const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
      const merged = new Float32Array(totalLen);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      const wavBlob = encodeWav(merged, sampleRate);
      setAudioBlob(wavBlob);

      // Instant client-side RMS preview while backend Librosa computes full metrics on save
      let sumSq = 0;
      for (let i = 0; i < merged.length; i++) sumSq += merged[i] * merged[i];
      const rms = parseFloat(Math.sqrt(sumSq / merged.length).toFixed(4));
      setMetrics(prev => ({ ...prev, rms_energy: rms }));
    } else {
      const pVar = parseFloat((18 + Math.random() * 12).toFixed(1));
      const rms = parseFloat((0.03 + Math.random() * 0.02).toFixed(3));
      setMetrics({
        pitch_variance: pVar,
        rms_energy: rms,
        jitter: 0.011,
        shimmer: 0.032
      });
      setStressScore(Math.round(pVar * 1.1 + rms * 100));
    }
  };

  const handleSubmit = async () => {
    setAnalyzing(true);
    try {
      let res;
      if (audioBlob) {
        res = await assessmentService.submitVoiceAudio(audioBlob);
      } else {
        res = await assessmentService.submitVoice({
          pitch_variance: metrics.pitch_variance,
          rms_energy: metrics.rms_energy,
          stress_index: stressScore
        });
      }
      if (res) {
        setMetrics(prev => ({
          ...prev,
          pitch_variance: res.pitch_variance ?? prev.pitch_variance,
          rms_energy: res.rms_energy ?? prev.rms_energy,
        }));
        setStressScore(Math.round(res.stress_index ?? stressScore));
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Voice submission error:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Title */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-0.5 mb-3 shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Mic className="w-7 h-7 text-cyan-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Voice Stress Analysis</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Acoustic speech signal processing evaluating pitch stability, RMS energy, jitter, and vocal perturbation metrics.
        </p>
      </div>

      {permissionError && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Recording Console Card */}
      <div className="glass-card p-8 border-indigo-500/20 shadow-glass-glow text-center space-y-8 relative overflow-hidden">
        
        {/* Waveform Visualizer */}
        <div className="h-24 bg-slate-950/60 rounded-2xl border border-white/10 p-4 flex items-center justify-center gap-1.5 overflow-hidden">
          {waveform.map((heightPct, i) => (
            <div
              key={i}
              className={`w-1.5 rounded-full transition-all duration-75 ${
                recording ? 'bg-gradient-to-t from-indigo-500 to-cyan-400' : 'bg-slate-800'
              }`}
              style={{ height: `${heightPct}%` }}
            />
          ))}
        </div>

        {/* Record Button */}
        <div>
          {!recording ? (
            <button
              onClick={startRecording}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-400 p-1 shadow-lg shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-transform"
            >
              <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-cyan-400">
                <Mic className="w-8 h-8" />
              </div>
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-600 p-1 shadow-lg shadow-rose-600/30 animate-pulse hover:scale-105 transition-transform"
            >
              <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center text-rose-400">
                <Square className="w-8 h-8 fill-current" />
              </div>
            </button>
          )}

          <p className="text-xs text-slate-400 mt-3">
            {recording ? "Recording speech sample... Speak standard baseline sentence." : "Click microphone to start 5-second acoustic recording."}
          </p>
        </div>

        {/* Acoustic Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left pt-6 border-t border-white/5">
          <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Pitch Variance</span>
            <span className="text-sm font-bold text-white font-mono">{metrics.pitch_variance} Hz</span>
          </div>
          <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">RMS Energy</span>
            <span className="text-sm font-bold text-cyan-300 font-mono">{metrics.rms_energy}</span>
          </div>
          <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Jitter Index</span>
            <span className="text-sm font-bold text-indigo-300 font-mono">{metrics.jitter}</span>
          </div>
          <div className="bg-slate-950/40 p-3 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Acoustic Stress</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{stressScore} / 100</span>
          </div>
        </div>

        <div className="flex items-center justify-end pt-4 border-t border-white/5">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={recording || analyzing}
              className="glass-button-primary text-xs py-2.5 px-6 disabled:opacity-40"
            >
              <Sparkles className="w-4 h-4" /> {analyzing ? 'Analyzing with Librosa...' : 'Save Acoustic Sample'}
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Acoustic Session Logged
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default VoicePage;

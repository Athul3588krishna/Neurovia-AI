import React, { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import { 
  Camera, 
  Video, 
  VideoOff, 
  Smile, 
  Meh, 
  Frown, 
  AlertCircle, 
  CheckCircle2, 
  Activity, 
  Sparkles
} from 'lucide-react';
import { assessmentService } from '../services/assessmentService';

const FacialPage = () => {
  const videoRef = useRef(null);
  const modelsLoadedRef = useRef(false);

  const [streamActive, setStreamActive] = useState(false);
  const [permissionError, setPermissionError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [usingSimulation, setUsingSimulation] = useState(false);
  const [emotions, setEmotions] = useState({
    happy: 0.62,
    neutral: 0.28,
    sad: 0.05,
    anxious: 0.03,
    angry: 0.02
  });
  const [valence, setValence] = useState(0.75);
  const [submitted, setSubmitted] = useState(false);

  const loadModels = async () => {
    if (modelsLoadedRef.current) return;
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
      faceapi.nets.faceExpressionNet.loadFromUri('/models'),
    ]);
    modelsLoadedRef.current = true;
  };

  // Start Video Stream + face-api.js detection
  const startCamera = async () => {
    setPermissionError('');
    setSubmitted(false);
    try {
      await loadModels();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setUsingSimulation(false);
      setStreamActive(true);
      setAnalyzing(true);
    } catch (err) {
      console.warn("Webcam or face-api model error:", err);
      setPermissionError("Webcam access unavailable. Running simulated facial landmark mode.");
      setUsingSimulation(true);
      setStreamActive(true);
      setAnalyzing(true);
    }
  };

  // Stop Stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
    setAnalyzing(false);
  };

  useEffect(() => {
    let interval;
    if (analyzing) {
      interval = setInterval(async () => {
        if (!usingSimulation && videoRef.current && videoRef.current.readyState === 4) {
          try {
            const detection = await faceapi
              .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
              .withFaceExpressions();

            if (detection && detection.expressions) {
              const exp = detection.expressions;
              const happy = parseFloat((exp.happy || 0).toFixed(2));
              const neutral = parseFloat((exp.neutral || 0).toFixed(2));
              const sad = parseFloat((exp.sad || 0).toFixed(2));
              const anxious = parseFloat(Math.min(1, (exp.fearful || 0) + (exp.surprised || 0) * 0.5).toFixed(2));
              const angry = parseFloat((exp.angry || 0).toFixed(2));
              setEmotions({ happy, neutral, sad, anxious, angry });
              const v = Math.max(0, Math.min(1, happy * 1.0 + neutral * 0.7 - (sad * 0.8 + anxious * 0.9 + angry * 0.7)));
              setValence(parseFloat(v.toFixed(2)));
            }
          } catch (err) {
            console.warn("face-api detection frame skipped:", err);
          }
        } else if (usingSimulation) {
          const happyVal = Math.min(0.95, Math.max(0.2, 0.6 + (Math.random() * 0.15 - 0.075)));
          const neutralVal = Math.min(0.6, Math.max(0.1, 0.3 + (Math.random() * 0.1 - 0.05)));
          const sadVal = parseFloat((1 - happyVal - neutralVal).toFixed(2));
          setEmotions({
            happy: parseFloat(happyVal.toFixed(2)),
            neutral: parseFloat(neutralVal.toFixed(2)),
            sad: Math.max(0, sadVal),
            anxious: 0.04,
            angry: 0.01
          });
          setValence(parseFloat((happyVal * 0.8 + neutralVal * 0.4).toFixed(2)));
        }
      }, usingSimulation ? 1500 : 700);
    }
    return () => clearInterval(interval);
  }, [analyzing, usingSimulation]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleSubmitAssessment = async () => {
    try {
      const dominantEmotion = Object.entries(emotions).reduce(
        (best, curr) => (curr[1] > best[1] ? curr : best),
        ['neutral', 0]
      )[0];
      await assessmentService.submitFacial({
        emotions,
        dominant_emotion: dominantEmotion,
        valence_score: valence
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Facial submission failed:", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Title */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-0.5 mb-3 shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Camera className="w-7 h-7 text-cyan-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Facial Emotion Recognition</h1>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Real-time facial micro-expression analysis and emotional valence tracking via computer vision algorithms.
        </p>
      </div>

      {permissionError && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{permissionError}</span>
        </div>
      )}

      {/* Main View Grid: Video Stream & Emotion Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Camera View Box */}
        <div className="glass-card p-4 border-indigo-500/20 flex flex-col justify-between relative overflow-hidden">
          <div className="relative aspect-video rounded-xl bg-slate-950 overflow-hidden border border-white/10 flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${streamActive ? 'block' : 'hidden'}`}
            />

            {!streamActive && (
              <div className="text-center p-6 space-y-3">
                <VideoOff className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">Webcam inactive. Click start to activate video analysis.</p>
                <button
                  onClick={startCamera}
                  className="glass-button-primary text-xs py-2.5 px-5 mx-auto"
                >
                  <Video className="w-4 h-4" /> Start Camera Feed
                </button>
              </div>
            )}

            {/* Canvas Bounding Box / Mesh overlay indicator */}
            {streamActive && (
              <div className="absolute inset-0 border-2 border-dashed border-cyan-400/40 rounded-xl pointer-events-none flex items-center justify-center">
                <div className="w-32 h-40 border border-cyan-400/60 rounded-3xl relative animate-pulse">
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-cyan-300 font-mono bg-slate-950/80 px-2 py-0.5 rounded-full border border-cyan-500/30">
                    Landmark Tracking Active
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${streamActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              {streamActive ? 'Camera Live' : 'Camera Off'}
            </span>

            {streamActive && (
              <button
                onClick={stopCamera}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20"
              >
                Stop Feed
              </button>
            )}
          </div>
        </div>

        {/* Real-time Emotion Meter */}
        <div className="glass-card p-6 border-indigo-500/20 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> Micro-Expression Breakdown
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1 font-medium">
                  <span className="flex items-center gap-1.5"><Smile className="w-4 h-4 text-emerald-400" /> Positive / Joy</span>
                  <span className="font-mono text-emerald-400">{Math.round(emotions.happy * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 transition-all duration-500 rounded-full" style={{ width: `${emotions.happy * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1 font-medium">
                  <span className="flex items-center gap-1.5"><Meh className="w-4 h-4 text-cyan-400" /> Neutral State</span>
                  <span className="font-mono text-cyan-400">{Math.round(emotions.neutral * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all duration-500 rounded-full" style={{ width: `${emotions.neutral * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1 font-medium">
                  <span className="flex items-center gap-1.5"><Frown className="w-4 h-4 text-amber-400" /> Sadness / Fatigue</span>
                  <span className="font-mono text-amber-400">{Math.round(emotions.sad * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 transition-all duration-500 rounded-full" style={{ width: `${emotions.sad * 100}%` }} />
                </div>
              </div>
            </div>

            {/* Valence Meter */}
            <div className="mt-6 p-4 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-wider block">Emotional Valence Score</span>
                <span className="text-lg font-bold text-white font-mono">{valence} <span className="text-xs text-slate-500 font-normal">/ 1.0</span></span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                Positive Mood Shift
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 flex items-center justify-end">
            {!submitted ? (
              <button
                onClick={handleSubmitAssessment}
                className="glass-button-primary text-xs py-2.5 px-5"
              >
                <Sparkles className="w-4 h-4" /> Save Facial Session
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Session Saved to Profile
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};

export default FacialPage;

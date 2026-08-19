import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  Sparkles, 
  ClipboardList, 
  Camera, 
  Mic, 
  MessageSquare, 
  Activity, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Lock, 
  HeartHandshake, 
  LineChart, 
  CheckCircle2,
  ChevronRight,
  PhoneCall,
  Sliders
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = ({ onOpenDisclaimer }) => {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: ClipboardList,
      title: "Psychometric Assessment",
      subtitle: "Clinical Self-Reports",
      desc: "Standardized PHQ-9 & GAD-7 adapted questionnaires providing validated baseline clinical scoring for depression and anxiety indicators.",
      color: "from-blue-500 to-indigo-500",
      badgeText: "Clinical Baseline",
      badgeColor: "bg-blue-500/10 text-blue-400 border-blue-500/20"
    },
    {
      icon: Camera,
      title: "Facial Emotion Recognition",
      subtitle: "Real-Time Expression Vision",
      desc: "Client-side computer vision analyzing 68 facial landmarks to evaluate real-time emotional valence, micro-expressions, and affect shifts.",
      color: "from-cyan-500 to-blue-500",
      badgeText: "Real-Time Vision",
      badgeColor: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
    },
    {
      icon: Mic,
      title: "Acoustic Voice Stress",
      subtitle: "Speech Signal Processing",
      desc: "Advanced DSP analyzing pitch variance, jitter, shimmer, and RMS audio energy spectrums to detect acoustic stress markers in vocal tones.",
      color: "from-purple-500 to-indigo-500",
      badgeText: "Acoustic DSP",
      badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20"
    },
    {
      icon: MessageSquare,
      title: "Empathetic AI Counselling",
      subtitle: "Conversational Intelligence",
      desc: "Real-time streaming AI chat powered by Google Gemini LLM with safety guardrails, offering supportive CBT-aligned emotional guidance.",
      color: "from-emerald-500 to-teal-500",
      badgeText: "Google Gemini LLM",
      badgeColor: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Multi-Stream Check-In",
      desc: "Complete brief psychometric questions, enable real-time facial valence tracking, and record acoustic voice metrics."
    },
    {
      step: "02",
      title: "Unified Risk Calculation",
      desc: "Our Unified Severity Engine fuses all 4 data streams to generate your composite score & risk categorization."
    },
    {
      step: "03",
      title: "Personalized AI Guidance",
      desc: "Engage with our empathetic Gemini LLM Counsellor for real-time supportive conversation and wellness recommendations."
    }
  ];

  const stats = [
    { value: "4-Stream", label: "Multimodal Fusion Engine" },
    { value: "< 2 sec", label: "Real-time AI Inference" },
    { value: "100%", label: "Encrypted & Private" },
    { value: "24/7", label: "Accessible Wellness Support" }
  ];

  return (
    <div className="relative overflow-hidden">
      
      {/* Background Glow Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-tr from-indigo-600/15 via-cyan-500/10 to-purple-600/15 blur-[120px] pointer-events-none rounded-full -z-10" />
      <div className="absolute top-[40%] -right-48 w-96 h-96 bg-cyan-500/10 blur-[100px] pointer-events-none rounded-full -z-10" />
      <div className="absolute top-[70%] -left-48 w-96 h-96 bg-indigo-600/10 blur-[100px] pointer-events-none rounded-full -z-10" />

      {/* Hero Section */}
      <section className="pt-12 pb-20 md:pt-20 md:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 border border-indigo-500/30 text-indigo-300 text-xs md:text-sm font-semibold shadow-lg shadow-indigo-500/10 backdrop-blur-md animate-fadeIn">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Next-Generation Multimodal AI Mental Wellness Platform</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.15]">
            Quantify Well-being with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400">
              Multimodal AI Intelligence
            </span>
          </h1>

          {/* Subtitle Description */}
          <p className="text-base sm:text-lg md:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
            Neurovia AI evaluates emotional wellness by integrating <strong className="text-white">Psychometrics</strong>, <strong className="text-white">Facial Vision AI</strong>, <strong className="text-white">Acoustic Voice Stress Analysis</strong>, and <strong className="text-white">Empathetic LLM Counselling</strong> into one unified engine.
          </p>

          {/* Action Call-to-Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="glass-button-primary text-sm md:text-base py-3.5 px-8 w-full sm:w-auto shadow-indigo-500/30"
              >
                <span>Go to Wellness Dashboard</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="glass-button-primary text-sm md:text-base py-3.5 px-8 w-full sm:w-auto shadow-indigo-500/30"
                >
                  <span>Start Assessment Free</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="glass-button-secondary text-sm md:text-base py-3.5 px-8 w-full sm:w-auto"
                >
                  <span>Sign In to Account</span>
                </Link>
              </>
            )}
            <button
              onClick={onOpenDisclaimer}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-900/60 border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-sm font-semibold transition-all"
            >
              <PhoneCall className="w-4 h-4 text-rose-400" />
              <span>Medical Safety Notice</span>
            </button>
          </div>

          {/* Quick Stats Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 max-w-4xl mx-auto">
            {stats.map((item, idx) => (
              <div key={idx} className="glass-card p-5 text-center border-indigo-500/20">
                <div className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-cyan-300">
                  {item.value}
                </div>
                <div className="text-xs text-slate-400 mt-1 font-medium">{item.label}</div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4 Core Modalities Showcase Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>4-Stream Intelligence Engine</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Four Streams. One Unified Diagnosis Screen.
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            By analyzing physical, vocal, behavioral, and conversational signals simultaneously, Neurovia AI minimizes single-modality bias for accurate self-awareness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="glass-card-hover p-8 relative overflow-hidden flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${item.color} p-0.5 shadow-lg`}>
                      <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${item.badgeColor}`}>
                      {item.badgeText}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                      {item.subtitle}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1 group-hover:text-cyan-300 transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-white/5 flex items-center justify-between text-xs font-medium text-slate-400 group-hover:text-cyan-400 transition-colors">
                  <span>Explore Modality Capability</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Unified Severity Engine Workflow Diagram */}
      <section className="py-20 bg-slate-900/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold">
                <Sliders className="w-3.5 h-3.5" /> Unified Scoring Algorithm
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
                How the Composite Wellness Index Works
              </h2>

              <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                Our central aggregation engine computes weighted feature vector contributions across all active streams. It maps raw scores into standardized risk tiers (*Minimal, Mild, Moderate, Severe*) with actionable guidance.
              </p>

              <div className="space-y-3.5 pt-2">
                {[
                  "Psychometric Baseline (35% Weight)",
                  "Acoustic Speech Variance (25% Weight)",
                  "Facial Expression Valence (25% Weight)",
                  "Conversational Sentiment Shift (15% Weight)"
                ].map((point, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-slate-200">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Workflow Box */}
            <div className="glass-card p-8 border-indigo-500/30 relative">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <Brain className="w-6 h-6 text-cyan-400" />
                    <span className="font-semibold text-white text-sm">Unified Severity Engine</span>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active Pipeline
                  </span>
                </div>

                {/* Score Mock Bar */}
                <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400">Sample Composite Score</span>
                    <span className="text-cyan-300 font-mono">78 / 100</span>
                  </div>
                  <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5">
                    <div className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 h-full rounded-full w-[78%]" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-1">
                    <span>Minimal</span>
                    <span className="text-cyan-400 font-semibold">Mild Risk Zone</span>
                    <span>Severe</span>
                  </div>
                </div>

                {/* Stream Contribution Badges */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px]">Behavioral</span>
                    <span className="text-indigo-300 font-semibold">Low PHQ-9 (3/27)</span>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px]">Facial Valence</span>
                    <span className="text-emerald-300 font-semibold">Positive (82%)</span>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px]">Voice Pitch</span>
                    <span className="text-cyan-300 font-semibold">Normal Variance</span>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-xl border border-white/5">
                    <span className="text-slate-400 block text-[10px]">LLM Sentiment</span>
                    <span className="text-purple-300 font-semibold">Calm Tone</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Getting Started in 3 Simple Steps
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            Experience complete multimodal self-assessment in less than 5 minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, idx) => (
            <div key={idx} className="glass-card p-8 relative space-y-4 border-indigo-500/20">
              <div className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 font-mono">
                {item.step}
              </div>
              <h3 className="text-xl font-bold text-white">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Medical Safety & Ethics Banner */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-8 border-rose-500/30 bg-gradient-to-r from-slate-900/90 via-slate-950 to-slate-900/90 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-rose-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Ethical AI & Medical Disclaimer
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-3xl leading-relaxed">
                  Neurovia AI provides self-awareness and emotional wellness estimation. It does <strong>NOT</strong> diagnose psychiatric illness or replace certified medical healthcare. 
                </p>
              </div>
            </div>

            <button
              onClick={onOpenDisclaimer}
              className="glass-button-secondary text-xs py-2.5 px-5 whitespace-nowrap text-rose-300 border-rose-500/30 hover:bg-rose-500/10"
            >
              View Crisis Helplines
            </button>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-20 max-w-5xl mx-auto px-4 text-center">
        <div className="glass-card p-12 relative overflow-hidden border-indigo-500/30 shadow-glass-glow space-y-6">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight relative z-10">
            Take Control of Your Emotional Well-being Today
          </h2>
          <p className="text-slate-300 text-sm md:text-base max-w-xl mx-auto relative z-10">
            Join Neurovia AI for a comprehensive, privacy-first multimodal mental wellness self-check.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10 pt-2">
            {isAuthenticated ? (
              <Link to="/dashboard" className="glass-button-primary py-3.5 px-8 text-sm">
                <span>Enter Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link to="/register" className="glass-button-primary py-3.5 px-8 text-sm">
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300 font-semibold">Neurovia AI</span>
            <span>— Multimodal Wellness Assessment Platform</span>
          </div>
          <div>
            Educational & MCA Research Project • Privacy & Security First
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;

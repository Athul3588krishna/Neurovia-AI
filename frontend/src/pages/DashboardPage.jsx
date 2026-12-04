import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Brain, 
  ClipboardList, 
  Camera, 
  Mic, 
  MessageSquare, 
  Activity, 
  TrendingUp, 
  ShieldAlert, 
  ArrowRight, 
  Zap,
  PhoneCall
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { assessmentService } from '../services/assessmentService';
import { SEVERITY_LEVELS } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

const DashboardPage = ({ onOpenDisclaimer }) => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const summary = await assessmentService.getDashboardSummary();
        setData(summary);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const riskInfo = SEVERITY_LEVELS[data?.risk_key || 'NONE'] || SEVERITY_LEVELS.NONE;
  const wellnessIndex = data?.wellness_index ?? 0;

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
          <Activity className="w-6 h-6 text-cyan-400 animate-spin" />
        </div>
        <p className="text-xs text-slate-400">Loading Wellness Intelligence Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="glass-card p-6 md:p-8 relative overflow-hidden border-indigo-500/20 shadow-glass-glow">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold mb-3">
              <Zap className="w-3.5 h-3.5" /> Unified Multimodal Engine Active
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400">{user?.name || 'User'}</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl">
              Track your emotional well-being across behavioral self-reports, facial expression analysis, acoustic voice stress, and supportive AI counselling.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/chat"
              className="glass-button-primary text-xs py-3 px-5 whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" /> Speak with AI Counsellor
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid Section: Score Gauge & Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Composite Score Card */}
        <div className="glass-card-hover p-6 flex flex-col justify-between border-indigo-500/20">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Composite Wellness Score</span>
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>

            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center relative">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="58"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="58"
                    stroke={riskInfo.color}
                    strokeWidth="10"
                    strokeDasharray={364}
                    strokeDashoffset={364 - (364 * wellnessIndex) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white font-mono">{data?.risk_key === 'NONE' ? '--' : wellnessIndex}</span>
                  <span className="text-[10px] text-slate-400 uppercase">/ 100 Index</span>
                </div>
              </div>

              <div className="mt-4">
                <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold border ${riskInfo.bg}`}>
                  {riskInfo.label}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Last Evaluated:</span>
            <span className="text-slate-200 font-medium">{data?.last_updated || 'Today'}</span>
          </div>
        </div>

        {/* Recharts Historical Trend Chart */}
        <div className="glass-card p-6 lg:col-span-2 border-indigo-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" /> Wellness Trajectory
              </h3>
              <p className="text-xs text-slate-400">7-Day Composite Wellness Index Trend</p>
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              +4.2% Stability
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.recent_assessments || []}>
                <defs>
                  <linearGradient id="colorWellness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#FFF'
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorWellness)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/5 text-center">
            <div className="bg-slate-950/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-400 block">Psychometric</span>
              <span className="text-xs font-semibold text-slate-200">
                {data?.modality_breakdown?.behavioral?.score != null ? `${data.modality_breakdown.behavioral.score}/100` : 'Not Assessed'}
              </span>
            </div>
            <div className="bg-slate-950/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-400 block">Facial Valence</span>
              <span className="text-xs font-semibold text-cyan-300">
                {data?.modality_breakdown?.facial?.score != null ? `${data.modality_breakdown.facial.score}/100` : 'Not Assessed'}
              </span>
            </div>
            <div className="bg-slate-950/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-400 block">Voice Stress</span>
              <span className="text-xs font-semibold text-indigo-300">
                {data?.modality_breakdown?.voice?.score != null ? `${data.modality_breakdown.voice.score}/100` : 'Not Assessed'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Multimodal Assessment Action Cards */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 tracking-tight flex items-center gap-2">
          <Brain className="w-5 h-5 text-cyan-400" /> Start Assessment Modality
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Psychometric */}
          <div className="glass-card-hover p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1">Psychometric Test</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Standardized clinical questionnaire (PHQ-9 & GAD-7 adapted) to measure depressive and anxiety symptoms.
              </p>
            </div>
            <Link
              to="/assessment/behavioral"
              className="glass-button-secondary text-xs w-full py-2.5 mt-6 justify-between group"
            >
              <span>Take Questionnaire</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-indigo-400" />
            </Link>
          </div>

          {/* Card 2: Facial Emotion */}
          <div className="glass-card-hover p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
                <Camera className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1">Facial Emotion Analysis</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Real-time webcam facial expression landmark extraction to detect micro-expressions and emotional valence.
              </p>
            </div>
            <Link
              to="/assessment/facial"
              className="glass-button-secondary text-xs w-full py-2.5 mt-6 justify-between group"
            >
              <span>Start Camera Feed</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-cyan-400" />
            </Link>
          </div>

          {/* Card 3: Voice Stress */}
          <div className="glass-card-hover p-6 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1">Voice Stress Analysis</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Speech acoustic feature extraction measuring pitch variance, RMS energy, jitter, and shimmer stress metrics.
              </p>
            </div>
            <Link
              to="/assessment/voice"
              className="glass-button-secondary text-xs w-full py-2.5 mt-6 justify-between group"
            >
              <span>Record Voice Sample</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-emerald-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* SOS Crisis Emergency Section */}
      <div className="glass-card p-6 bg-rose-500/5 border-rose-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Need Immediate Crisis Support?</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Neurovia AI is an informational tool. If you or someone you know is in severe distress or experiencing thoughts of self-harm, please connect with certified crisis helplines immediately.
            </p>
            {user?.emergency_contact?.name && user?.emergency_contact?.phone && (
              <p className="text-xs text-rose-300 font-medium mt-1.5">
                Saved Emergency Contact: {user.emergency_contact.name} ({user.emergency_contact.relationship || 'Contact'}) — {user.emergency_contact.phone}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={onOpenDisclaimer}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-rose-600/20 flex items-center gap-2 shrink-0 transition-colors"
        >
          <PhoneCall className="w-4 h-4" /> View Crisis Hotlines
        </button>
      </div>

    </div>
  );
};

export default DashboardPage;

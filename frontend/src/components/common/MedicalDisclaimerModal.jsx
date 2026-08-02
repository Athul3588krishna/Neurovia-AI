import React from 'react';
import { ShieldAlert, PhoneCall, CheckCircle2 } from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT, CRISIS_HELPLINES } from '../../utils/constants';

const MedicalDisclaimerModal = ({ isOpen, onClose, onAccept }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-card max-w-lg w-full p-6 border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Medical & Safety Notice</h3>
            <p className="text-xs text-slate-400">Please review before utilizing Neurovia AI</p>
          </div>
        </div>

        <div className="space-y-3 my-4 text-sm text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-white/5 leading-relaxed">
          <p>{MEDICAL_DISCLAIMER_TEXT}</p>
          <div className="pt-2 border-t border-white/5">
            <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5 mb-2">
              <PhoneCall className="w-3.5 h-3.5" /> Emergency Hotlines
            </span>
            <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-400">
              {CRISIS_HELPLINES.slice(0, 3).map((h, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-white/5">
                  <span className="font-medium text-slate-300">{h.name}:</span>
                  <span className="text-cyan-400 font-mono">{h.number}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {onClose && (
            <button 
              onClick={onClose} 
              className="glass-button-secondary text-xs"
            >
              Cancel
            </button>
          )}
          <button 
            onClick={onAccept || onClose} 
            className="glass-button-primary text-xs py-2.5"
          >
            <CheckCircle2 className="w-4 h-4" /> I Understand & Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicalDisclaimerModal;

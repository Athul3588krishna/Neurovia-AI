import React, { useState } from 'react';
import { AlertTriangle, X, Info } from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT } from '../../utils/constants';

const DisclaimerBanner = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 backdrop-blur-md px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-3 relative z-50">
      <div className="flex items-center gap-2 max-w-7xl mx-auto flex-1">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <p className="leading-snug">
          <strong className="font-semibold text-amber-300">Non-Clinical Disclaimer:</strong>{' '}
          {MEDICAL_DISCLAIMER_TEXT}
        </p>
      </div>
      <button 
        onClick={() => setDismissed(true)} 
        className="p-1 text-amber-400 hover:text-amber-200 hover:bg-amber-500/20 rounded-md transition-colors shrink-0"
        title="Dismiss notice"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default DisclaimerBanner;

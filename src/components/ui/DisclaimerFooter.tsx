import React from 'react';
import {ShieldAlert} from 'lucide-react';

export const DisclaimerFooter: React.FC = () => {
  return (
    <footer className="mt-10 border-t border-white/[0.08] pt-5 pb-4 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <p className="flex items-start sm:items-center gap-2 leading-relaxed">
        <ShieldAlert className="h-4 w-4 text-slate-500 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span>
          This app provides general fitness guidance, not medical advice. Consult a professional before starting any program.
        </span>
      </p>
      <span className="text-slate-500 whitespace-nowrap shrink-0">
        Stored locally on this device
      </span>
    </footer>
  );
};

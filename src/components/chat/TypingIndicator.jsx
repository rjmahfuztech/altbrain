import React from 'react';
import { BrainCircuit } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex gap-4 p-4 md:p-6 w-full select-none">
      
      {/* Bot Avatar */}
      <div className="w-8 h-8 rounded-xl bg-brand-900 border border-brand-500/20 text-brand-300 flex items-center justify-center flex-shrink-0">
        <BrainCircuit size={16} />
      </div>

      {/* Typing dots */}
      <div className="flex flex-col gap-1.5 justify-center">
        <div className="flex items-center gap-1 bg-surface-card border border-surface-border px-4 py-3 rounded-2xl rounded-tl-sm w-max shadow-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-400/80 animate-bounce-delay-0" />
          <div className="w-2.5 h-2.5 rounded-full bg-brand-400/80 animate-bounce-delay-150" />
          <div className="w-2.5 h-2.5 rounded-full bg-brand-400/80 animate-bounce-delay-300" />
        </div>
      </div>

    </div>
  );
}

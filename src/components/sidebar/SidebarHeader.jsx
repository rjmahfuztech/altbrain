import React from 'react';
import { Plus, BrainCircuit } from 'lucide-react';

export function SidebarHeader({ onNewChat, onCloseMobileSidebar }) {
  const handleNewChat = () => {
    onNewChat();
    if (onCloseMobileSidebar) {
      onCloseMobileSidebar();
    }
  };

  return (
    <div className="p-4 border-b border-slate-200 dark:border-[#2a2a2e] flex flex-col gap-4 select-none">
      
      {/* Brand Logo and Title */}
      <div className="flex items-center gap-2.5 px-1 py-0.5">
        <div className="relative flex items-center justify-center flex-shrink-0">
          <div className="absolute w-12 h-12 rounded-full bg-brand-500 blur-md animate-pulse-glow pointer-events-none" />
          <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/25 text-white relative z-10">
            <BrainCircuit size={22} className="stroke-[2.2]" />
          </div>
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-wide leading-none flex items-center gap-1.5">
            AltBrain
            <span className="text-[10px] uppercase font-semibold tracking-wider bg-brand-500/10 dark:bg-brand-900 border border-brand-500/30 text-brand-600 dark:text-brand-300 px-1.5 py-0.5 rounded-full scale-90 origin-left">
              BETA
            </span>
          </h1>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">Your Alternative Mind</p>
        </div>
      </div>

      {/* New Chat Button */}
      <button
        onClick={handleNewChat}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-sm shadow-brand-500/20 active:scale-[0.98] transition-all duration-200 cursor-pointer"
      >
        <Plus size={16} className="stroke-[2.5]" />
        New Chat
      </button>

    </div>
  );
}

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
    <div className="p-4 border-b border-surface-border flex flex-col gap-4 select-none">
      
      {/* Brand Logo and Title */}
      <div className="flex items-center gap-2.5 px-1 py-0.5">
        <div className="w-9 h-9 rounded-xl bg-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20 text-white flex-shrink-0 animate-pulse-glow">
          <BrainCircuit size={22} className="stroke-[2.2]" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-white tracking-wide leading-none flex items-center gap-1.5">
            AltBrain
            <span className="text-[10px] uppercase font-semibold tracking-wider bg-brand-900 border border-brand-500/30 text-brand-300 px-1.5 py-0.5 rounded-full scale-90 origin-left">
              BETA
            </span>
          </h1>
          <p className="text-[10px] text-surface-muted font-medium mt-0.5">Your Alternative Mind</p>
        </div>
      </div>

      {/* New Chat Button */}
      <button
        onClick={handleNewChat}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-900/30 border border-brand-500/30 text-brand-300 font-medium text-sm hover:bg-brand-400 hover:text-white hover:border-brand-400 active:scale-[0.98] transition-all duration-200 brand-glow-hover cursor-pointer"
      >
        <Plus size={16} className="stroke-[2.5]" />
        New Chat
      </button>

    </div>
  );
}

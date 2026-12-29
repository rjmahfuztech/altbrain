import React from 'react';
import { Menu, Sparkles, Sun, Moon, Bot } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useChat } from '../../context/ChatContext';

export function ChatHeader({ activeChatTitle, isStreaming, onToggleMobileSidebar, onOpenSystemPrompt }) {
  const { isDark, toggleTheme } = useTheme();
  const { systemPrompt } = useChat();

  return (
    <header className="h-[56px] border-b border-slate-200 dark:border-[#2a2a2e] flex items-center justify-between px-4 sm:px-5 bg-slate-50/80 dark:bg-[#161618]/80 backdrop-blur-md sticky top-0 z-20 select-none">

      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer md:hidden flex-shrink-0"
          title="Open Sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Sparkles
            size={15}
            className={`text-brand-500 flex-shrink-0 ${isStreaming ? 'animate-spin' : ''}`}
          />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[150px] sm:max-w-[350px]">
            {activeChatTitle || 'AltBrain Chat'}
          </h2>
          {isStreaming && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-[10px] font-semibold text-brand-600 dark:text-brand-300">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
              Generating
            </span>
          )}
        </div>
      </div>

      {/* Right: Customize AI + Theme toggle */}
      <div className="flex items-center gap-1.5">
        {onOpenSystemPrompt && (
          <button
            onClick={onOpenSystemPrompt}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
              systemPrompt
                ? 'bg-brand-500/10 border-brand-500/30 text-brand-600 dark:text-brand-400 hover:bg-brand-500/20'
                : 'bg-white dark:bg-[#1e1e28] border-slate-200 dark:border-[#2a2a2e] text-slate-700 dark:text-slate-300 hover:border-brand-500/40 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
            title="Set custom AI instructions / system command"
          >
            <Bot size={14} className={systemPrompt ? 'text-brand-500' : 'text-slate-500 dark:text-slate-400'} />
            <span className="hidden sm:inline">{systemPrompt ? 'System Active' : 'Customize AI'}</span>
            {systemPrompt && <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />}
          </button>
        )}

        <button
          onClick={toggleTheme}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

    </header>
  );
}

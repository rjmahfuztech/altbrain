import React from 'react';
import {
  BrainCircuit, SquarePen, Search, Image, LayoutGrid,
  Telescope, Settings, HelpCircle, LogIn, UserPlus, X, Sun, Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { icon: Search,    label: 'Search chats',  disabled: true },
  { icon: Image,     label: 'Images',        disabled: true },
  { icon: LayoutGrid,label: 'Apps',          disabled: true },
  { icon: Telescope, label: 'Deep research', disabled: true },
];

export function GuestSidebar({ onNewChat, onLoginClick, onSignupClick, onCloseMobile }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#161618] select-none overflow-hidden border-r border-slate-200 dark:border-[#2a2a2e]">

      {/* ── Top: Logo + Theme Toggle + Close (mobile) ── */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-sm shadow-brand-500/30">
            <BrainCircuit size={17} className="text-white" />
          </div>
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">AltBrain</span>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Theme Switcher in Guest Sidebar */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Mobile close */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer md:hidden"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── New Chat Button ── */}
      <div className="px-3 pt-2 pb-1">
        <button
          onClick={() => {
            onNewChat?.();
            onCloseMobile?.();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] transition-all duration-150 cursor-pointer group border border-transparent hover:border-slate-200 dark:hover:border-[#2a2a2e]"
        >
          <SquarePen size={16} className="text-slate-500 dark:text-slate-400 group-hover:text-brand-500 transition-colors flex-shrink-0" />
          New chat
        </button>
      </div>

      {/* ── Nav Items ── */}
      <div className="px-3 flex flex-col gap-0.5 flex-grow">
        {NAV_ITEMS.map(({ icon: Icon, label, disabled }) => (
          <div
            key={label}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
              disabled
                ? 'text-slate-400 dark:text-slate-600 cursor-default opacity-60'
                : 'text-slate-900 dark:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] cursor-pointer'
            }`}
            title={disabled ? 'Sign in to use this feature' : label}
          >
            <Icon size={16} className="flex-shrink-0" />
            {label}
          </div>
        ))}
      </div>

      {/* ── Bottom CTA ── */}
      <div className="p-4 border-t border-slate-200 dark:border-[#2a2a2e] flex flex-col gap-3 bg-slate-50 dark:bg-[#161618]">
        {/* Settings / Help row */}
        <div className="flex flex-col gap-0.5">
          <button
            onClick={onLoginClick}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] transition-colors cursor-pointer"
          >
            <Settings size={15} className="text-slate-500 dark:text-slate-400 flex-shrink-0" />
            Settings
          </button>
          <button
            onClick={onLoginClick}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] transition-colors cursor-pointer"
          >
            <HelpCircle size={15} className="text-slate-500 dark:text-slate-400 flex-shrink-0" />
            Help
          </button>
        </div>

        {/* Login nudge card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-slate-200 dark:border-[#2a2a2e] bg-white dark:bg-[#1e1e28] p-4 flex flex-col gap-3 shadow-sm"
        >
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">Get responses tailored to you</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Log in to save your chat history, create images, and get personalized AI.
            </p>
          </div>

          <button
            onClick={onLoginClick}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-[#2a2a2e] text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#161618] hover:border-brand-500/50 transition-all duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            <LogIn size={14} />
            Log in
          </button>

          <button
            onClick={onSignupClick}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-500 hover:bg-brand-400 transition-all duration-150 cursor-pointer flex items-center justify-center gap-2 shadow-sm shadow-brand-500/30"
          >
            <UserPlus size={14} />
            Create account
          </button>
        </motion.div>
      </div>
    </div>
  );
}

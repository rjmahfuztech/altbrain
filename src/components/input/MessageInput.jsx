import React, { useRef, useEffect, useState } from 'react';
import { ArrowUp, Square, ChevronDown, Check, Sparkles, LogIn } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { GEMINI_MODELS } from '../../utils/gemini';
import { motion, AnimatePresence } from 'framer-motion';

export function MessageInput({
  value,
  onChange,
  onSubmit,
  isStreaming,
  onStop,
  isGuest,
  onSignupClick,
}) {
  const textareaRef = useRef(null);
  const dropdownRef = useRef(null);
  const { selectedModel, dispatch } = useChat();
  const [showModelPicker, setShowModelPicker] = useState(false);

  const activeModelInfo = GEMINI_MODELS.find((m) => m.id === selectedModel) || GEMINI_MODELS[0];

  useEffect(() => {
    if (!value && textareaRef.current) {
      textareaRef.current.style.height = '48px';
    }
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowModelPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = '48px';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (value.trim() && !isStreaming) {
      onSubmit(value);
    }
  };

  const handleSelectModel = (modelId) => {
    dispatch({ type: 'SET_MODEL', payload: modelId });
    setShowModelPicker(false);
  };

  return (
    <div className="px-3 pt-2 pb-2.5 sm:p-4 bg-gradient-to-t from-white via-white to-white/0 dark:from-[#0d0d0f] dark:via-[#0d0d0f] dark:to-[#0d0d0f]/0 border-t border-slate-200 dark:border-[#2a2a2e] sticky bottom-0 select-none z-20">
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-1.5">

        {/* ── Input Wrapper ── */}
        <div className="relative flex flex-col bg-slate-100 dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] rounded-2xl shadow-lg focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/50 transition-all duration-200">

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask AltBrain anything..."
            className="flex-grow bg-transparent border-0 outline-none text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 resize-none max-h-[200px] min-h-[48px] py-3.5 px-4 pr-14 focus:ring-0 focus:outline-none select-text"
          />

          {/* Send / Stop button */}
          <div className="absolute right-2.5 bottom-2.5">
            {isStreaming ? (
              <button
                onClick={onStop}
                className="w-9 h-9 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center transition-all duration-150 shadow-md shadow-rose-900/20 active:scale-95 cursor-pointer"
                title="Stop generation"
              >
                <Square size={14} className="fill-white" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!value.trim()}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 shadow-md active:scale-95 cursor-pointer ${
                  value.trim()
                    ? 'bg-brand-500 text-white hover:bg-brand-400 shadow-brand-500/20 brand-glow-hover'
                    : 'bg-slate-200 dark:bg-[#2a2a2e] text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
                title="Send message"
              >
                <ArrowUp size={16} className="stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* ── Bottom toolbar ── */}
          <div className="flex items-center justify-between px-3 pb-2 pt-0 gap-2">

            {/* Model picker */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => !isStreaming && setShowModelPicker((p) => !p)}
                disabled={isStreaming}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all duration-150 cursor-pointer ${
                  isStreaming
                    ? 'bg-brand-500/10 border-brand-500/20 text-brand-400/60 cursor-not-allowed'
                    : 'bg-white/80 dark:bg-[#161618]/60 border-slate-200 dark:border-[#2a2a2e] text-slate-600 dark:text-slate-400 hover:border-brand-500/60 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white dark:hover:bg-[#161618]'
                }`}
                title="Switch AI model"
              >
                <Sparkles size={10} className="text-brand-500 flex-shrink-0" />
                <span>{isStreaming ? 'Generating…' : activeModelInfo.label}</span>
                {!isStreaming && <ChevronDown size={10} className={`transition-transform duration-200 ${showModelPicker ? 'rotate-180' : ''}`} />}
              </button>

              {/* Model picker dropdown */}
              <AnimatePresence>
                {showModelPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15, type: 'spring', stiffness: 400, damping: 28 }}
                    className="absolute left-0 bottom-full mb-2 w-60 bg-white dark:bg-[#161618] border border-slate-200 dark:border-[#2a2a2e] rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    {/* Header */}
                    <div className="px-4 py-2.5 border-b border-slate-200 dark:border-[#2a2a2e]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Select AI Model</p>
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">Auto-fallback enabled if rate limited</p>
                    </div>

                    {/* Options */}
                    <div className="py-1.5">
                      {GEMINI_MODELS.map((model) => (
                        <button
                          key={model.id}
                          onClick={() => handleSelectModel(model.id)}
                          className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors cursor-pointer ${
                            selectedModel === model.id
                              ? 'bg-brand-500/10 text-brand-600 dark:text-brand-300 font-semibold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1e1e28] hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold">{model.label}</span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {model.badge === 'Latest' ? '⭐ Newest & most capable' : '✅ Most stable free quota'}
                            </span>
                          </div>
                          {selectedModel === model.id && (
                            <Check size={14} className="text-brand-500 flex-shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-2 border-t border-slate-200 dark:border-[#2a2a2e] bg-slate-50 dark:bg-[#161618]/50">
                      <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        ⚡ If rate limited, AltBrain retries automatically with next available model.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Guest save-history CTA */}
            {isGuest && (
              <button
                onClick={onSignupClick}
                className="flex items-center gap-1 text-[10px] text-brand-600 dark:text-brand-400 hover:underline font-medium transition-colors cursor-pointer mr-11"
              >
                <LogIn size={10} />
                Sign up to save chat history
              </button>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="text-[10px] text-slate-400 dark:text-slate-500 text-center leading-normal px-4">
          AltBrain can make mistakes. Verify important information. Powered by Google Gemini.
        </div>
      </div>
    </div>
  );
}

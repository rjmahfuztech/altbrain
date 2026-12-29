import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Key, Trash2, Shield, Eye, EyeOff, Save, Check } from 'lucide-react';
import { validateGeminiKey, GEMINI_MODELS } from '../../utils/gemini';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export function SettingsModal({
  isOpen,
  onClose,
  currentApiKey,
  onSaveKey,
  onClearHistory,
}) {
  const [apiKey, setApiKey] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { showToast } = useToast();
  const { isDark, toggleTheme } = useTheme();
  const { selectedModel, dispatch } = useChat();
  const { isAdmin } = useAuth();

  // Sync state with prop updates
  useEffect(() => {
    setApiKey(currentApiKey);
  }, [currentApiKey]);

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      showToast('API Key cannot be empty', 'error');
      return;
    }

    setIsValidating(true);
    const trimmedKey = apiKey.trim();
    const isValid = await validateGeminiKey(trimmedKey);

    if (isValid) {
      onSaveKey(trimmedKey);
      setIsSaved(true);
      showToast('API Key updated and saved!', 'success');
      setTimeout(() => setIsSaved(false), 2000);
    } else {
      showToast('Invalid API Key. Please verify.', 'error');
    }
    setIsValidating(false);
  };

  const handleClearKey = () => {
    setApiKey('');
    onSaveKey('');
    showToast('API Key cleared.', 'info');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black"
          />

          {/* Modal content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-white dark:bg-[#161618] border border-slate-200 dark:border-[#2a2a2e] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative z-10 p-6 flex flex-col gap-5"
          >
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#2a2a2e] pb-3">
              <div className="flex items-center gap-2">
                <Shield size={18} className="text-brand-500 dark:text-brand-300" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Settings</h3>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* API Settings Section - ONLY visible to Admin */}
            {isAdmin && (
              <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-[#2a2a2e] pb-4">
                <h4 className="text-xs font-bold text-slate-500 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1.5">
                  <Key size={12} />
                  API Configuration (Admin Only)
                </h4>
                
                <div className="flex flex-col gap-1.5">
                  <div className="relative flex items-center gap-2">
                    <div className="relative flex-grow">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Enter Google Gemini API Key..."
                        className="w-full bg-slate-100 dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-gray-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 select-text"
                      />
                      <button
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>

                    {/* Save button */}
                    <button
                      onClick={handleSaveKey}
                      disabled={isValidating || apiKey === currentApiKey}
                      className={`px-4 py-2.5 text-xs font-semibold rounded-xl active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${
                        apiKey === currentApiKey
                          ? 'bg-slate-100 dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] text-slate-400 dark:text-slate-500 cursor-not-allowed'
                          : 'bg-brand-500 hover:bg-brand-600 text-white shadow-md shadow-brand-500/10'
                      }`}
                    >
                      {isValidating ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : isSaved ? (
                        <Check size={14} />
                      ) : (
                        <Save size={14} />
                      )}
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-1 mt-0.5">
                    <a
                      href="https://aistudio.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 dark:text-brand-400 hover:underline font-medium"
                    >
                      Get an API Key from Google AI Studio →
                    </a>
                    {currentApiKey && (
                      <button
                        onClick={handleClearKey}
                        className="text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
                      >
                        Clear Key
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* General Settings Section */}
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-gray-300 uppercase tracking-wide">
                Preferences & History
              </h4>

              {/* Theme Preference toggle */}
              <div className="flex items-center justify-between bg-slate-50 dark:bg-[#1e1e28]/60 border border-slate-200 dark:border-[#2a2a2e] rounded-xl p-3.5">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-900 dark:text-gray-200">Color Theme</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Switch between dark and light appearance</span>
                </div>
                <button
                  onClick={toggleTheme}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-white dark:bg-[#161618] border border-slate-200 dark:border-[#2a2a2e] text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  {isDark ? 'Dark Mode' : 'Light Mode'}
                </button>
              </div>

              {/* Model Selector */}
              <div className="flex flex-col gap-2 bg-slate-50 dark:bg-[#1e1e28]/60 border border-slate-200 dark:border-[#2a2a2e] rounded-xl p-3.5">
                <div className="flex flex-col mb-1">
                  <span className="text-xs font-semibold text-slate-900 dark:text-gray-200">Active AI Model</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Auto-fallback enabled — if one model hits quota, AltBrain retries the next automatically</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {GEMINI_MODELS.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => dispatch({ type: 'SET_MODEL', payload: model.id })}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        selectedModel === model.id
                          ? 'bg-brand-500/10 dark:bg-brand-900/30 border-brand-500/40 text-brand-700 dark:text-brand-300'
                          : 'bg-white dark:bg-[#161618] border-slate-200 dark:border-[#2a2a2e] text-slate-700 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:border-brand-500/30'
                      }`}
                    >
                      <div>
                        <span className="font-semibold">{model.label}</span>
                        {model.badge && (
                          <span className={`ml-2 text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                            model.badge === 'Latest'
                              ? 'bg-brand-500/15 text-brand-700 dark:bg-brand-900 dark:text-brand-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                          }`}>{model.badge}</span>
                        )}
                      </div>
                      {selectedModel === model.id && <Check size={12} className="text-brand-600 dark:text-brand-400" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Danger Zone: Clear History */}
              <div className="flex items-center justify-between border border-rose-200 dark:border-rose-500/15 bg-rose-50 dark:bg-rose-950/10 rounded-xl p-3.5">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">Clear Chat History</span>
                  <span className="text-[10px] text-rose-600/80 dark:text-slate-400 mt-0.5">Permanently delete all chats from this device</span>
                </div>
                <button
                  onClick={() => {
                    onClearHistory();
                    onClose();
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 size={12} />
                  Clear All
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

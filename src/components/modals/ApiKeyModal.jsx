import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Eye, EyeOff, BrainCircuit, Check, AlertCircle } from 'lucide-react';
import { validateGeminiKey } from '../../utils/gemini';
import { useToast } from '../../context/ToastContext';

export function ApiKeyModal({ isOpen, onSave }) {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState('');
  const { showToast } = useToast();

  const handleSave = async (e) => {
    e.preventDefault();
    if (!key.trim()) return;

    setIsValidating(true);
    setValidationError('');

    const trimmedKey = key.trim();
    const isValid = await validateGeminiKey(trimmedKey);

    if (isValid) {
      onSave(trimmedKey);
      showToast('API Key saved successfully! App unlocked.', 'success');
    } else {
      setValidationError('Invalid API Key. Please verify and try again.');
      showToast('API Key validation failed.', 'error');
    }
    setIsValidating(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#060608]"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-surface-card border border-surface-border w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative z-10 p-6 flex flex-col gap-6"
          >
            
            {/* Logo and Header */}
            <div className="text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 animate-pulse-glow">
                <BrainCircuit size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-wide">Enter your Gemini API Key</h3>
                <p className="text-xs text-surface-muted mt-1.5 max-w-[320px] leading-relaxed mx-auto">
                  AltBrain runs directly in your browser. Your key is stored locally and sent only to Google Gemini.
                </p>
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-surface-muted">
                  Gemini API Key
                </label>
                <div className="relative">
                  <Key size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-muted" />
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                    placeholder="AIzaSy..."
                    required
                    className="w-full bg-surface-input border border-surface-border rounded-xl pl-10 pr-10 py-3 text-sm text-gray-200 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-all select-text"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-muted hover:text-white transition-colors cursor-pointer"
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error Block */}
              {validationError && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-500/20 text-rose-200 text-xs">
                  <AlertCircle size={14} className="flex-shrink-0 text-rose-400" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Action Buttons */}
              <button
                type="submit"
                disabled={isValidating || !key.trim()}
                className="w-full py-3 rounded-xl bg-brand-400 text-white font-semibold text-sm hover:bg-brand-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-brand-500/10"
              >
                {isValidating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Validating Key...
                  </>
                ) : (
                  <>
                    <Check size={16} className="stroke-[2.5]" />
                    Save & Continue
                  </>
                )}
              </button>

            </form>

            {/* Info link */}
            <div className="text-center border-t border-surface-border pt-4">
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-brand-400 hover:text-brand-300 font-semibold hover:underline select-none"
              >
                Get a free API Key from Google AI Studio →
              </a>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

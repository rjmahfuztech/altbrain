import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, RotateCcw, Check, Bot, Lightbulb } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const PRESETS = [
  { label: 'Coding Assistant', prompt: 'You are an expert software engineer. Always provide clean, well-commented code with brief explanations. Prefer modern best practices.' },
  { label: 'Concise Responder', prompt: 'Be as concise as possible. Use bullet points. Skip preambles and conclusions. Answer directly.' },
  { label: 'Reply in Bangla', prompt: 'Always respond in Bengali (বাংলা) language, regardless of what language the user writes in.' },
  { label: 'Friendly Tutor', prompt: 'You are a patient, encouraging tutor. Explain concepts step by step with real-world examples. Ask if the student understood before moving on.' },
  { label: 'Creative Writer', prompt: 'You are a creative storyteller. Use vivid language, metaphors, and engaging narrative style in all your responses.' },
  { label: 'Professional Tone', prompt: 'Always respond in a formal, professional tone suitable for a business context. Avoid slang or casual language.' },
];

export function SystemPromptModal({ isOpen, onClose }) {
  const { systemPrompt, dispatch } = useChat();
  const { currentUser } = useAuth();
  const [draft, setDraft] = useState(systemPrompt || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Sync draft when modal opens
  useEffect(() => {
    if (isOpen) {
      setDraft(systemPrompt || '');
      setSaved(false);
    }
  }, [isOpen, systemPrompt]);

  // Also load from Firestore when user is logged in
  useEffect(() => {
    const loadFromFirestore = async () => {
      if (!currentUser) return;
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists() && snap.data().systemPrompt !== undefined) {
          const savedPrompt = snap.data().systemPrompt;
          dispatch({ type: 'SET_SYSTEM_PROMPT', payload: savedPrompt });
          setDraft(savedPrompt);
        }
      } catch (err) {
        console.error('Failed to load system prompt:', err);
      }
    };
    if (isOpen) loadFromFirestore();
  }, [isOpen, currentUser]);

  const handleSave = async () => {
    setSaving(true);
    dispatch({ type: 'SET_SYSTEM_PROMPT', payload: draft });

    // Persist to Firestore if logged in
    if (currentUser) {
      try {
        const userRef = doc(db, 'users', currentUser.uid);
        await setDoc(userRef, { systemPrompt: draft }, { merge: true });
      } catch (err) {
        console.error('Failed to save system prompt to Firestore:', err);
      }
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 900);
  };

  const handleClear = () => {
    setDraft('');
  };

  const handlePreset = (preset) => {
    setDraft(preset.prompt);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="w-full max-w-xl bg-surface-card border border-surface-border rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand-900/50 border border-brand-500/30 flex items-center justify-center">
                  <Bot size={16} className="text-brand-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-theme-primary">Customize AI Behavior</h2>
                  <p className="text-[10px] text-surface-muted mt-0.5">System instructions applied to every chat</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-surface-muted hover:text-theme-primary hover:bg-surface-border transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 flex flex-col gap-5">

              {/* Textarea */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-theme-secondary flex items-center gap-1.5">
                  <Sparkles size={12} className="text-brand-400" />
                  Your system instruction
                </label>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={5}
                  placeholder={`Describe how you want the AI to behave...\n\nExamples:\n• Always reply in Bangla\n• Be a senior React developer\n• Use bullet points and be concise`}
                  className="w-full bg-surface-input border border-surface-border rounded-xl px-4 py-3 text-sm text-theme-primary placeholder-surface-muted resize-none focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400/40 transition-all select-text"
                  style={{ minHeight: '130px' }}
                />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-surface-muted">
                    {draft.length} / 1000 characters
                  </span>
                  {draft && (
                    <button
                      onClick={handleClear}
                      className="flex items-center gap-1 text-[10px] text-surface-muted hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <RotateCcw size={9} />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Preset chips */}
              <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold text-surface-muted uppercase tracking-wider flex items-center gap-1.5">
                  <Lightbulb size={10} />
                  Quick presets
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => handlePreset(preset)}
                      className={`px-3 py-1 rounded-full border text-[11px] font-medium transition-all cursor-pointer ${
                        draft === preset.prompt
                          ? 'bg-brand-900/40 border-brand-500/50 text-brand-300'
                          : 'bg-surface-input border-surface-border text-theme-secondary hover:border-brand-400/50 hover:text-theme-primary'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-surface-border bg-surface/30">
              <p className="text-[10px] text-surface-muted leading-relaxed max-w-[55%]">
                This instruction is injected at the start of every conversation. Changes apply to new messages.
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-theme-secondary border border-surface-border hover:bg-surface-input transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    saved
                      ? 'bg-emerald-600 text-white border-emerald-500/40'
                      : 'bg-brand-500 hover:bg-brand-400 text-white border border-brand-400/30 shadow-sm shadow-brand-500/20'
                  }`}
                >
                  {saved ? <><Check size={13} /> Saved!</> : saving ? 'Saving…' : 'Save Instruction'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

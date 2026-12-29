import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogIn, Trash2, X, AlertTriangle } from 'lucide-react';

export function GuestClearWarningModal({
  isOpen,
  onCancel,
  onConfirmClear,
  onLoginToSave,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-surface-card border border-surface-border w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative z-10 p-6"
          >
            {/* Close Button */}
            <button
              onClick={onCancel}
              className="absolute right-4 top-4 text-surface-muted hover:text-theme-primary transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex-shrink-0">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-theme-primary leading-tight">Save your chat history?</h3>
                <p className="text-xs text-surface-muted mt-2 leading-relaxed">
                  You are chatting in <strong>Guest mode</strong>. Starting a new chat will permanently clear your current messages unless you log in to save them to your account.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 mt-6 pt-2 border-t border-surface-border">
              <button
                onClick={onLoginToSave}
                className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-brand-500 hover:bg-brand-400 rounded-xl transition-all shadow-sm shadow-brand-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <LogIn size={14} />
                Log in to save chat
              </button>

              <button
                onClick={onConfirmClear}
                className="px-4 py-2.5 text-xs font-semibold text-rose-500 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Trash2 size={14} />
                Clear & Start New
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

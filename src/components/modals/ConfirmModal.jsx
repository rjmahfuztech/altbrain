import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Delete',
  type = 'danger',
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
              className="absolute right-4 top-4 text-surface-muted hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Header */}
            <div className="flex items-start gap-4 mb-4">
              <div className={`p-2.5 rounded-xl ${
                type === 'danger' ? 'bg-rose-950/50 text-rose-400 border border-rose-500/20' : 'bg-brand-950/50 text-brand-300 border border-brand-500/20'
              }`}>
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">{title}</h3>
                <p className="text-xs text-surface-muted mt-2 leading-relaxed">{message}</p>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white bg-surface border border-surface-border hover:bg-surface-border rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-xl transition-colors active:scale-95 cursor-pointer ${
                  type === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-brand-400 hover:bg-brand-500'
                }`}
              >
                {confirmText}
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

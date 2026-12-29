import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { Copy, Check, RefreshCw, BrainCircuit, User } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { useToast } from '../../context/ToastContext';
import { formatTime } from '../../utils/helpers';

export function MessageBubble({ msg, isLast, onRegenerate }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();
  const isModel = msg.role === 'model';

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopied(true);
      showToast('Message copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      showToast('Failed to copy message', 'error');
    }
  };

  const MarkdownComponents = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const value = String(children).replace(/\n$/, '');
      
      if (inline || (!match && !value.includes('\n'))) {
        return (
          <code className="bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-300 px-1.5 py-0.5 rounded font-mono text-xs" {...props}>
            {children}
          </code>
        );
      }

      return (
        <CodeBlock
          language={match ? match[1] : 'text'}
          value={value}
        />
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`w-full flex justify-center py-4 md:py-6 px-4 ${
        isModel ? 'bg-transparent' : 'bg-slate-100/70 dark:bg-[#1e1e28]/40 border-y border-slate-200/60 dark:border-[#2a2a2e]/60'
      }`}
    >
      <div className="max-w-3xl w-full flex gap-4">
        {/* Avatar Icon */}
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 select-none ${
          isModel 
            ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20' 
            : 'bg-white dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] text-slate-900 dark:text-slate-100'
        }`}>
          {isModel ? <BrainCircuit size={16} /> : <User size={16} />}
        </div>

        {/* Message content */}
        <div className="flex flex-col gap-1.5 flex-grow min-w-0">
          
          <div className="flex items-center gap-2 select-none">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {isModel ? 'AltBrain' : 'You'}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {formatTime(msg.timestamp)}
            </span>
          </div>

          <div className="prose-custom min-w-0 break-words select-text">
            {isModel ? (
              msg.content ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={MarkdownComponents}
                >
                  {msg.content}
                </ReactMarkdown>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 italic select-none py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-ping" />
                  Thinking...
                </div>
              )
            ) : (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">{msg.content}</p>
            )}
          </div>

          {/* Toolbar */}
          {msg.content && (
            <div className="flex items-center gap-2 mt-2 opacity-0 hover:opacity-100 focus-within:opacity-100 group-hover:opacity-100 transition-opacity duration-150 select-none">
              <button
                onClick={handleCopyMessage}
                className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-200/60 dark:hover:bg-[#2a2a2e] transition-colors cursor-pointer"
                title="Copy Message"
              >
                {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
              </button>
              {isModel && isLast && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-slate-200/60 dark:hover:bg-[#2a2a2e] transition-colors cursor-pointer flex items-center gap-1"
                  title="Regenerate response"
                >
                  <RefreshCw size={12} />
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </motion.div>
  );
}

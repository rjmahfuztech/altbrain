import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function CodeBlock({ language, value }) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast('Code copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      showToast('Failed to copy code', 'error');
    }
  };

  return (
    <div className="relative border border-surface-border rounded-xl overflow-hidden bg-[#1e1e1e] my-4 select-text">
      
      {/* Code Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#181818] border-b border-surface-border select-none">
        <span className="text-[10px] uppercase font-bold tracking-wider text-surface-muted">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-surface-muted hover:text-white transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Area */}
      <div className="overflow-x-auto p-4 font-mono text-xs text-gray-200 leading-relaxed scrollbar-thin">
        <pre><code className={`language-${language || 'text'}`}>{value}</code></pre>
      </div>

    </div>
  );
}

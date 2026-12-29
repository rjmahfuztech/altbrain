import React from 'react';
import { Search, X } from 'lucide-react';

export function SearchBar({ value, onChange }) {
  return (
    <div className="px-4 py-2 border-b border-surface-border select-none">
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-muted"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search chats..."
          className="w-full bg-surface-input border border-surface-border text-xs rounded-lg pl-9 pr-8 py-2 text-gray-200 placeholder-surface-muted focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-all"
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-muted hover:text-white transition-colors cursor-pointer"
          >
            <X size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

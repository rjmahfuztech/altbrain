import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Trash2, Edit2, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';

export function ConversationItem({
  chat,
  isActive,
  onSelect,
  onRename,
  onDelete,
  onCloseMobileSidebar,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(chat.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = (e) => {
    e.stopPropagation();
    if (editTitle.trim() && editTitle !== chat.title) {
      onRename(chat.id, editTitle.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = (e) => {
    e.stopPropagation();
    setEditTitle(chat.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave(e);
    } else if (e.key === 'Escape') {
      handleCancel(e);
    }
  };

  const handleSelect = () => {
    if (!isEditing) {
      onSelect(chat.id);
      if (onCloseMobileSidebar) {
        onCloseMobileSidebar();
      }
    }
  };

  return (
    <div
      onClick={handleSelect}
      className={`group relative flex items-center gap-2.5 px-3 py-2.5 mx-2 rounded-xl cursor-pointer select-none transition-all duration-200 ${
        isActive
          ? 'bg-brand-500/10 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200 border-l-[3px] border-brand-500 pl-[9px] font-semibold'
          : 'text-slate-600 dark:text-gray-400 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] hover:text-slate-900 dark:hover:text-gray-200'
      }`}
    >
      <MessageSquare
        size={16}
        className={`flex-shrink-0 ${isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-gray-300'}`}
      />

      {isEditing ? (
        <div className="flex items-center gap-1.5 flex-grow min-w-0 mr-12" onClick={(e) => e.stopPropagation()}>
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-white dark:bg-[#0d0d0f] border border-brand-500/40 text-xs rounded px-1.5 py-0.5 text-slate-900 dark:text-white focus:outline-none"
          />
          <button
            onClick={handleSave}
            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors p-0.5 cursor-pointer"
          >
            <Check size={14} />
          </button>
          <button
            onClick={handleCancel}
            className="text-rose-600 dark:text-rose-400 hover:text-rose-500 dark:hover:text-rose-300 transition-colors p-0.5 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <span
          onDoubleClick={() => setIsEditing(true)}
          className="text-xs font-medium truncate flex-grow leading-tight pr-12 select-none"
        >
          {chat.title}
        </span>
      )}

      {/* Hover buttons (only show when not editing) */}
      {!isEditing && (
        <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity duration-150 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#2a2a2e] rounded transition-colors cursor-pointer"
            title="Rename Chat"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(chat.id);
            }}
            className="p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200 dark:hover:bg-[#2a2a2e] rounded transition-colors cursor-pointer"
            title="Delete Chat"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

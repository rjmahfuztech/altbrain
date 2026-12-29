import React from 'react';
import { Settings, Sun, Moon, LogOut, ShieldAlert, MessageSquare, Bot } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';

export function SidebarFooter({ onOpenSettings, onOpenSystemPrompt, viewMode, setViewMode }) {
  const { isDark, toggleTheme } = useTheme();
  const { currentUser, isAdmin, logout } = useAuth();
  const { systemPrompt } = useChat();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  const getInitials = (name, email) => {
    if (name) return name.split(' ').map((p) => p[0]).join('').substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return 'US';
  };

  return (
    <div className="p-4 border-t border-slate-200 dark:border-[#2a2a2e] flex flex-col gap-2.5 bg-slate-50 dark:bg-[#161618] select-none">

      {/* Admin Toggle */}
      {isAdmin && (
        <button
          onClick={() => setViewMode(viewMode === 'admin' ? 'chat' : 'admin')}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold active:scale-95 transition-all cursor-pointer ${
            viewMode === 'admin'
              ? 'bg-brand-500/10 border-brand-500/30 text-brand-600 dark:text-brand-300 hover:bg-brand-500/20'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
          }`}
        >
          {viewMode === 'admin' ? (
            <><MessageSquare size={14} /> Switch to Chat View</>
          ) : (
            <><ShieldAlert size={14} /> Open Admin Dashboard</>
          )}
        </button>
      )}

      {/* Customize AI Button */}
      <button
        onClick={onOpenSystemPrompt}
        className={`w-full flex items-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
          systemPrompt
            ? 'bg-brand-500/10 border-brand-500/30 text-brand-600 dark:text-brand-300 hover:bg-brand-500/20'
            : 'bg-white dark:bg-[#1e1e28] border-slate-200 dark:border-[#2a2a2e] text-slate-700 dark:text-slate-300 hover:border-brand-500/40 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
        title="Set custom AI instructions"
      >
        <Bot size={14} className={systemPrompt ? 'text-brand-500' : 'text-slate-500 dark:text-slate-400'} />
        <span>{systemPrompt ? 'AI Instructions Active' : 'Customize AI'}</span>
        {systemPrompt && (
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />
        )}
      </button>

      {/* User Info & Action Toolbar */}
      <div className="flex items-center justify-between">

        {/* User Card */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-xs font-semibold text-brand-600 dark:text-brand-300 flex-shrink-0 select-none overflow-hidden">
            {currentUser?.photoURL ? (
              <img src={currentUser.photoURL} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              getInitials(currentUser?.displayName, currentUser?.email)
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {currentUser?.displayName || 'User'}
            </span>
            <span className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
              {currentUser?.email}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer"
            title="Settings"
          >
            <Settings size={14} />
          </button>

          <button
            onClick={handleLogout}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

    </div>
  );
}

import React from 'react';
import { ChatHeader } from './ChatHeader';
import { WelcomeScreen } from './WelcomeScreen';
import { MessageList } from './MessageList';
import { TypingIndicator } from './TypingIndicator';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, BrainCircuit, Sparkles, Menu } from 'lucide-react';

export function ChatArea({
  chat,
  isStreaming,
  onSendPrompt,
  onRegenerate,
  onToggleMobileSidebar,
  onOpenSystemPrompt,
  scrollRef,
  onScroll,
  isGuest,
  onLoginClick,
  onSignupClick,
}) {
  const hasMessages = chat && chat.messages && chat.messages.length > 0;
  const lastMessageIsEmptyModel =
    hasMessages &&
    chat.messages[chat.messages.length - 1].role === 'model' &&
    !chat.messages[chat.messages.length - 1].content;

  const displayMessages = lastMessageIsEmptyModel
    ? chat.messages.slice(0, -1)
    : chat?.messages || [];

  return (
    <div className="flex flex-col flex-grow h-full overflow-hidden bg-white dark:bg-[#0d0d0f] relative">

      {/* ── Guest Top Bar ── */}
      {isGuest && (
        <div className="flex-shrink-0 h-[56px] border-b border-slate-200 dark:border-[#2a2a2e] bg-slate-50/80 dark:bg-[#161618]/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-20">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleMobileSidebar}
              className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#1e1e28] rounded-xl transition-colors cursor-pointer md:hidden flex-shrink-0 flex items-center gap-1.5"
              title="Open Menu"
              aria-label="Open Menu"
            >
              <Menu size={18} />
              <BrainCircuit size={18} className="text-brand-500" />
            </button>
            <div className="hidden md:flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-sm shadow-brand-500/30">
                <BrainCircuit size={15} className="text-white" />
              </div>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">AltBrain</span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 ml-1 px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-[10px] font-semibold text-brand-600 dark:text-brand-300">
              <Sparkles size={9} />
              Powered by Gemini
            </span>
          </div>

          {/* Auth CTAs */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onLoginClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#2a2a2e] hover:border-brand-500/50 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-[#1e1e28] transition-all duration-150 cursor-pointer shadow-sm"
            >
              <LogIn size={13} />
              Log In
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onSignupClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-500 hover:bg-brand-400 text-white border border-brand-400/40 transition-all duration-150 shadow-sm shadow-brand-500/30 cursor-pointer"
            >
              <UserPlus size={13} />
              Sign Up Free
            </motion.button>
          </div>
        </div>
      )}

      {/* ── Authenticated Chat Header ── */}
      {!isGuest && (
        <ChatHeader
          activeChatTitle={chat?.title || 'AltBrain Chat'}
          isStreaming={isStreaming}
          onToggleMobileSidebar={onToggleMobileSidebar}
          onOpenSystemPrompt={onOpenSystemPrompt}
        />
      )}

      {/* ── Message Scroll Window ── */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-grow overflow-y-auto flex flex-col"
      >
        {hasMessages ? (
          <div className="flex-grow pb-12">
            <MessageList
              messages={displayMessages}
              onRegenerate={onRegenerate}
            />
            {isStreaming && lastMessageIsEmptyModel && <TypingIndicator />}
          </div>
        ) : (
          <WelcomeScreen
            onSelectPrompt={onSendPrompt}
            isGuest={isGuest}
            onSignupClick={onSignupClick}
          />
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useChat } from './context/ChatContext';
import { useAuth } from './context/AuthContext';
import { useGemini } from './hooks/useGemini';
import { useAutoScroll } from './hooks/useAutoScroll';
import { useFirestoreChats } from './hooks/useFirestoreChats';
import { AppShell } from './components/layout/AppShell';
import { Sidebar } from './components/sidebar/Sidebar';
import { GuestSidebar } from './components/sidebar/GuestSidebar';
import { ChatArea } from './components/chat/ChatArea';
import { MessageInput } from './components/input/MessageInput';
import { SettingsModal } from './components/modals/SettingsModal';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { SystemPromptModal } from './components/modals/SystemPromptModal';
import { GuestClearWarningModal } from './components/modals/GuestClearWarningModal';
import { AuthPage } from './pages/AuthPage';
import { AdminPage } from './pages/AdminPage';
import { BrainCircuit } from 'lucide-react';

function App() {
  const { currentUser, loading } = useAuth();
  const { conversations, activeChatId, apiKey, isStreaming, dispatch } = useChat();

  // Dashboard routing
  const [viewMode, setViewMode] = useState('chat'); // 'chat' | 'admin'

  // Firestore listeners
  const { createChat, renameChat, deleteChat, clearAllChats } = useFirestoreChats();
  const { sendMessage, regenerateLastMessage, stopGeneration } = useGemini();

  // UI state
  const [inputMessage, setInputMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSystemPromptOpen, setIsSystemPromptOpen] = useState(false);
  const [chatToDeleteId, setChatToDeleteId] = useState(null);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [isGuestWarningOpen, setIsGuestWarningOpen] = useState(false);
  
  // For auth page overlay
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup'
  const [showAuthPage, setShowAuthPage] = useState(false);

  const activeChat = conversations.find((c) => c.id === activeChatId);

  // Auto-scroll
  const messages = activeChat?.messages || [];
  const { scrollRef, scrollToBottom, handleScroll } = useAutoScroll([
    messages.length,
    messages.length > 0 && messages[messages.length - 1].role === 'model'
      ? messages[messages.length - 1].content.length
      : 0,
  ]);

  // Initial chat setup
  useEffect(() => {
    if (loading) return;

    if (currentUser) {
      if (conversations.length === 0) {
        createChat();
      } else if (conversations.length > 0 && !activeChatId) {
        dispatch({ type: 'SELECT_CHAT', payload: conversations[0].id });
      }
    } else {
      if (conversations.length === 0) {
        const guestChatId = 'guest-' + crypto.randomUUID();
        dispatch({
          type: 'SET_CONVERSATIONS',
          payload: [{ id: guestChatId, title: 'New Chat', messages: [], createdAt: Date.now(), updatedAt: Date.now() }],
        });
        dispatch({ type: 'SELECT_CHAT', payload: guestChatId });
      }
    }
  }, [currentUser, loading, conversations.length, activeChatId]);

  // Close auth overlay on successful login
  useEffect(() => {
    if (currentUser) setShowAuthPage(false);
  }, [currentUser]);

  // Loading screen
  if (loading) {
    return (
      <div className="h-screen w-screen bg-surface flex flex-col justify-center items-center gap-4 select-none">
        <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 animate-pulse-glow">
          <BrainCircuit size={32} />
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-xs font-semibold text-theme-primary tracking-wide">Initializing AltBrain</span>
          <div className="w-32 h-[3px] bg-surface-border rounded-full overflow-hidden mt-1 relative">
            <div className="h-full bg-brand-500 rounded-full absolute" style={{
              animation: 'shimmer 1.2s infinite ease-in-out',
              left: '-100%',
              width: '50%'
            }} />
          </div>
        </div>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes shimmer {
            0% { left: -100%; width: 50%; }
            50% { width: 70%; }
            100% { left: 100%; width: 50%; }
          }
        `}} />
      </div>
    );
  }

  // Auth Overlay
  if (showAuthPage) {
    return <AuthPage defaultTab={authTab} onClose={() => setShowAuthPage(false)} />;
  }

  // Admin Portal
  if (viewMode === 'admin' && currentUser) {
    return <AdminPage onBackToChat={() => setViewMode('chat')} />;
  }

  // ---- Handlers ----
  const handleSendMessage = (text) => {
    sendMessage(text);
    setInputMessage('');
  };

  const handleSelectPrompt = (promptText) => {
    sendMessage(promptText);
  };

  const handleNewChat = () => {
    if (currentUser) {
      createChat();
      setInputMessage('');
      scrollToBottom();
    } else {
      // Guest: if there are messages, warn first!
      if (activeChat && activeChat.messages && activeChat.messages.length > 0) {
        setIsGuestWarningOpen(true);
      } else {
        dispatch({ type: 'CLEAR_ACTIVE_CHAT' });
        setInputMessage('');
      }
    }
  };

  const handleConfirmGuestClear = () => {
    dispatch({ type: 'CLEAR_ACTIVE_CHAT' });
    setIsGuestWarningOpen(false);
    setInputMessage('');
  };

  const handleDeleteChatConfirm = () => {
    if (chatToDeleteId) {
      if (currentUser) {
        deleteChat(chatToDeleteId);
      } else {
        const remaining = conversations.filter(c => c.id !== chatToDeleteId);
        dispatch({ type: 'SET_CONVERSATIONS', payload: remaining });
        if (activeChatId === chatToDeleteId) {
          dispatch({ type: 'SELECT_CHAT', payload: remaining[0]?.id || null });
        }
      }
      setChatToDeleteId(null);
    }
  };

  const handleClearHistoryConfirm = () => {
    if (currentUser) {
      clearAllChats();
    } else {
      dispatch({ type: 'CLEAR_ALL_LOCAL' });
    }
    setIsConfirmClearOpen(false);
  };

  const handleSaveApiKey = (newKey) => {
    dispatch({ type: 'SET_API_KEY', payload: newKey });
  };

  return (
    <>
      <AppShell
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        sidebar={
          currentUser ? (
            <Sidebar
              conversations={conversations}
              activeChatId={activeChatId}
              onSelect={(id) => dispatch({ type: 'SELECT_CHAT', payload: id })}
              onRename={renameChat}
              onDelete={(id) => setChatToDeleteId(id)}
              onNewChat={handleNewChat}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenSystemPrompt={() => setIsSystemPromptOpen(true)}
              onCloseMobileSidebar={() => setIsSidebarOpen(false)}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />
          ) : (
            <GuestSidebar
              onNewChat={handleNewChat}
              onLoginClick={() => { setAuthTab('login'); setShowAuthPage(true); setIsSidebarOpen(false); }}
              onSignupClick={() => { setAuthTab('signup'); setShowAuthPage(true); setIsSidebarOpen(false); }}
              onCloseMobile={() => setIsSidebarOpen(false)}
            />
          )
        }
      >
        {/* Chat window */}
        <ChatArea
          chat={activeChat}
          isStreaming={isStreaming}
          onSendPrompt={handleSelectPrompt}
          onRegenerate={regenerateLastMessage}
          onToggleMobileSidebar={() => setIsSidebarOpen(true)}
          onOpenSystemPrompt={() => setIsSystemPromptOpen(true)}
          scrollRef={scrollRef}
          onScroll={handleScroll}
          isGuest={!currentUser}
          onLoginClick={() => { setAuthTab('login'); setShowAuthPage(true); }}
          onSignupClick={() => { setAuthTab('signup'); setShowAuthPage(true); }}
        />

        {/* Input box */}
        <MessageInput
          value={inputMessage}
          onChange={setInputMessage}
          onSubmit={handleSendMessage}
          isStreaming={isStreaming}
          onStop={stopGeneration}
          isGuest={!currentUser}
          onSignupClick={() => { setAuthTab('signup'); setShowAuthPage(true); }}
        />
      </AppShell>

      {/* Settings Modal */}
      {currentUser && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          currentApiKey={apiKey}
          onSaveKey={handleSaveApiKey}
          onClearHistory={() => setIsConfirmClearOpen(true)}
        />
      )}

      {/* System Prompt Modal */}
      {currentUser && (
        <SystemPromptModal
          isOpen={isSystemPromptOpen}
          onClose={() => setIsSystemPromptOpen(false)}
        />
      )}

      {/* Guest Clear Warning Modal */}
      <GuestClearWarningModal
        isOpen={isGuestWarningOpen}
        onCancel={() => setIsGuestWarningOpen(false)}
        onConfirmClear={handleConfirmGuestClear}
        onLoginToSave={() => {
          setIsGuestWarningOpen(false);
          setAuthTab('login');
          setShowAuthPage(true);
        }}
      />

      {/* Delete Chat Confirmation */}
      <ConfirmModal
        isOpen={!!chatToDeleteId}
        title="Delete Conversation"
        message="Are you sure you want to delete this conversation? This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleDeleteChatConfirm}
        onCancel={() => setChatToDeleteId(null)}
        type="danger"
      />

      {/* Clear All History Confirmation */}
      <ConfirmModal
        isOpen={isConfirmClearOpen}
        title="Clear All Chat History"
        message="Are you sure you want to clear all conversation history? All saved chats will be permanently deleted."
        confirmText="Clear All"
        onConfirm={handleClearHistoryConfirm}
        onCancel={() => setIsConfirmClearOpen(false)}
        type="danger"
      />
    </>
  );
}

export default App;

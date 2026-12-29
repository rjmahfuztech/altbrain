import React, { createContext, useContext, useReducer, useEffect } from 'react';

const ChatContext = createContext();

const getInitialApiKey = () => {
  const savedKey = localStorage.getItem('altbrain_api_key');
  if (savedKey !== null) return savedKey;
  return import.meta.env.VITE_GEMINI_API_KEY || '';
};

const initialState = {
  conversations: [], // Loaded from Firestore
  activeChatId: localStorage.getItem('altbrain_active_chat_id') || null,
  apiKey: getInitialApiKey(),
  selectedModel: localStorage.getItem('altbrain_selected_model') || 'gemini-1.5-flash',
  systemPrompt: localStorage.getItem('altbrain_system_prompt') || '',
  isStreaming: false,
};

function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_API_KEY':
      localStorage.setItem('altbrain_api_key', action.payload);
      return { ...state, apiKey: action.payload };

    case 'SET_MODEL':
      localStorage.setItem('altbrain_selected_model', action.payload);
      return { ...state, selectedModel: action.payload };

    case 'SET_SYSTEM_PROMPT':
      localStorage.setItem('altbrain_system_prompt', action.payload);
      return { ...state, systemPrompt: action.payload };

    case 'SET_CONVERSATIONS': {
      // Retain messages of conversations that are already loaded in memory
      const updatedConversations = action.payload.map(incomingChat => {
        const existingChat = state.conversations.find(c => c.id === incomingChat.id);
        return {
          ...incomingChat,
          messages: existingChat ? existingChat.messages : []
        };
      });

      // If activeChatId is not valid anymore, set it to the first conversation
      let nextActiveId = state.activeChatId;
      if (nextActiveId && !updatedConversations.some(c => c.id === nextActiveId)) {
        nextActiveId = updatedConversations.length > 0 ? updatedConversations[0].id : null;
        if (nextActiveId) {
          localStorage.setItem('altbrain_active_chat_id', nextActiveId);
        } else {
          localStorage.removeItem('altbrain_active_chat_id');
        }
      }

      return {
        ...state,
        conversations: updatedConversations,
        activeChatId: nextActiveId,
      };
    }

    case 'SET_ACTIVE_MESSAGES': {
      const { chatId, messages } = action.payload;
      // CRITICAL: If we are actively streaming, do not overwrite the messages with DB snapshots 
      // to avoid interrupting the local real-time typewriter visual effect.
      if (state.isStreaming && state.activeChatId === chatId) {
        return state;
      }

      const updatedConversations = state.conversations.map(chat =>
        chat.id === chatId ? { ...chat, messages } : chat
      );
      return { ...state, conversations: updatedConversations };
    }

    case 'SELECT_CHAT':
      localStorage.setItem('altbrain_active_chat_id', action.payload);
      return { ...state, activeChatId: action.payload };

    case 'DELETE_CHAT_LOCAL': {
      const chatToDelete = action.payload;
      let nextActiveId = state.activeChatId;
      if (state.activeChatId === chatToDelete) {
        const remaining = state.conversations.filter(c => c.id !== chatToDelete);
        nextActiveId = remaining.length > 0 ? remaining[0].id : null;
        if (nextActiveId) {
          localStorage.setItem('altbrain_active_chat_id', nextActiveId);
        } else {
          localStorage.removeItem('altbrain_active_chat_id');
        }
      }
      return { ...state, activeChatId: nextActiveId };
    }

    case 'CLEAR_ACTIVE_CHAT': {
      // Clears messages of the active chat in place (guest "New Chat" = fresh start)
      const updatedConversations = state.conversations.map((chat) =>
        chat.id === state.activeChatId
          ? { ...chat, messages: [], title: 'New Chat', updatedAt: Date.now() }
          : chat
      );
      return { ...state, conversations: updatedConversations };
    }

    case 'CLEAR_ALL_LOCAL':
      localStorage.removeItem('altbrain_active_chat_id');
      return {
        ...state,
        conversations: [],
        activeChatId: null,
      };

    case 'SET_STREAMING':
      return { ...state, isStreaming: action.payload };

    // --- LOCAL STREAMING UTILITIES ---
    // These allow local state to hold immediate edits while a stream is in progress
    case 'ADD_MESSAGE': {
      const { chatId, message } = action.payload;
      const updatedConversations = state.conversations.map((chat) => {
        if (chat.id === chatId) {
          return {
            ...chat,
            messages: [...chat.messages, message],
          };
        }
        return chat;
      });
      return { ...state, conversations: updatedConversations };
    }

    case 'UPDATE_LAST_MESSAGE': {
      const { chatId, content } = action.payload;
      const updatedConversations = state.conversations.map((chat) => {
        if (chat.id === chatId) {
          const messages = [...chat.messages];
          if (messages.length > 0) {
            messages[messages.length - 1] = {
              ...messages[messages.length - 1],
              content: messages[messages.length - 1].content + content,
            };
          }
          return { ...chat, messages };
        }
        return chat;
      });
      return { ...state, conversations: updatedConversations };
    }

    case 'REGENERATE_LAST': {
      const { chatId } = action.payload;
      const updatedConversations = state.conversations.map((chat) => {
        if (chat.id === chatId) {
          const messages = [...chat.messages];
          if (messages.length > 0 && messages[messages.length - 1].role === 'model') {
            messages.pop();
          }
          return { ...chat, messages };
        }
        return chat;
      });
      return { ...state, conversations: updatedConversations };
    }

    default:
      return state;
  }
}

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  return (
    <ChatContext.Provider value={{ ...state, dispatch }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

import { useRef } from 'react';
import { doc, deleteDoc, setDoc, collection, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { streamGemini } from '../utils/gemini';

export function useGemini() {
  const { currentUser } = useAuth();
  const { apiKey, activeChatId, conversations, isStreaming, selectedModel, systemPrompt, dispatch } = useChat();
  const { showToast } = useToast();
  const abortControllerRef = useRef(null);

  const activeChat = conversations.find((c) => c.id === activeChatId);

  // Prepend system prompt as a synthetic 'user' message if set
  const buildHistory = (baseHistory) => {
    if (!systemPrompt || !systemPrompt.trim()) return baseHistory;
    return [
      { id: '__system__', role: 'user', content: `[System instruction]: ${systemPrompt.trim()}` },
      { id: '__system_ack__', role: 'model', content: 'Understood. I will follow your instructions.' },
      ...baseHistory,
    ];
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      dispatch({ type: 'SET_STREAMING', payload: false });
    }
  };

  // Helper: writes a message directly to Firestore (no hook dependency)
  const saveMessageToFirestore = async (chatId, message) => {
    if (!currentUser || !chatId) return;
    try {
      const msgRef = doc(
        db,
        'users',
        currentUser.uid,
        'conversations',
        chatId,
        'messages',
        message.id
      );
      await setDoc(msgRef, {
        role: message.role,
        content: message.content,
        timestamp: message.timestamp,
      });

      // Update conversation's updatedAt and auto-title
      const chatRef = doc(db, 'users', currentUser.uid, 'conversations', chatId);
      const updates = { updatedAt: Date.now() };

      // Auto-title from first user message
      const messagesRef = collection(db, 'users', currentUser.uid, 'conversations', chatId, 'messages');
      const snapshot = await getDocs(messagesRef);
      if (snapshot.size === 1 && message.role === 'user') {
        updates.title = message.content.length > 35
          ? message.content.substring(0, 35) + '...'
          : message.content;
      }
      await updateDoc(chatRef, updates);
    } catch (err) {
      console.error('Failed to save message to Firestore:', err);
    }
  };

  const sendMessage = async (content) => {
    if (!content.trim() || isStreaming || !activeChatId) return;
    if (!apiKey) {
      showToast('Please set your Gemini API key in the settings first.', 'error');
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    // Dispatch locally for instant UI render
    dispatch({
      type: 'ADD_MESSAGE',
      payload: { chatId: activeChatId, message: userMessage },
    });

    // Save user message to Firestore in background
    saveMessageToFirestore(activeChatId, userMessage);

    const assistantMessageId = crypto.randomUUID();
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        chatId: activeChatId,
        message: { id: assistantMessageId, role: 'model', content: '', timestamp: Date.now() },
      },
    });

    dispatch({ type: 'SET_STREAMING', payload: true });

    const chatHistory = activeChat ? [...activeChat.messages, userMessage] : [userMessage];
    abortControllerRef.current = new AbortController();
    let accumulatedText = '';

    await streamGemini(
      apiKey,
      buildHistory(chatHistory),
      {
        onChunk: (chunk) => {
          accumulatedText += chunk;
          dispatch({
            type: 'UPDATE_LAST_MESSAGE',
            payload: { chatId: activeChatId, content: chunk },
          });
        },
        onFinish: (usedModel) => {
          // Save completed AI response to Firestore
          saveMessageToFirestore(activeChatId, {
            id: assistantMessageId,
            role: 'model',
            content: accumulatedText,
            timestamp: Date.now(),
          });

          dispatch({ type: 'SET_STREAMING', payload: false });
          if (usedModel && usedModel !== selectedModel) {
            dispatch({ type: 'SET_MODEL', payload: usedModel });
          }
          abortControllerRef.current = null;
        },
        onError: (errorMsg) => {
          showToast(errorMsg, 'error');
          const errContent = `⚠️ Error generating response: ${errorMsg}`;
          saveMessageToFirestore(activeChatId, {
            id: assistantMessageId,
            role: 'model',
            content: errContent,
            timestamp: Date.now(),
          });
          dispatch({ type: 'SET_STREAMING', payload: false });
          abortControllerRef.current = null;
        },
        onModelFallback: (fallbackModel) => {
          const label = fallbackModel.replace('gemini-', 'Gemini ').replace(/-/g, ' ');
          showToast(`⚡ Rate limit hit — switching to ${label}`, 'info');
          dispatch({ type: 'SET_MODEL', payload: fallbackModel });
        },
      },
      abortControllerRef.current.signal,
      selectedModel
    );
  };

  const regenerateLastMessage = async () => {
    if (isStreaming || !activeChat || activeChat.messages.length < 2 || !currentUser) return;
    if (!apiKey) {
      showToast('Please set your Gemini API key first.', 'error');
      return;
    }

    // Delete last model message from Firestore
    const modelMessages = activeChat.messages.filter((m) => m.role === 'model');
    if (modelMessages.length > 0) {
      const lastModelMsg = modelMessages[modelMessages.length - 1];
      try {
        await deleteDoc(doc(db, 'users', currentUser.uid, 'conversations', activeChatId, 'messages', lastModelMsg.id));
      } catch (err) {
        console.error('Error deleting message for regeneration:', err);
      }
    }

    const lastUserIdx = [...activeChat.messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;

    const actualIdx = activeChat.messages.length - 1 - lastUserIdx;
    const historyUpToUser = activeChat.messages.slice(0, actualIdx + 1);

    dispatch({ type: 'REGENERATE_LAST', payload: { chatId: activeChatId } });

    const assistantMessageId = crypto.randomUUID();
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        chatId: activeChatId,
        message: { id: assistantMessageId, role: 'model', content: '', timestamp: Date.now() },
      },
    });

    dispatch({ type: 'SET_STREAMING', payload: true });
    abortControllerRef.current = new AbortController();
    let accumulatedText = '';

    await streamGemini(
      apiKey,
      buildHistory(historyUpToUser),
      {
        onChunk: (chunk) => {
          accumulatedText += chunk;
          dispatch({
            type: 'UPDATE_LAST_MESSAGE',
            payload: { chatId: activeChatId, content: chunk },
          });
        },
        onFinish: (usedModel) => {
          saveMessageToFirestore(activeChatId, {
            id: assistantMessageId,
            role: 'model',
            content: accumulatedText,
            timestamp: Date.now(),
          });

          dispatch({ type: 'SET_STREAMING', payload: false });
          if (usedModel && usedModel !== selectedModel) {
            dispatch({ type: 'SET_MODEL', payload: usedModel });
          }
          abortControllerRef.current = null;
        },
        onError: (errorMsg) => {
          showToast(errorMsg, 'error');
          saveMessageToFirestore(activeChatId, {
            id: assistantMessageId,
            role: 'model',
            content: `⚠️ Error generating response: ${errorMsg}`,
            timestamp: Date.now(),
          });
          dispatch({ type: 'SET_STREAMING', payload: false });
          abortControllerRef.current = null;
        },
        onModelFallback: (fallbackModel) => {
          const label = fallbackModel.replace('gemini-', 'Gemini ').replace(/-/g, ' ');
          showToast(`⚡ Rate limit hit — switching to ${label}`, 'info');
          dispatch({ type: 'SET_MODEL', payload: fallbackModel });
        },
      },
      abortControllerRef.current.signal,
      selectedModel
    );
  };

  return { sendMessage, regenerateLastMessage, stopGeneration, isStreaming };
}

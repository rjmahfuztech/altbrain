import { useEffect } from 'react';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';

export function useFirestoreChats() {
  const { currentUser } = useAuth();
  const { activeChatId, dispatch } = useChat();

  // 1. Listen to all conversations of the user
  useEffect(() => {
    if (!currentUser) return;

    const conversationsRef = collection(db, 'users', currentUser.uid, 'conversations');
    const q = query(conversationsRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const conversationsList = [];
        snapshot.forEach((doc) => {
          conversationsList.push({
            id: doc.id,
            ...doc.data(),
            messages: [], // Will load active chat's messages dynamically
          });
        });
        dispatch({ type: 'SET_CONVERSATIONS', payload: conversationsList });
      },
      (error) => {
        console.error('Error listening to conversations:', error);
      }
    );

    return unsubscribe;
  }, [currentUser, dispatch]);

  // 2. Listen to messages for the active conversation
  useEffect(() => {
    if (!currentUser || !activeChatId) return;

    const messagesRef = collection(
      db,
      'users',
      currentUser.uid,
      'conversations',
      activeChatId,
      'messages'
    );
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const messagesList = [];
        snapshot.forEach((doc) => {
          messagesList.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        dispatch({
          type: 'SET_ACTIVE_MESSAGES',
          payload: { chatId: activeChatId, messages: messagesList },
        });
      },
      (error) => {
        console.error('Error listening to messages:', error);
      }
    );

    return unsubscribe;
  }, [currentUser, activeChatId, dispatch]);

  // Helper actions to write to Firestore
  const createChat = async () => {
    if (!currentUser) return null;
    const chatId = crypto.randomUUID();
    const chatRef = doc(db, 'users', currentUser.uid, 'conversations', chatId);

    const newChatData = {
      id: chatId,
      title: 'New Chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await setDoc(chatRef, newChatData);
    dispatch({ type: 'SELECT_CHAT', payload: chatId });
    return chatId;
  };

  const renameChat = async (chatId, title) => {
    if (!currentUser) return;
    const chatRef = doc(db, 'users', currentUser.uid, 'conversations', chatId);
    await updateDoc(chatRef, {
      title,
      updatedAt: Date.now(),
    });
  };

  const deleteChat = async (chatId) => {
    if (!currentUser) return;
    try {
      // 1. Get and delete all messages in subcollection first
      const messagesRef = collection(db, 'users', currentUser.uid, 'conversations', chatId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);
      
      const batch = writeBatch(db);
      messagesSnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      // 2. Delete parent conversation doc
      const chatRef = doc(db, 'users', currentUser.uid, 'conversations', chatId);
      batch.delete(chatRef);
      
      await batch.commit();
      
      dispatch({ type: 'DELETE_CHAT_LOCAL', payload: chatId });
    } catch (error) {
      console.error('Error deleting chat from Firestore:', error);
    }
  };

  const clearAllChats = async () => {
    if (!currentUser) return;
    try {
      const conversationsRef = collection(db, 'users', currentUser.uid, 'conversations');
      const conversationsSnapshot = await getDocs(conversationsRef);
      
      for (const conversationDoc of conversationsSnapshot.docs) {
        await deleteChat(conversationDoc.id);
      }
      dispatch({ type: 'CLEAR_ALL_LOCAL' });
    } catch (error) {
      console.error('Error clearing chat history:', error);
    }
  };

  const addMessageToFirestore = async (chatId, message) => {
    if (!currentUser) return;
    const msgRef = doc(
      db,
      'users',
      currentUser.uid,
      'conversations',
      chatId,
      'messages',
      message.id
    );

    // Save message doc
    await setDoc(msgRef, {
      role: message.role,
      content: message.content,
      timestamp: message.timestamp,
    });

    // Update parent conversation timestamp & title if it's the first user message
    const chatRef = doc(db, 'users', currentUser.uid, 'conversations', chatId);
    const updates = { updatedAt: Date.now() };
    
    // Auto-title from the first message
    const messagesRef = collection(db, 'users', currentUser.uid, 'conversations', chatId, 'messages');
    const messagesSnapshot = await getDocs(messagesRef);
    
    if (messagesSnapshot.size === 1 && message.role === 'user') {
      updates.title = message.content.length > 30 
        ? message.content.substring(0, 30) + '...' 
        : message.content;
    }

    await updateDoc(chatRef, updates);
  };

  return {
    createChat,
    renameChat,
    deleteChat,
    clearAllChats,
    addMessageToFirestore,
  };
}

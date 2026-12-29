import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState('user');
  const [loading, setLoading] = useState(true);

  // Sync user profile data with Firestore
  const syncUserProfile = async (user) => {
    if (!user) return null;
    const userDocRef = doc(db, 'users', user.uid);
    try {
      const userDoc = await getDoc(userDocRef);
      let role = 'user';

      if (!userDoc.exists()) {
        // Auto-assign admin role to codrmahfuz@gmail.com
        role = user.email?.toLowerCase() === 'codrmahfuz@gmail.com' ? 'admin' : 'user';
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Anonymous User',
          role: role,
          createdAt: Date.now(),
        });
      } else {
        role = userDoc.data().role || 'user';
      }
      setUserRole(role);
      return role;
    } catch (error) {
      console.error('Error syncing user profile in Firestore:', error);
      return 'user';
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await syncUserProfile(user);
      } else {
        setCurrentUser(null);
        setUserRole('user');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signInWithEmail = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const registerWithEmail = async (email, password, displayName) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    
    // Explicitly sync profile on creation
    const userDocRef = doc(db, 'users', userCredential.user.uid);
    const role = email.toLowerCase() === 'codrmahfuz@gmail.com' ? 'admin' : 'user';
    await setDoc(userDocRef, {
      uid: userCredential.user.uid,
      email,
      displayName,
      role,
      createdAt: Date.now(),
    });
    
    setUserRole(role);
    setCurrentUser(userCredential.user);
    return userCredential;
  };

  const signInWithGoogle = async () => {
    const userCredential = await signInWithPopup(auth, googleProvider);
    await syncUserProfile(userCredential.user);
    return userCredential;
  };

  const logout = () => {
    return signOut(auth);
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const value = {
    currentUser,
    userRole,
    isAdmin: userRole === 'admin',
    loading,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    logout,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

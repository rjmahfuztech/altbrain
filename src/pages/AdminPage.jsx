import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { db } from '../firebase';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { Shield, Users, MessageSquare, Trash2, ShieldAlert, ArrowLeft, RefreshCw } from 'lucide-react';
import { ConfirmModal } from '../components/modals/ConfirmModal';

export function AdminPage({ onBackToChat }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalUsers: 0, totalChats: 0 });
  const { showToast } = useToast();
  const { isDark } = useTheme();

  // Modal control states
  const [userToClear, setUserToClear] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const usersRef = collection(db, 'users');
      const usersSnapshot = await getDocs(usersRef);
      const tempUsers = [];
      let totalChatsCount = 0;

      for (const userDoc of usersSnapshot.docs) {
        const uData = userDoc.data();
        
        // Fetch conversations subcollection size
        const convRef = collection(db, 'users', userDoc.id, 'conversations');
        const convSnapshot = await getDocs(convRef);
        const conversationsCount = convSnapshot.size;
        totalChatsCount += conversationsCount;

        tempUsers.push({
          id: userDoc.id,
          ...uData,
          conversationsCount,
        });
      }

      setUsers(tempUsers);
      setStats({
        totalUsers: tempUsers.length,
        totalChats: totalChatsCount,
      });
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      showToast('Failed to fetch admin data. Check Firestore rules.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleClearChats = async () => {
    if (!userToClear) return;
    try {
      const { id, displayName } = userToClear;
      const convRef = collection(db, 'users', id, 'conversations');
      const convSnapshot = await getDocs(convRef);

      for (const conversationDoc of convSnapshot.docs) {
        // Delete messages subcollection
        const msgRef = collection(db, 'users', id, 'conversations', conversationDoc.id, 'messages');
        const msgSnapshot = await getDocs(msgRef);
        const batch = writeBatch(db);
        msgSnapshot.forEach((mDoc) => {
          batch.delete(mDoc.ref);
        });
        batch.delete(conversationDoc.ref);
        await batch.commit();
      }

      showToast(`Cleared all chats for ${displayName || 'user'}`, 'success');
      fetchAdminData(); // Refresh list
    } catch (err) {
      console.error('Error clearing user chats:', err);
      showToast('Failed to clear user chats.', 'error');
    } finally {
      setUserToClear(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      const { id, displayName, email } = userToDelete;

      if (email?.toLowerCase() === 'codrmahfuz@gmail.com') {
        showToast('You cannot delete the primary admin account!', 'error');
        setUserToDelete(null);
        return;
      }

      // First clear their conversations subcollection
      const convRef = collection(db, 'users', id, 'conversations');
      const convSnapshot = await getDocs(convRef);
      for (const conversationDoc of convSnapshot.docs) {
        const msgRef = collection(db, 'users', id, 'conversations', conversationDoc.id, 'messages');
        const msgSnapshot = await getDocs(msgRef);
        const batch = writeBatch(db);
        msgSnapshot.forEach((mDoc) => batch.delete(mDoc.ref));
        batch.delete(conversationDoc.ref);
        await batch.commit();
      }

      // Then delete the main user document in Firestore
      await deleteDoc(doc(db, 'users', id));
      
      showToast(`User ${displayName || 'user'} deleted successfully`, 'success');
      fetchAdminData();
    } catch (err) {
      console.error('Error deleting user:', err);
      showToast('Failed to delete user document.', 'error');
    } finally {
      setUserToDelete(null);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-[#0a0a0c] overflow-y-auto p-4 sm:p-8 select-none">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-rose-950/20 border border-rose-500/20 text-rose-400 rounded-xl">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              AltBrain Admin Portal
            </h1>
            <p className="text-[10px] text-surface-muted mt-0.5">Control panel for database records and multi-user configurations</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={fetchAdminData}
            disabled={loading}
            className="p-2 text-surface-muted hover:text-white bg-surface border border-surface-border rounded-xl transition-colors cursor-pointer"
            title="Refresh statistics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          
          <button
            onClick={onBackToChat}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-300 hover:text-white bg-surface border border-surface-border hover:bg-surface-border rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft size={12} />
            Back to Chat
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-[#121214] border border-surface-border p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-900/30 border border-brand-500/20 text-brand-300 rounded-2xl">
            <Users size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-surface-muted">Total Registered Users</span>
            <span className="text-2xl font-bold text-white mt-1">{stats.totalUsers}</span>
          </div>
        </div>

        <div className="bg-[#121214] border border-surface-border p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-indigo-900/30 border border-indigo-500/20 text-indigo-300 rounded-2xl">
            <MessageSquare size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-surface-muted">Total Conversations Created</span>
            <span className="text-2xl font-bold text-white mt-1">{stats.totalChats}</span>
          </div>
        </div>
      </div>

      {/* Users Management Database Panel */}
      <div className="bg-[#121214] border border-surface-border rounded-2xl overflow-hidden shadow-lg flex-grow flex flex-col min-h-[400px]">
        <div className="p-4 border-b border-surface-border bg-surface-card/60">
          <h2 className="text-xs font-bold text-gray-300 uppercase tracking-wider">User Database List</h2>
        </div>

        <div className="flex-grow overflow-x-auto">
          {loading ? (
            <div className="h-full flex items-center justify-center p-12">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-brand-500/30 border-t-brand-400 rounded-full animate-spin" />
                <span className="text-xs text-surface-muted">Fetching user directory...</span>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-xs text-surface-muted">
              No registered user records found.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs select-text">
              <thead>
                <tr className="border-b border-surface-border text-surface-muted uppercase font-bold text-[9px] tracking-wider bg-surface-card/30">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-center">Chats</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-surface-card/25 transition-colors">
                    <td className="p-4 font-semibold text-white">{user.displayName || 'No Name'}</td>
                    <td className="p-4 text-gray-300">{user.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] border ${
                        user.role === 'admin' 
                          ? 'bg-rose-950/40 border-rose-500/30 text-rose-300' 
                          : 'bg-surface border-surface-border text-gray-400'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4 text-surface-muted">{formatDate(user.createdAt)}</td>
                    <td className="p-4 text-center font-bold text-brand-300">{user.conversationsCount}</td>
                    <td className="p-4 text-right flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      
                      {/* Clear history action */}
                      <button
                        onClick={() => setUserToClear(user)}
                        disabled={user.conversationsCount === 0}
                        className={`px-3 py-1.5 rounded-xl border text-[10px] font-semibold transition-all active:scale-95 cursor-pointer ${
                          user.conversationsCount > 0
                            ? 'bg-surface border-surface-border hover:bg-surface-border text-gray-300'
                            : 'opacity-40 cursor-not-allowed text-surface-muted border-surface-border'
                        }`}
                        title="Delete user conversations"
                      >
                        Clear Chats
                      </button>

                      {/* Delete account doc */}
                      <button
                        onClick={() => setUserToDelete(user)}
                        disabled={user.email?.toLowerCase() === 'codrmahfuz@gmail.com'}
                        className={`p-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                          user.email?.toLowerCase() === 'codrmahfuz@gmail.com'
                            ? 'opacity-40 cursor-not-allowed border-surface-border text-surface-muted'
                            : 'bg-rose-950/20 border-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white hover:border-rose-600'
                        }`}
                        title="Permanently remove user document"
                      >
                        <Trash2 size={12} />
                      </button>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={!!userToClear}
        title="Clear Conversations"
        message={`Are you sure you want to delete all chats for ${userToClear?.displayName || 'this user'}? This will wipe out their entire history.`}
        confirmText="Wipe History"
        onConfirm={handleClearChats}
        onCancel={() => setUserToClear(null)}
        type="danger"
      />

      <ConfirmModal
        isOpen={!!userToDelete}
        title="Delete User Record"
        message={`Are you sure you want to permanently delete the profile card of ${userToDelete?.displayName || 'this user'}? This action is irreversible.`}
        confirmText="Delete Profile"
        onConfirm={handleDeleteUser}
        onCancel={() => setUserToDelete(null)}
        type="danger"
      />

    </div>
  );
}

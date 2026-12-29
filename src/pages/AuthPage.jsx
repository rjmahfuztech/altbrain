import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, X, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { GoogleButton } from '../components/auth/GoogleButton';

export function AuthPage({ defaultTab = 'login', onClose }) {
  const [isLogin, setIsLogin] = useState(defaultTab === 'login');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { signInWithEmail, registerWithEmail, signInWithGoogle, resetPassword } = useAuth();
  const { showToast } = useToast();

  const handleAuthError = (err) => {
    console.error('Authentication Error:', err);
    let msg = 'Authentication failed. Please try again.';
    if (err.code === 'auth/user-not-found') msg = 'No account found with this email.';
    else if (err.code === 'auth/wrong-password') msg = 'Incorrect password.';
    else if (err.code === 'auth/email-already-in-use') msg = 'An account already exists with this email.';
    else if (err.code === 'auth/invalid-credential') msg = 'Invalid email or password.';
    else if (err.message) msg = err.message;
    setError(msg);
    showToast(msg, 'error');
  };

  const handleSignIn = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      await signInWithEmail(email, password);
      showToast('Welcome back to AltBrain!', 'success');
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (email, password, name) => {
    setLoading(true);
    setError('');
    try {
      await registerWithEmail(email, password, name);
      showToast('Account created successfully!', 'success');
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      showToast('Logged in successfully with Google!', 'success');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        handleAuthError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setLoading(true);
    setError('');
    try {
      await resetPassword(forgotEmail.trim());
      showToast('Password reset link sent to your email!', 'success');
      setIsForgotPassword(false);
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-screen bg-slate-50 dark:bg-[#070709] flex flex-col justify-center items-center p-4 relative overflow-hidden select-none transition-colors duration-200">
      
      {/* Background Ambient Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-brand-500/10 blur-[120px] -top-32 -left-32 animate-pulse-glow" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] -bottom-32 -right-32 animate-pulse-glow" />

      {/* Back to Chat button (guest overlay mode) */}
      {onClose && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onClose}
          className="absolute top-5 left-5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer z-20"
        >
          <ArrowLeft size={14} />
          Back to Chat
        </motion.button>
      )}

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="w-full max-w-md bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#2a2a2e] rounded-3xl overflow-hidden p-6 sm:p-8 shadow-2xl relative z-10"
      >
        {/* Header Wordmark & Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center text-white mb-3 shadow-lg shadow-brand-500/20">
            <BrainCircuit size={28} />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-none">
            {isForgotPassword
              ? 'Reset Password'
              : isLogin
              ? 'Sign in to AltBrain'
              : 'Create your account'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-[280px] leading-normal">
            {isForgotPassword
              ? 'Enter your email to receive a password reset link.'
              : 'Access your persistent chat history and AI models.'}
          </p>
        </div>

        {/* Auth Forms Toggle */}
        <AnimatePresence mode="wait">
          {isForgotPassword ? (
            <motion.form
              key="forgot"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleResetPassword}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email Address
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={loading}
                  className="w-full bg-slate-100 dark:bg-[#1e1e28] border border-slate-200 dark:border-[#2a2a2e] rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-gray-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500 select-text"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/10 p-3 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !forgotEmail.trim()}
                className="w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setError('');
                }}
                disabled={loading}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-center font-medium mt-1 cursor-pointer"
              >
                Back to Sign In
              </button>
            </motion.form>
          ) : (
            <motion.div
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {isLogin ? (
                <LoginForm
                  onSubmit={handleSignIn}
                  loading={loading}
                  error={error}
                  onForgotPassword={() => {
                    setIsForgotPassword(true);
                    setError('');
                  }}
                />
              ) : (
                <RegisterForm onSubmit={handleSignUp} loading={loading} error={error} />
              )}

              {/* Dividers */}
              <div className="flex items-center gap-3 my-5">
                <div className="h-[1px] bg-slate-200 dark:bg-[#2a2a2e] flex-grow" />
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 select-none">Or connect with</span>
                <div className="h-[1px] bg-slate-200 dark:bg-[#2a2a2e] flex-grow" />
              </div>

              {/* Google Button */}
              <GoogleButton onClick={handleGoogleSignIn} disabled={loading} />

              {/* Toggle Footer */}
              <div className="text-center mt-6 text-xs text-slate-500 dark:text-slate-400">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                  }}
                  disabled={loading}
                  className="font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-500 dark:hover:text-brand-300 hover:underline cursor-pointer"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}

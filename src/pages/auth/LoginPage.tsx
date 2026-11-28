import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, HardDrive, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractFirebaseErrorCode, isValidEmail, mapFirebaseAuthError } from '../../utils/validation';

export function LoginPage() {
  const { loginWithEmail, loginWithGoogle, setAuthScreen, enterLocalMode } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password, rememberMe);
    } catch (err) {
      setError(mapFirebaseAuthError(extractFirebaseErrorCode(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(mapFirebaseAuthError(extractFirebaseErrorCode(err)));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
        <p className="text-sm text-slate-400 mt-1">
          Sign in to access your personal MONIFY dashboard
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-3 text-xs text-[#FDA4AF] leading-relaxed"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <button
              type="button"
              onClick={() => setAuthScreen('forgot-password')}
              className="text-xs font-medium text-[#22D3EE] hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-600 bg-[#17243A] text-[#7957FF] focus:ring-[#7957FF]"
            />
            <span>Remember me on this device</span>
          </label>
        </div>

        <motion.button
          type="submit"
          disabled={loading || googleLoading}
          whileTap={{ scale: 0.99 }}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-800" />
        <span className="mx-3 text-xs text-slate-500">or</span>
        <div className="flex-grow border-t border-slate-800" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading || googleLoading}
        className="w-full py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#17243A]/80 hover:bg-[#17243A] text-sm font-semibold text-slate-100 transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
      >
        {googleLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.4 1.8 14.9 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <button
        type="button"
        onClick={enterLocalMode}
        disabled={loading || googleLoading}
        className="w-full py-2.5 px-4 rounded-xl border border-slate-700/60 bg-slate-900/50 hover:bg-[#17243A]/70 text-xs font-semibold text-slate-300 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
      >
        <HardDrive size={15} className="text-[#22D3EE]" />
        <span>Continue in Offline / Local Mode</span>
      </button>

      <p className="text-center text-xs text-slate-400">
        New to MONIFY?{' '}
        <button
          type="button"
          onClick={() => setAuthScreen('register')}
          className="font-semibold text-[#22D3EE] hover:underline cursor-pointer"
        >
          Create a free account
        </button>
      </p>
    </motion.div>
  );
}

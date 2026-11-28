import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractFirebaseErrorCode, isValidEmail, mapFirebaseAuthError } from '../../utils/validation';

export function ForgotPasswordPage() {
  const { sendPasswordReset, setAuthScreen } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(mapFirebaseAuthError(extractFirebaseErrorCode(err)));
    } finally {
      setLoading(false);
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
        <button
          type="button"
          onClick={() => setAuthScreen('login')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-4 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Sign In</span>
        </button>
        <h2 className="text-2xl font-bold text-white tracking-tight">Reset your password</h2>
        <p className="text-sm text-slate-400 mt-1">
          Enter your registered email and we will send you a password reset link.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-3 text-xs text-[#FDA4AF]"
        >
          {error}
        </div>
      )}

      {sent ? (
        <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-4 space-y-3">
          <div className="flex items-center gap-2 text-[#22C55E] text-sm font-semibold">
            <CheckCircle2 size={18} />
            <span>Reset email sent</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Check your inbox for <span className="font-semibold text-white">{email}</span> and follow the link to choose a new password.
          </p>
          <button
            type="button"
            onClick={() => setAuthScreen('login')}
            className="text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
          >
            Return to login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Sending reset link...</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>
        </form>
      )}
    </motion.div>
  );
}

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  evaluatePasswordStrength,
  extractFirebaseErrorCode,
  isValidEmail,
  mapFirebaseAuthError,
} from '../../utils/validation';

export function RegisterPage() {
  const { registerWithEmail, setAuthScreen } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const strengthColor =
    strength.score >= 4
      ? '#22C55E'
      : strength.score === 3
      ? '#22D3EE'
      : strength.score === 2
      ? '#F59E0B'
      : '#F43F5E';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || name.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (strength.score < 2) {
      setError('Password is too weak. Include at least one number, uppercase letter, or symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Accept the Terms and Conditions to create your account.');
      return;
    }

    setLoading(true);
    try {
      await registerWithEmail(name, email, password);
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
      className="space-y-5"
    >
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Create your account</h2>
        <p className="text-sm text-slate-400 mt-1">
          Start tracking income, budgets, and savings privately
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

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-medium text-slate-300 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <User
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="reg-email"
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
          <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {password.length > 0 && (
            <div className="mt-2 space-y-1.5" aria-live="polite">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className="h-1.5 rounded-full bg-slate-800 overflow-hidden"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: strength.score >= step ? '100%' : '0%' }}
                      transition={{ duration: 0.2 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: strengthColor }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span style={{ color: strengthColor }} className="font-semibold">
                  Password strength: {strength.label}
                </span>
                <span className="text-slate-400 flex items-center gap-2">
                  <span className={strength.checks.minLength ? 'text-[#22C55E]' : ''}>
                    8+ chars
                  </span>
                  <span className={strength.checks.hasNumber ? 'text-[#22C55E]' : ''}>
                    Number
                  </span>
                  <span className={strength.checks.hasMixedCase ? 'text-[#22C55E]' : ''}>
                    Aa
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-300 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-700/80 bg-[#17243A] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {confirmPassword.length > 0 && confirmPassword === password && (
            <p className="text-[11px] text-[#22C55E] mt-1 inline-flex items-center gap-1">
              <Check size={12} />
              <span>Passwords match</span>
            </p>
          )}
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-[#17243A] text-[#7957FF] focus:ring-[#7957FF]"
          />
          <span className="leading-relaxed">
            I agree to the MONIFY Terms of Service and Privacy Policy for personal financial tracking.
          </span>
        </label>

        <motion.button
          type="submit"
          disabled={loading}
          whileTap={{ scale: 0.99 }}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>
      </form>

      <p className="text-center text-xs text-slate-400">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => setAuthScreen('login')}
          className="font-semibold text-[#22D3EE] hover:underline cursor-pointer"
        >
          Sign in
        </button>
      </p>
    </motion.div>
  );
}

import React, { useEffect, useState } from 'react';
import { BadgeCheck, KeyRound, MailCheck, ShieldAlert, UserCircle, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import { isValidEmail } from '../utils/validation';

export function ProfilePage() {
  const { user, sendPasswordReset } = useAuth();
  const { state, summary, updateProfile, setOpeningBalance, pushToast } = useFinance();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [role, setRole] = useState(state.profile.role);
  const [openingInput, setOpeningInput] = useState(String(state.openingBalance ?? 0));
  const [profileError, setProfileError] = useState<string | null>(null);
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [resetSending, setResetSending] = useState(false);

  useEffect(() => {
    setName(state.profile.name);
    setEmail(state.profile.email);
    setRole(state.profile.role);
  }, [state.profile]);

  useEffect(() => {
    setOpeningInput(String(state.openingBalance ?? 0));
  }, [state.openingBalance]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!isValidEmail(email)) {
      setProfileError('Enter a valid email address.');
      return;
    }
    setProfileError(null);
    await updateProfile({
      ...state.profile,
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Personal Account',
    });
  };

  const handleOpeningBalanceSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(openingInput);
    if (!openingInput.trim() || Number.isNaN(numeric) || !Number.isFinite(numeric)) {
      setBalanceError('Enter a valid numeric opening balance.');
      return;
    }
    setBalanceError(null);
    await setOpeningBalance(numeric);
  };

  const handlePasswordReset = async () => {
    const targetEmail = user?.email || state.profile.email;
    if (!targetEmail) return;
    setResetSending(true);
    try {
      await sendPasswordReset(targetEmail);
      pushToast({
        title: 'Password reset email sent',
        description: `Check ${targetEmail} for reset instructions.`,
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'Unable to send reset email',
        description: 'Verify your email sign-in provider is enabled in Firebase Console.',
        variant: 'error',
      });
    } finally {
      setResetSending(false);
    }
  };

  const initials = state.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
          Account Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your identity details, opening balance, and account security
        </p>
      </div>

      {/* Identity Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {state.profile.avatarUrl ? (
            <img
              src={state.profile.avatarUrl}
              alt={state.profile.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#7957FF] to-[#22D3EE] flex items-center justify-center text-xl font-bold text-white shrink-0">
              {initials || <UserCircle size={28} />}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
              {state.profile.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {state.profile.email || user?.email}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#7957FF]/15 text-[#7957FF] dark:text-[#A78BFA]">
                <BadgeCheck size={12} />
                <span>{state.profile.role}</span>
              </span>
              {user?.emailVerified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#22C55E]/15 text-[#22C55E]">
                  <MailCheck size={12} />
                  <span>Verified Email</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-500">
                  <ShieldAlert size={12} />
                  <span>Email Unverified</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right font-mono-tabular">
          <p className="text-xs text-slate-500 dark:text-slate-400">Net Current Balance</p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
            {formatCurrency(summary.totalBalance, state.currency)}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 mb-4">
            Personal Details
          </h2>
          <form onSubmit={handleProfileSave} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Display Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Account Label
              </label>
              <input
                id="profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>

            {profileError && (
              <p role="alert" className="text-xs text-[#F43F5E] font-medium">
                {profileError}
              </p>
            )}

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#7957FF] to-[#3985FF] hover:opacity-95 transition-opacity cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        </section>

        {/* Opening Balance & Security */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6">
            <div className="flex items-center gap-2.5 mb-2">
              <Wallet size={18} className="text-[#22D3EE]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Opening Balance
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Your total balance is calculated as Opening Balance + Total Income − Total Expenses.
            </p>
            <form onSubmit={handleOpeningBalanceSave} noValidate className="space-y-3">
              <div>
                <label
                  htmlFor="profile-opening-balance"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Starting Cash / Bank Balance ({state.currency})
                </label>
                <input
                  id="profile-opening-balance"
                  type="number"
                  step="any"
                  value={openingInput}
                  onChange={(e) => {
                    setOpeningInput(e.target.value);
                    if (balanceError) setBalanceError(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                />
                {balanceError && (
                  <p role="alert" className="text-xs text-[#F43F5E] mt-1 font-medium">
                    {balanceError}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7957FF] hover:opacity-95 transition-opacity cursor-pointer"
              >
                Update Opening Balance
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <KeyRound size={18} className="text-[#7957FF]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Password &amp; Security
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Send a secure Firebase password reset link to{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {user?.email || state.profile.email}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={() => void handlePasswordReset()}
              disabled={resetSending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <KeyRound size={14} />
              <span>{resetSending ? 'Sending...' : 'Send Password Reset Email'}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

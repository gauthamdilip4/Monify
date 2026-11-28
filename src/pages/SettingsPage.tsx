import React, { useEffect, useState } from 'react';
import { Download, FileText, LogOut, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import type { CurrencyCode } from '../types/finance';
import { CURRENCY_CONFIG } from '../utils/formatters';
import { ConfirmDialog } from '../components/modals/ConfirmDialog';

export function SettingsPage() {
  const { logout } = useAuth();
  const {
    state,
    storageMode,
    setCurrency,
    setTheme,
    updateProfile,
    exportTransactionsCsv,
    downloadMonthlyReport,
    resetDemoData,
    clearAllData,
  } = useFinance();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [role, setRole] = useState(state.profile.role);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setName(state.profile.name);
    setEmail(state.profile.email);
    setRole(state.profile.role);
  }, [state.profile]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setProfileError('Name and email address are required.');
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

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Settings &amp; Preferences
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your account profile, display currency, appearance, and financial exports
          </p>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2C] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#F43F5E] hover:border-[#F43F5E]/40 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Profile Settings */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 mb-4">
          Profile Settings
        </h2>
        <form onSubmit={handleProfileSave} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </div>
          </div>

          <div className="max-w-sm">
            <label
              htmlFor="settings-role"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Account Label
            </label>
            <input
              id="settings-role"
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

      {/* Currency & Theme */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 mb-1">
            Display Currency
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Choose the currency symbol and number formatting used across dashboards
          </p>
          <label htmlFor="currency-select" className="sr-only">
            Currency
          </label>
          <select
            id="currency-select"
            value={state.currency}
            onChange={(e) => void setCurrency(e.target.value as CurrencyCode)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
          >
            {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {code} — {CURRENCY_CONFIG[code].label}
              </option>
            ))}
          </select>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 mb-1">
            Theme Preference
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Switch between dark navy fintech surface and crisp light mode
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void setTheme('dark')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                state.theme === 'dark'
                  ? 'border-[#7957FF] bg-[#7957FF]/15 text-[#7957FF] dark:text-slate-50'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon size={16} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => void setTheme('light')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                state.theme === 'light'
                  ? 'border-[#7957FF] bg-[#7957FF]/10 text-[#7957FF]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun size={16} />
              <span>Light</span>
            </button>
          </div>
        </section>
      </div>

      {/* Exports & Data Management */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111A2C] p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Data &amp; Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {storageMode === 'local'
              ? 'Your records are currently stored locally in browser localStorage.'
              : storageMode === 'offline-fallback'
              ? 'Offline fallback active — changes are cached in browser localStorage until cloud sync resumes.'
              : 'Your records are securely isolated to your authenticated Firebase Firestore account.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => exportTransactionsCsv()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-800 dark:text-slate-100 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download size={16} />
            <span>Export Transactions CSV</span>
          </button>

          <button
            type="button"
            onClick={() => downloadMonthlyReport()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-800 dark:text-slate-100 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <FileText size={16} />
            <span>Download Monthly Report</span>
          </button>

          <button
            type="button"
            onClick={() => void resetDemoData()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#17243A] text-slate-800 dark:text-slate-100 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw size={16} />
            <span>Load Sample Portfolio</span>
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Clear All Personal Records
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Remove all transactions, budgets, and savings goals from your account.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#F43F5E]/40 text-[#F43F5E] hover:bg-[#F43F5E]/10 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={confirmClear}
        title="Clear all personal financial records?"
        description="This will permanently delete all transactions, budgets, and savings goals from your account. This action cannot be undone."
        confirmLabel="Clear All Data"
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          await clearAllData();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}

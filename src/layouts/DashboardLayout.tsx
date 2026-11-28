import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  BarChart3,
  CloudOff,
  HardDrive,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  RefreshCw,
  Settings,
  Target,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import type { NavPage } from '../types/finance';
import { DashboardSkeleton } from '../components/ui/DashboardSkeleton';
import { Header, UserAvatar } from '../components/layout/Header';
import { BottomTabBar } from '../components/layout/BottomTabBar';

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRight size={18} /> },
  { id: 'budgets', label: 'Budgets', icon: <PiggyBank size={18} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { id: 'goals', label: 'Savings Goals', icon: <Target size={18} /> },
  { id: 'profile', label: 'Profile', icon: <UserCircle size={18} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { logout, localMode, user } = useAuth();
  const {
    state,
    storageMode,
    dataLoading,
    dataError,
    retryCloudSync,
    activePage,
    setActivePage,
    globalSearch,
    setGlobalSearch,
    notifications,
    dismissNotification,
    clearNotifications,
    toggleTheme,
  } = useFinance();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavSelect = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#111A2C] border-r border-slate-200 dark:border-slate-800/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleNavSelect('overview')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7957FF] rounded-lg"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="monifyLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7957FF" />
                <stop offset="0.55" stopColor="#3985FF" />
                <stop offset="1" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <rect width="28" height="28" rx="8" fill="url(#monifyLogoGrad)" />
            <path
              d="M7.5 19V9L14 15L20.5 9V19"
              stroke="white"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            MONIFY
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X size={18} />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7957FF] ${
                isActive
                  ? 'bg-gradient-to-r from-[#7957FF]/15 to-[#3985FF]/10 text-[#7957FF] dark:text-slate-50 border border-[#7957FF]/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#17243A]/70 border border-transparent'
              }`}
            >
              <span className={isActive ? 'text-[#7957FF] dark:text-[#22D3EE]' : ''}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800/80 shrink-0 space-y-2">
        <button
          type="button"
          onClick={() => handleNavSelect('profile')}
          aria-label="Open account profile"
          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#17243A] transition-colors text-left cursor-pointer"
        >
          <UserAvatar src={state.profile.avatarUrl} name={state.profile.name} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {state.profile.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {localMode && !user ? 'Local Offline Storage' : state.profile.email}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>{localMode && !user ? 'Return to Sign In' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#080D1A] text-slate-900 dark:text-[#F8FAFC]">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-64 max-w-[80vw] h-full"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          userName={state.profile.name}
          avatarUrl={state.profile.avatarUrl}
          theme={state.theme}
          onToggleTheme={() => void toggleTheme()}
          globalSearch={globalSearch}
          onSearchChange={setGlobalSearch}
          activePage={activePage}
          onNavigate={setActivePage}
          notifications={notifications}
          onDismissNotification={(id) => void dismissNotification(id)}
          onClearNotifications={() => void clearNotifications()}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={() => void logout()}
          isLocalMode={Boolean(localMode && !user)}
        />

        <main className="flex-1 p-4 pb-20 sm:p-6 sm:pb-20 lg:p-8 lg:pb-8 max-w-[1400px] w-full mx-auto">
          {storageMode === 'offline-fallback' && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <CloudOff size={15} className="shrink-0" />
                <span>
                  {dataError || 'Cloud connection unavailable — using localStorage offline fallback.'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => void retryCloudSync()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Retry Sync</span>
              </button>
            </div>
          )}

          {storageMode === 'local' && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-[#7957FF]/30 bg-[#7957FF]/10 px-4 py-3 text-xs text-slate-700 dark:text-slate-200 flex flex-wrap items-center justify-between gap-3"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <HardDrive size={15} className="text-[#7957FF] dark:text-[#22D3EE] shrink-0" />
                <span>
                  Local Workspace active — all transactions, budgets, and goals persist automatically in browser localStorage.
                </span>
              </span>
              <button
                type="button"
                onClick={() => void logout()}
                className="font-semibold text-[#7957FF] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                Sign in with Firebase
              </button>
            </div>
          )}

          {dataError && storageMode === 'cloud' && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-3 text-xs text-[#F43F5E] flex flex-wrap items-center justify-between gap-3"
            >
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => void retryCloudSync()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F43F5E]/15 hover:bg-[#F43F5E]/25 font-semibold cursor-pointer"
              >
                <RefreshCw size={13} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {dataLoading ? (
            <DashboardSkeleton />
          ) : (
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          )}
        </main>

        <BottomTabBar activePage={activePage} onSelect={handleNavSelect} />
      </div>
    </div>
  );
}

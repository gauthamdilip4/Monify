import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PiggyBank,
  Search,
  Settings,
  Sun,
  Target,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import type { NavPage } from '../types/finance';
import { DashboardSkeleton } from '../components/ui/DashboardSkeleton';

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { id: 'transactions', label: 'Transactions', icon: <ArrowLeftRight size={18} /> },
  { id: 'budgets', label: 'Budgets', icon: <PiggyBank size={18} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { id: 'goals', label: 'Savings Goals', icon: <Target size={18} /> },
  { id: 'profile', label: 'Profile', icon: <UserCircle size={18} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedToday(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

function UserAvatar({
  src,
  name,
  sizeClass = 'w-9 h-9',
}: {
  src: string;
  name: string;
  sizeClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (imgFailed || !src) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br from-[#7957FF] to-[#22D3EE] flex items-center justify-center text-xs font-bold text-white shrink-0`}
        aria-hidden="true"
      >
        {initials || 'M'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
    />
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const {
    state,
    dataLoading,
    dataError,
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
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavSelect = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activePage !== 'transactions') {
      setActivePage('transactions');
    }
  };

  const firstName = state.profile.name.split(' ')[0] || 'there';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#111A2C] border-r border-slate-200 dark:border-slate-800/80">
      {/* Brand */}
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

      {/* Nav Links */}
      <nav aria-label="Primary navigation" className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

      {/* Profile & Logout Section */}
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
              {state.profile.email}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#080D1A] text-slate-900 dark:text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-[#080D1A]/85 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17243A]"
            >
              <Menu size={18} />
            </button>

            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                {getGreeting()}, {firstName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {getFormattedToday()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Global Search */}
            <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative w-60">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                aria-label="Global transaction search"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (e.target.value.trim() && activePage !== 'transactions') {
                    setActivePage('transactions');
                  }
                }}
                placeholder="Search transactions..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111A2C] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
              />
            </form>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`Notifications (${notifications.length} active)`}
                aria-expanded={notifOpen}
                className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17243A] transition-colors cursor-pointer"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F43F5E] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] shadow-2xl overflow-hidden z-40"
                  >
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Budget Alerts
                      </span>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => void clearNotifications()}
                          className="text-xs font-medium text-[#7957FF] hover:underline cursor-pointer"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                          All budgets are within healthy thresholds.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3.5 flex items-start gap-2.5">
                            {n.severity === 'exceeded' ? (
                              <AlertOctagon size={16} className="text-[#F43F5E] mt-0.5 shrink-0" />
                            ) : (
                              <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {n.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {n.message}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setNotifOpen(false);
                                  setActivePage('budgets');
                                }}
                                className="text-[11px] font-semibold text-[#7957FF] mt-1 hover:underline cursor-pointer"
                              >
                                Review Budgets
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => void dismissNotification(n.id)}
                              aria-label={`Dismiss ${n.title}`}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={() => void toggleTheme()}
              aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17243A] transition-colors cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile Avatar */}
            <button
              type="button"
              onClick={() => handleNavSelect('profile')}
              aria-label="User profile"
              className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7957FF] cursor-pointer"
            >
              <UserAvatar src={state.profile.avatarUrl} name={state.profile.name} />
            </button>

            {/* Logout Button */}
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Log out"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#F43F5E] hover:border-[#F43F5E]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {dataError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-4 py-3 text-xs text-[#F43F5E]"
            >
              Unable to sync with Firestore. Check your connection or permissions and refresh.
            </div>
          )}

          {dataLoading ? (
            <DashboardSkeleton />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}

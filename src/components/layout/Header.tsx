import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertOctagon,
  AlertTriangle,
  Bell,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import type { NavPage, NotificationItem, ThemeMode } from '../../types/finance';
import { ThemeToggle } from '../ui/ThemeToggle';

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

export function UserAvatar({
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

interface HeaderProps {
  userName: string;
  avatarUrl: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  globalSearch: string;
  onSearchChange: (q: string) => void;
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  notifications: NotificationItem[];
  onDismissNotification: (id: string) => void;
  onClearNotifications: () => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
  isLocalMode: boolean;
}

export function Header({
  userName,
  avatarUrl,
  theme,
  onToggleTheme,
  globalSearch,
  onSearchChange,
  activePage,
  onNavigate,
  notifications,
  onDismissNotification,
  onClearNotifications,
  onOpenMobileMenu,
  onLogout,
  isLocalMode,
}: HeaderProps) {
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

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activePage !== 'transactions') {
      onNavigate('transactions');
    }
  };

  const firstName = userName.split(' ')[0] || 'there';

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-[#080D1A]/85 backdrop-blur-md flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17243A] cursor-pointer"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
            {getGreeting()}, {firstName}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
            {getFormattedToday()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative w-56 lg:w-64">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            aria-label="Global transaction search"
            value={globalSearch}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (e.target.value.trim() && activePage !== 'transactions') {
                onNavigate('transactions');
              }
            }}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111A2C] text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
          />
        </form>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label={`Notifications (${notifications.length} active)`}
            aria-expanded={notifOpen}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#17243A] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7957FF]"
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
                      onClick={onClearNotifications}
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
                              onNavigate('budgets');
                            }}
                            className="text-[11px] font-semibold text-[#7957FF] mt-1 hover:underline cursor-pointer"
                          >
                            Review Budgets
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDismissNotification(n.id)}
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

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="User profile"
          className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7957FF] cursor-pointer"
        >
          <UserAvatar src={avatarUrl} name={userName} sizeClass="w-8 h-8 sm:w-9 sm:h-9" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          aria-label={isLocalMode ? 'Exit local mode' : 'Log out'}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2C] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#F43F5E] hover:border-[#F43F5E]/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <LogOut size={15} />
          <span>{isLocalMode ? 'Sign In' : 'Logout'}</span>
        </button>
      </div>
    </header>
  );
}

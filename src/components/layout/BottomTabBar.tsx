import React from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PiggyBank,
  Target,
} from 'lucide-react';
import type { NavPage } from '../../types/finance';

const MOBILE_TABS: { id: NavPage; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
  { id: 'transactions', label: 'Ledger', icon: <ArrowLeftRight size={18} /> },
  { id: 'budgets', label: 'Budgets', icon: <PiggyBank size={18} /> },
  { id: 'analytics', label: 'Charts', icon: <BarChart3 size={18} /> },
  { id: 'goals', label: 'Goals', icon: <Target size={18} /> },
];

interface BottomTabBarProps {
  activePage: NavPage;
  onSelect: (page: NavPage) => void;
}

export function BottomTabBar({ activePage, onSelect }: BottomTabBarProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#0B1221]/95 backdrop-blur-md grid grid-cols-5"
    >
      {MOBILE_TABS.map((tab) => {
        const active = activePage === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7957FF] ${
              active
                ? 'text-[#7957FF] dark:text-[#22D3EE]'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span className="truncate max-w-[60px]">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

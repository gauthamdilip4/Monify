import React from 'react';
import { motion } from 'motion/react';
import { Lock, PieChart, ShieldCheck, TrendingUp } from 'lucide-react';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#080D1A] text-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Subtle ambient background gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-ambient-drift absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#7957FF]/18 blur-[120px]" />
        <div className="animate-ambient-drift absolute -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-[#22D3EE]/14 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Brand Showcase */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-8 pr-4"
        >
          <div className="flex items-center gap-3">
            <svg width="34" height="34" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="authLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7957FF" />
                  <stop offset="0.55" stopColor="#3985FF" />
                  <stop offset="1" stopColor="#22D3EE" />
                </linearGradient>
              </defs>
              <rect width="28" height="28" rx="8" fill="url(#authLogoGrad)" />
              <path
                d="M7.5 19V9L14 15L20.5 9V19"
                stroke="white"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-xl font-extrabold tracking-tight text-white">
              MONIFY
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight [text-wrap:balance]">
              Clarity over every rupee, budget, and savings milestone.
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Track income and expenses in real time, set category spending alerts, and monitor savings velocity inside your private encrypted ledger.
            </p>
          </div>

          {/* Bespoke Fintech Visual Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#111A2C]/85 backdrop-blur-xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Monthly Cash Flow</p>
                <p className="text-lg font-bold font-mono-tabular text-white mt-0.5">
                  Personal Finance Workspace
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#7957FF]/15 text-[#22D3EE] flex items-center justify-center">
                <TrendingUp size={20} />
              </div>
            </div>

            <svg viewBox="0 0 320 74" className="w-full h-16" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="authSpark" x1="0" y1="0" x2="0" y2="74" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 58 C 45 52, 75 40, 120 44 C 165 48, 195 22, 240 24 C 275 26, 295 10, 320 8 L 320 74 L 0 74 Z"
                fill="url(#authSpark)"
              />
              <path
                d="M0 58 C 45 52, 75 40, 120 44 C 165 48, 195 22, 240 24 C 275 26, 295 10, 320 8"
                stroke="#22D3EE"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="240" cy="24" r="4" fill="#7957FF" stroke="#F8FAFC" strokeWidth="1.5" />
            </svg>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Lock size={14} className="text-[#22D3EE] shrink-0" />
                <span>Isolated Data</span>
              </div>
              <div className="flex items-center gap-2">
                <PieChart size={14} className="text-[#7957FF] shrink-0" />
                <span>Live Analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-[#22C55E] shrink-0" />
                <span>Budget Alerts</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="flex items-center justify-center gap-2.5 mb-6 lg:hidden">
            <svg width="30" height="30" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="#7957FF" />
              <path
                d="M7.5 19V9L14 15L20.5 9V19"
                stroke="white"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-xl font-extrabold tracking-tight text-white">MONIFY</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="rounded-2xl border border-slate-800/90 bg-[#111A2C]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SavingsGoalsPage } from './pages/SavingsGoalsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { TransactionModal } from './components/modals/TransactionModal';
import { TransactionDetailsModal } from './components/modals/TransactionDetailsModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthLayout } from './pages/auth/AuthLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

function DashboardRouter() {
  const { activePage } = useFinance();

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage />;
      case 'transactions':
        return <TransactionsPage />;
      case 'budgets':
        return <BudgetsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'goals':
        return <SavingsGoalsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage />;
    }
  };

  return (
    <DashboardLayout>
      {renderPage()}
      <TransactionModal />
      <TransactionDetailsModal />
      <ToastContainer />
    </DashboardLayout>
  );
}

function AuthGate() {
  const { user, localMode, authLoading, authScreen } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080D1A] text-white gap-4">
        <motion.div
          animate={{ scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7957FF] via-[#3985FF] to-[#22D3EE] flex items-center justify-center shadow-lg"
        >
          <span className="text-xl font-extrabold">M</span>
        </motion.div>
        <p className="text-xs font-medium text-slate-400 tracking-wide">
          Verifying secure session...
        </p>
      </div>
    );
  }

  if (!user && !localMode) {
    return (
      <AuthLayout>
        <AnimatePresence mode="wait">
          {authScreen === 'login' && <LoginPage key="login" />}
          {authScreen === 'register' && <RegisterPage key="register" />}
          {authScreen === 'forgot-password' && <ForgotPasswordPage key="forgot" />}
        </AnimatePresence>
      </AuthLayout>
    );
  }

  return (
    <FinanceProvider>
      <DashboardRouter />
    </FinanceProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <AuthGate />
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

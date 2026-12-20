import React from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { FloatingCompanion } from './components/FloatingCompanion';
import { ToastHost } from './components/ToastHost';
import { DashboardPage } from './pages/DashboardPage';
import { LearnCodingPage } from './pages/LearnCodingPage';
import { InterviewPracticePage } from './pages/InterviewPracticePage';
import { AIInterviewRoomPage } from './pages/AIInterviewRoomPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';

const PageRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'coding':
      return <LearnCodingPage />;
    case 'interviews':
      return <InterviewPracticePage />;
    case 'interview-room':
      return <AIInterviewRoomPage />;
    case 'progress':
      return <ProgressPage />;
    case 'achievements':
      return <AchievementsPage />;
    case 'settings':
      return <SettingsPage />;
    case 'profile':
      return <ProfilePage />;
    default:
      return <DashboardPage />;
  }
};

const AuthGate: React.FC = () => {
  const { user, loading, authView } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card rounded-3xl px-8 py-6 flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-violet-100">
          <Loader2 className="w-5 h-5 animate-spin text-violet-600" />
          Loading Lumi AI…
        </div>
      </div>
    );
  }

  if (!user) {
    return authView === 'signup' ? <SignupPage /> : <LoginPage />;
  }

  return (
    <AppProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
      <FloatingCompanion />
      <ToastHost />
    </AppProvider>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

export default App;

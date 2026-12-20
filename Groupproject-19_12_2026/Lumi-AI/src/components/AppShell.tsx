import React, { useState } from 'react';
import {
  LayoutDashboard,
  Code2,
  BriefcaseBusiness,
  TrendingUp,
  Trophy,
  Settings,
  User,
  Moon,
  Sun,
  Flame,
  Bell,
  Search,
  Menu,
  X,
  Mic,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { LumiLogo } from './LumiLogo';
import { NavPage } from '../types';

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'coding', label: 'Learn Coding', icon: Code2 },
  { id: 'interviews', label: 'Interview Practice', icon: BriefcaseBusiness },
  { id: 'progress', label: 'My Progress', icon: TrendingUp },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'profile', label: 'Profile', icon: User },
];

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
  dashboard: { title: 'Student Dashboard', subtitle: 'Your AI-powered command center' },
  coding: { title: 'Learn Coding', subtitle: 'AI Coding Mentor & interactive coding studio' },
  interviews: { title: 'Interview Practice', subtitle: 'Six specialized readiness labs' },
  'interview-room': { title: 'AI Interview Room', subtitle: 'Live virtual studio with Lumi' },
  progress: { title: 'My Progress', subtitle: 'Deep analytics & personalized focus areas' },
  achievements: { title: 'Achievements', subtitle: 'Badges, XP level & peer leaderboard' },
  settings: { title: 'Settings', subtitle: 'Theme, Lumi companion & editor preferences' },
  profile: { title: 'Profile', subtitle: 'Career goals & personal workspace' },
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activePage, setActivePage, launchInterviewRoom, isDark, toggleDarkMode, stats, profile, activities } =
    useApp();
  const { logout, authMode } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const level = Math.floor(stats.xp / 250) + 1;

  const handleNav = (id: NavPage) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  const filteredNav = searchQuery.trim()
    ? NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : null;

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 glass-card rounded-none border-y-0 border-l-0 transition-all duration-300 ${
          collapsed ? 'w-[84px]' : 'w-[264px]'
        }`}
      >
        {/* Brand */}
        <div className="h-20 flex items-center justify-between px-5 border-b border-violet-200/40 dark:border-white/10">
          <button onClick={() => handleNav('dashboard')} className="flex items-center gap-3 overflow-hidden">
            <LumiLogo size="md" showText={!collapsed} subtitle="Future Studio" />
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-300 transition"
            aria-label="Toggle sidebar width"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id || (id === 'interviews' && activePage === 'interview-room');
            return (
              <button
                key={id}
                onClick={() => handleNav(id)}
                title={collapsed ? label : undefined}
                className={`group w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-white shadow-glow'
                    : 'text-slate-600 dark:text-violet-100/75 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className={`h-[19px] w-[19px] shrink-0 ${active ? 'text-white' : 'text-violet-500/80 group-hover:text-violet-600 dark:text-violet-300/80'}`} />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Quick AI Interview Room CTA */}
        <div className="p-3.5 border-t border-violet-200/40 dark:border-white/10">
          <button
            onClick={() => launchInterviewRoom()}
            className={`w-full flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] ${
              collapsed ? 'px-0' : 'px-4'
            }`}
            style={{
              background: 'linear-gradient(135deg, #2563eb 0%, #6366f1 50%, #7c3aed 100%)',
              boxShadow: '0 10px 24px -8px rgba(79, 70, 229, 0.65)',
            }}
            title="Launch AI Interview Room"
          >
            <Mic className="w-4 h-4 shrink-0" />
            {!collapsed && <span>AI Interview Room</span>}
          </button>

          {!collapsed && (
            <div className="mt-3 rounded-2xl bg-violet-500/8 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-3">
              <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                <span className="text-slate-700 dark:text-violet-200">Level {level}</span>
                <span className="text-violet-600 dark:text-violet-300">{stats.xp.toLocaleString()} XP</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-violet-200/70 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-700"
                  style={{ width: `${(stats.xp % 250) / 2.5}%` }}
                />
              </div>
            </div>
          )}

          <button
            onClick={logout}
            title="Logout"
            className={`mt-2.5 w-full flex items-center justify-center gap-2 rounded-2xl py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 transition ${
              collapsed ? 'px-0' : 'px-3'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full glass-card rounded-none p-5 flex flex-col animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <LumiLogo size="sm" subtitle="Future Studio" />
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg text-slate-500 hover:bg-violet-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activePage === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleNav(id)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-glow'
                        : 'text-slate-700 dark:text-violet-100 hover:bg-violet-500/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {label}
                  </button>
                );
              })}
            </nav>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                launchInterviewRoom();
              }}
              className="btn-primary w-full py-3 mt-4"
            >
              <Mic className="w-4 h-4" /> AI Interview Room
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="mt-2 w-full flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold text-rose-600 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/15 transition"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${collapsed ? 'lg:pl-[84px]' : 'lg:pl-[264px]'}`}>
        {/* Top Glass Header */}
        <header className="sticky top-0 z-20 h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-violet-200/40 dark:border-white/10 backdrop-blur-xl bg-white/60 dark:bg-[#0d0920]/70">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-700 dark:text-violet-200 hover:bg-violet-500/10"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden shrink-0">
              <LumiLogo size="sm" showText={false} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                  {PAGE_TITLES[activePage].title}
                </h1>
                {authMode === 'demo' && (
                  <span className="hidden sm:inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    Demo Mode
                  </span>
                )}
              </div>
              <p className="hidden sm:block text-xs font-medium text-slate-500 dark:text-violet-300/80 truncate">
                {PAGE_TITLES[activePage].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search bar */}
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => setTimeout(() => setSearchQuery(''), 180)}
                placeholder="Jump to page…"
                className="input-glass !pl-9 !py-2 w-44 xl:w-56 text-xs"
              />
              {filteredNav && filteredNav.length > 0 && (
                <div className="absolute left-0 right-0 top-11 glass-card rounded-2xl p-1.5 shadow-glow z-30">
                  {filteredNav.map((item) => (
                    <button
                      key={item.id}
                      onMouseDown={() => handleNav(item.id)}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-violet-500/10 text-slate-800 dark:text-violet-100"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Streak pill */}
            <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-amber-500/12 border border-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
              <Flame className="w-3.5 h-3.5" />
              {stats.streak}d
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleDarkMode}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/60 dark:border-white/15 bg-white/70 dark:bg-white/5 text-slate-700 dark:text-violet-200 hover:border-violet-400 transition"
              aria-label="Toggle light and dark mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-violet-600" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/60 dark:border-white/15 bg-white/70 dark:bg-white/5 text-slate-700 dark:text-violet-200 hover:border-violet-400 transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white dark:ring-[#0d0920]" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 glass-card rounded-2xl p-3.5 shadow-glow animate-scale-in z-40">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Recent Updates</span>
                    <button onClick={() => setNotifOpen(false)} className="text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                      Close
                    </button>
                  </div>
                  <div className="space-y-2">
                    {activities.slice(0, 3).map((a) => (
                      <div key={a.id} className="rounded-xl bg-violet-500/5 dark:bg-white/5 p-2.5">
                        <p className="text-xs font-semibold text-slate-800 dark:text-white">{a.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-violet-300/75 mt-0.5">{a.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <button
              onClick={() => handleNav('profile')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white shadow-md hover:scale-105 transition"
              title={profile.name}
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-card rounded-none border-x-0 border-b-0 px-2 py-2 flex items-center justify-around">
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3], NAV_ITEMS[4]].map(({ id, label, icon: Icon }) => {
          const active = activePage === id || (id === 'interviews' && activePage === 'interview-room');
          return (
            <button
              key={id}
              onClick={() => handleNav(id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition ${
                active ? 'text-violet-600 dark:text-violet-300 bg-violet-500/10' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

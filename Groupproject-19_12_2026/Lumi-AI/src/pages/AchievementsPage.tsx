import React, { useState } from 'react';
import { Award, Code2, Crown, FileText, Flame, Lock, Mic, Sparkles, Trophy, Zap, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AchievementBadge } from '../types';
import { RobotCompanion } from '../components/RobotCompanion';

const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  zap: Zap,
  code: Code2,
  flame: Flame,
  mic: Mic,
  file: FileText,
  trophy: Trophy,
  sparkles: Sparkles,
  crown: Crown,
};

const RARITY_STYLES: Record<AchievementBadge['rarity'], string> = {
  Common: 'bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-400/25',
  Rare: 'bg-blue-500/12 text-blue-600 dark:text-blue-300 border-blue-400/30',
  Epic: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-400/35',
  Legendary: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-400/40',
};

export const AchievementsPage: React.FC = () => {
  const { achievements, stats, profile } = useApp();
  const [filter, setFilter] = useState<'All' | AchievementBadge['category']>('All');
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const level = Math.floor(stats.xp / 250) + 1;

  const shown = filter === 'All' ? achievements : achievements.filter((a) => a.category === filter);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Level Banner */}
      <section className="glass-card rounded-[28px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-violet-300/40">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <RobotCompanion expression="celebrating" size="md" animated />
          <div>
            <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-300">
              Level {level} • Code Architect
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {unlockedCount} of {achievements.length} Badges Earned
            </h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-1">
              {stats.xp.toLocaleString()} total XP • {250 - (stats.xp % 250)} XP to reach Level {level + 1}
            </p>
            <div className="mt-3 h-2.5 w-64 max-w-full rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden mx-auto sm:mx-0">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 transition-all duration-700"
                style={{ width: `${(stats.xp % 250) / 2.5}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-5 py-3 text-center">
            <Award className="w-5 h-5 text-violet-500 mx-auto mb-1" />
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.streak}d</p>
            <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/75">Streak</p>
          </div>
          <div className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-5 py-3 text-center">
            <Trophy className="w-5 h-5 text-amber-500 mx-auto mb-1" />
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.xp.toLocaleString()}</p>
            <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-violet-300/75">XP</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Badges Grid */}
        <div className="xl:col-span-8 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Coding', 'Interviews', 'Streaks', 'AI Mastery'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold border transition ${
                  filter === cat
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                    : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {shown.map((b) => {
              const Icon = BADGE_ICONS[b.icon] || Award;
              const pct = Math.min(100, Math.round((b.progress / b.target) * 100));
              return (
                <div
                  key={b.id}
                  className={`glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                    !b.unlocked ? 'opacity-85' : 'border-violet-400/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                        b.unlocked
                          ? 'bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-glow'
                          : 'bg-slate-200/70 dark:bg-white/10 text-slate-400'
                      }`}
                    >
                      {b.unlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${RARITY_STYLES[b.rarity]}`}>
                      {b.rarity}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {b.title}
                      {b.unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-violet-200/75 mt-1">{b.description}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                      <span className="text-violet-600 dark:text-violet-300">+{b.xp} XP</span>
                      <span className="text-slate-500 dark:text-violet-300/75">
                        {b.unlocked ? `Unlocked ${b.unlockedDate}` : `${b.progress}/${b.target}`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          b.unlocked ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-500 to-blue-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real Personal Milestone Summary */}
        <aside className="xl:col-span-4 glass-card rounded-3xl p-6 h-fit space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" /> Your Real Milestones
            </h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">
              Calculated strictly from {profile.name.split(' ')[0]}’s recorded activity
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              { label: 'Total XP Earned', value: stats.xp.toLocaleString() },
              { label: 'Active Streak', value: `${stats.streak} day${stats.streak === 1 ? '' : 's'}` },
              { label: 'Coding Score Avg', value: `${stats.codingScore}%` },
              { label: 'Interview Readiness Avg', value: `${stats.interviewReadiness}%` },
              { label: 'Interviews & Labs Logged', value: String(stats.interviewsCompleted) },
              { label: 'Badges Unlocked', value: `${unlockedCount} / ${achievements.length}` },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 rounded-2xl p-3 border bg-white/55 dark:bg-white/5 border-violet-200/40 dark:border-white/10"
              >
                <span className="text-xs font-semibold text-slate-600 dark:text-violet-200/80">{row.label}</span>
                <span className="text-xs font-extrabold text-violet-700 dark:text-violet-300">{row.value}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

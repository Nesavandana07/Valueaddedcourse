import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnalyticsRange, buildProgressSeries } from '../utils/analytics';

interface LearningProgressChartProps {
  height?: number;
  title?: string;
}

export const LearningProgressChart: React.FC<LearningProgressChartProps> = ({
  height = 270,
  title = 'Learning Progress',
}) => {
  const { activityLog, isDark } = useApp();
  const [range, setRange] = useState<AnalyticsRange>('weekly');
  const [mode, setMode] = useState<'activity' | 'scores'>('activity');

  const data = useMemo(() => buildProgressSeries(activityLog, range), [activityLog, range]);
  const hasAnyData = useMemo(
    () => data.some((d) => d.totalActivities > 0 || d.codingScore > 0 || d.interviewScore > 0),
    [data],
  );

  const totalInRange = useMemo(
    () => data.reduce((sum, d) => sum + d.totalActivities, 0),
    [data],
  );
  const lessonsInRange = useMemo(() => data.reduce((sum, d) => sum + d.lessons, 0), [data]);
  const exercisesInRange = useMemo(() => data.reduce((sum, d) => sum + d.exercises, 0), [data]);
  const interviewsInRange = useMemo(() => data.reduce((sum, d) => sum + d.interviews, 0), [data]);

  return (
    <div className="glass-card rounded-3xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            {mode === 'activity' ? (
              <BarChart3 className="w-4 h-4 text-violet-500" />
            ) : (
              <TrendingUp className="w-4 h-4 text-blue-500" />
            )}
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-violet-300/80">
            Live data from recorded activities ({totalInRange} event{totalInRange === 1 ? '' : 's'} in{' '}
            {range === 'daily' ? 'today' : range === 'weekly' ? 'last 7 days' : 'last 30 days'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Metric mode toggle */}
          <div className="inline-flex rounded-xl bg-violet-500/10 p-0.5 border border-violet-200/50 dark:border-white/10">
            <button
              onClick={() => setMode('activity')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                mode === 'activity'
                  ? 'bg-white dark:bg-violet-600 text-violet-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-violet-200/75'
              }`}
            >
              Activity
            </button>
            <button
              onClick={() => setMode('scores')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                mode === 'scores'
                  ? 'bg-white dark:bg-violet-600 text-violet-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-violet-200/75'
              }`}
            >
              Scores
            </button>
          </div>

          {/* Daily / Weekly / Monthly selector */}
          <div className="inline-flex rounded-xl bg-violet-500/10 p-0.5 border border-violet-200/50 dark:border-white/10">
            {(['daily', 'weekly', 'monthly'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                  range === r
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-violet-200/75 hover:text-violet-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live summary counters */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-violet-500/8 border border-violet-200/40 dark:border-white/10 px-3 py-2 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">Lessons</p>
          <p className="text-lg font-extrabold text-violet-700 dark:text-violet-300">{lessonsInRange}</p>
        </div>
        <div className="rounded-2xl bg-indigo-500/8 border border-indigo-200/40 dark:border-white/10 px-3 py-2 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">Exercises</p>
          <p className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">{exercisesInRange}</p>
        </div>
        <div className="rounded-2xl bg-blue-500/8 border border-blue-200/40 dark:border-white/10 px-3 py-2 text-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">Interviews</p>
          <p className="text-lg font-extrabold text-blue-700 dark:text-blue-300">{interviewsInRange}</p>
        </div>
      </div>

      {/* Chart or Honest Empty State */}
      {!hasAnyData ? (
        <div
          className="rounded-2xl border border-dashed border-violet-300/60 dark:border-violet-500/30 bg-violet-500/5 flex flex-col items-center justify-center text-center px-6"
          style={{ height }}
        >
          <BarChart3 className="w-8 h-8 text-violet-400 mb-2" />
          <p className="text-sm font-bold text-slate-800 dark:text-white">No recorded activity yet</p>
          <p className="text-xs text-slate-500 dark:text-violet-300/80 max-w-sm mt-1">
            Complete a coding lesson, practice exercise, aptitude test, resume check, or AI mock interview to see real data appear here immediately.
          </p>
        </div>
      ) : (
        <div style={{ height }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            {mode === 'activity' ? (
              <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(124,58,237,0.12)'} />
                <XAxis dataKey="label" stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(124,58,237,0.25)',
                    background: isDark ? '#1a1338' : '#ffffff',
                    color: isDark ? '#f5f3ff' : '#1e1b4b',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="lessons" name="Lessons" stackId="a" fill="#7c3aed" radius={[0, 0, 0, 0]} />
                <Bar dataKey="exercises" name="Exercises" stackId="a" fill="#4f46e5" radius={[0, 0, 0, 0]} />
                <Bar dataKey="interviews" name="Interviews & Tests" stackId="a" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="realCodingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="realInterviewGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(124,58,237,0.12)'} />
                <XAxis dataKey="label" stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke={isDark ? '#a8a0d1' : '#64748b'} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(124,58,237,0.25)',
                    background: isDark ? '#1a1338' : '#ffffff',
                    color: isDark ? '#f5f3ff' : '#1e1b4b',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="codingScore" name="Coding Score %" stroke="#7c3aed" strokeWidth={2.5} fill="url(#realCodingGrad)" />
                <Area type="monotone" dataKey="interviewScore" name="Interview Score %" stroke="#3b82f6" strokeWidth={2.5} fill="url(#realInterviewGrad)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { AlertCircle, ArrowRight, Sparkles, CalendarDays, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeLanguageProficiency, computeRealHeatmap } from '../utils/analytics';
import { ProgressRing } from '../components/ProgressRing';
import { RobotCompanion } from '../components/RobotCompanion';
import { LearningProgressChart } from '../components/LearningProgressChart';

export const ProgressPage: React.FC = () => {
  const {
    stats,
    activityLog,
    skillProfile,
    sendWeakTopicToMentor,
    isDark,
    setActivePage,
    launchInterviewRoom,
    robotExpression,
  } = useApp();

  const languageProficiency = useMemo(() => computeLanguageProficiency(activityLog), [activityLog]);
  const heatmapWeeks = useMemo(() => computeRealHeatmap(activityLog), [activityLog]);

  const radarData = useMemo(
    () => [
      { skill: 'Programming', score: skillProfile.programmingProficiency, target: 90 },
      { skill: 'Technical', score: skillProfile.technicalKnowledge, target: 90 },
      { skill: 'Aptitude', score: skillProfile.aptitudePerformance, target: 85 },
      { skill: 'Communication', score: skillProfile.communicationSkills, target: 90 },
      { skill: 'Interview', score: skillProfile.interviewPerformance, target: 88 },
    ],
    [skillProfile],
  );

  const heatColor = (lvl: number) => {
    if (lvl === 0) return 'bg-violet-200/40 dark:bg-white/6';
    if (lvl === 1) return 'bg-violet-300/65 dark:bg-violet-900/80';
    if (lvl === 2) return 'bg-violet-400/80 dark:bg-violet-700';
    if (lvl === 3) return 'bg-indigo-500 dark:bg-indigo-500';
    return 'bg-blue-600 dark:bg-sky-400';
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Summary Header — 100% Real-Time Metrics */}
      <section className="glass-card rounded-[28px] p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        <div className="md:col-span-2 flex items-center gap-4">
          <RobotCompanion expression={robotExpression} size="md" animated={false} />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:text-violet-300">
              <Sparkles className="w-3 h-3" /> Real-Time Progress
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {activityLog.length === 0
                ? 'Start your first session'
                : `${activityLog.length} Recorded Learning Event${activityLog.length === 1 ? '' : 's'}`}
            </h2>
            <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-0.5">
              {activityLog.length === 0
                ? 'All metrics begin at zero and update instantly as you complete lessons and interviews.'
                : `${stats.streak}-day active streak • ${stats.xp.toLocaleString()} XP earned from verified activities.`}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-around md:col-span-2 gap-4">
          <ProgressRing value={stats.codingScore} size={86} strokeWidth={8} sublabel="Coding" />
          <ProgressRing value={skillProfile.communicationSkills} size={86} strokeWidth={8} sublabel="Comm" />
          <ProgressRing value={stats.interviewReadiness} size={86} strokeWidth={8} sublabel="Ready" />
        </div>
      </section>

      {/* Main Interactive Daily/Weekly/Monthly Chart + Real Radar */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <LearningProgressChart title="Interactive Activity & Score Graph" height={270} />
        </div>

        <div className="xl:col-span-5 glass-card rounded-3xl p-6">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-500" /> Competency Radar
          </h3>
          <p className="text-xs text-slate-500 dark:text-violet-300/75 mb-2">
            Live skill scores vs. target benchmark (starts at 0 until evaluated)
          </p>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(124,58,237,0.18)'} />
                <PolarAngleAxis dataKey="skill" stroke={isDark ? '#c4b5fd' : '#334155'} fontSize={11} />
                <Radar name="Target" dataKey="target" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.12} strokeWidth={2} strokeDasharray="4 4" />
                <Radar name="Your Score" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.35} strokeWidth={2.5} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    background: isDark ? '#1a1338' : '#ffffff',
                    border: '1px solid rgba(124,58,237,0.25)',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Languages + Focus Areas */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Coding Proficiency by Language</h3>
          <p className="text-xs text-slate-500 dark:text-violet-300/75 -mt-2">
            Calculated directly from completed coding lessons and exercises
          </p>
          <div className="space-y-4">
            {languageProficiency.map((lang) => (
              <div key={lang.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-800 dark:text-white">{lang.name}</span>
                  <span className="text-slate-500 dark:text-violet-300/80 font-semibold">
                    {lang.lessons} completed • <strong className="text-slate-900 dark:text-white">{lang.score}%</strong>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-violet-200/50 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${lang.score}%`, backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" /> Focus Areas &amp; Weak Topics
          </h3>
          {skillProfile.weakTopics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-violet-300/60 dark:border-violet-500/30 p-6 text-center space-y-3">
              <p className="text-xs font-bold text-slate-700 dark:text-violet-100">No weak topics detected yet</p>
              <p className="text-[11px] text-slate-500 dark:text-violet-300/75 max-w-sm mx-auto">
                Take a Technical Mock Interview or practice in the AI Interview Room — any topic needing review will automatically sync here.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button onClick={() => setActivePage('coding')} className="btn-secondary !py-1.5 !px-3 !text-xs">
                  Learn Coding
                </button>
                <button onClick={() => launchInterviewRoom()} className="btn-primary !py-1.5 !px-3 !text-xs">
                  Launch AI Room
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {skillProfile.weakTopics.map((wt) => (
                <div
                  key={wt.id}
                  className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">{wt.topic}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          wt.status === 'reassessed_passed'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : wt.status === 'practicing'
                              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {wt.status === 'reassessed_passed'
                          ? 'Mastered'
                          : wt.status === 'practicing'
                            ? 'Practicing'
                            : 'Needs Review'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-violet-200/80">{wt.reason}</p>
                  </div>
                  <button
                    onClick={() => sendWeakTopicToMentor(wt)}
                    className="btn-primary !py-2 !px-3 !text-xs shrink-0"
                  >
                    Practice <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Shared Student Skill Profile */}
      <section className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-500" /> Shared Student Skill Profile
            </h3>
            <p className="text-xs text-slate-500 dark:text-violet-300/75">
              Synchronized across Learn Coding, Interviews, and your saved database profile
            </p>
          </div>
          <span className="rounded-full bg-violet-500/12 px-3 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
            {skillProfile.completedLearningTasks.length} completed task(s)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            ['Programming', skillProfile.programmingProficiency],
            ['Technical', skillProfile.technicalKnowledge],
            ['Aptitude', skillProfile.aptitudePerformance],
            ['Communication', skillProfile.communicationSkills],
            ['Interview', skillProfile.interviewPerformance],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-2xl bg-white/65 dark:bg-white/5 border border-violet-200/45 dark:border-white/10 p-3.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">{label}</p>
              <p className="text-2xl font-extrabold gradient-text mt-1">{val}%</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real 14-Week Activity Heatmap */}
      <section className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-violet-500" /> 14-Week Real Activity Heatmap
          </h3>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-violet-300/75">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className={`h-3 w-3 rounded-[4px] ${heatColor(l)}`} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1.5">
            {heatmapWeeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1.5">
                {week.map((lvl, di) => (
                  <div
                    key={di}
                    title={`Intensity level ${lvl}/4 (actual recorded activities)`}
                    className={`h-4 w-4 sm:h-5 sm:w-5 rounded-md transition-transform hover:scale-125 ${heatColor(lvl)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Code2,
  Flame,
  Mic,
  Play,
  Sparkles,
  Target,
  FileText,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LumiLogo } from '../components/LumiLogo';
import { RobotCompanion } from '../components/RobotCompanion';
import { ProgressRing } from '../components/ProgressRing';
import { LearningProgressChart } from '../components/LearningProgressChart';
import { CODING_LESSONS } from '../data/codingData';

export const DashboardPage: React.FC = () => {
  const {
    profile,
    stats,
    activityLog,
    dailyGoals,
    toggleDailyGoal,
    activities,
    robotExpression,
    robotMessage,
    setRobotState,
    setActivePage,
    setActiveInterviewModule,
    launchInterviewRoom,
  } = useApp();

  const firstName = profile.name.split(' ')[0];
  const completedGoals = dailyGoals.filter((g) => g.completed).length;
  const overallProgress =
    stats.codingScore === 0 && stats.interviewReadiness === 0
      ? 0
      : stats.codingScore > 0 && stats.interviewReadiness > 0
        ? Math.round(stats.codingScore * 0.5 + stats.interviewReadiness * 0.5)
        : Math.max(stats.codingScore, stats.interviewReadiness);
  const recommendedLessons = CODING_LESSONS.slice(0, 3);

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Hero Welcome Banner with 3D AI Robot Companion */}
      <section className="relative overflow-hidden rounded-[28px] glass-card p-6 sm:p-8 border-violet-300/45 dark:border-violet-400/25">
        {/* Subtle decorative orbs */}
        <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-gradient-to-br from-violet-500/25 to-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full bg-gradient-to-tr from-blue-500/20 to-purple-400/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-4 text-center md:text-left max-w-2xl">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <LumiLogo size="sm" showText={false} />
              <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/12 border border-violet-400/25 px-3.5 py-1 text-xs font-bold text-violet-700 dark:text-violet-200">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                {profile.roleGoal} • {stats.streak}-day active streak
              </div>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                {timeGreeting}, <span className="gradient-text">{firstName}</span>
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-violet-200/85 leading-relaxed">
                “{robotMessage}”
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              <button onClick={() => setActivePage('coding')} className="btn-primary px-5 py-3">
                <Code2 className="w-4 h-4" /> Continue Coding <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => launchInterviewRoom()} className="btn-secondary px-5 py-3">
                <Mic className="w-4 h-4" /> Start AI Interview Room
              </button>
            </div>
          </div>

          {/* 3D Robot Companion Showcase */}
          <div className="flex flex-col items-center shrink-0">
            <RobotCompanion
              expression={robotExpression}
              size="lg"
              showBadge
              animated
              onClick={() => {
                const cycle = ['greeting', 'happy', 'encouraging', 'thinking', 'celebrating'] as const;
                const next = cycle[(cycle.indexOf(robotExpression as (typeof cycle)[number]) + 1) % cycle.length];
                const lines: Record<string, string> = {
                  greeting: `Hey ${firstName}! Ready to smash today’s goals?`,
                  happy: 'I love watching your problem-solving speed climb!',
                  encouraging: 'One clean commit, one mock answer at a time — you got this!',
                  thinking: 'Want to tackle Dynamic Programming or System Design next?',
                  celebrating:
                    stats.xp > 0
                      ? `Awesome! You’ve logged ${activityLog.length} real learning event(s) and ${stats.xp} XP!`
                      : 'Complete your first lesson or interview to earn your first XP!',
                };
                setRobotState(next, lines[next]);
              }}
            />
            <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-violet-300/70">
              Tap Lumi to switch mood
            </p>
          </div>
        </div>
      </section>

      {/* KPI Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">
              Learning Progress
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">{overallProgress}%</p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-violet-300/80">
              {activityLog.length === 0 ? 'Start a lesson to begin' : `${activityLog.length} recorded activities`}
            </p>
          </div>
          <ProgressRing value={overallProgress} size={74} strokeWidth={7} />
        </div>

        <div className="glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">
              Coding Score
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">{stats.codingScore}/100</p>
            <p className="mt-1 text-xs font-medium text-violet-600 dark:text-violet-300">
              {stats.lessonsCompleted.length}/{CODING_LESSONS.length} core modules solved
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 text-violet-600 dark:text-violet-300">
            <Code2 className="w-7 h-7" />
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">
              Interview Readiness
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats.interviewReadiness}%
            </p>
            <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-300">
              {stats.interviewsCompleted} mock sessions logged
            </p>
          </div>
          <ProgressRing value={stats.interviewReadiness} size={74} strokeWidth={7} />
        </div>

        <div className="glass-card glass-card-hover rounded-3xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-violet-300/75">
              Total XP &amp; Streak
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats.xp.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {stats.streak}-day unbroken streak
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-violet-500/15 text-amber-600 dark:text-amber-300">
            <Award className="w-7 h-7" />
          </div>
        </div>
      </section>

      {/* Main Analytics + Daily Goals */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Real-Time Daily / Weekly / Monthly Chart */}
        <div className="xl:col-span-2">
          <LearningProgressChart title="Real-Time Learning Progress" height={260} />
        </div>

        {/* Interactive Daily Goals */}
        <div className="glass-card rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" /> Daily Goals
              </h3>
              <p className="text-xs text-slate-500 dark:text-violet-300/80">
                {completedGoals} of {dailyGoals.length} completed today
              </p>
            </div>
            <span className="rounded-full bg-violet-500/12 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
              {Math.round((completedGoals / dailyGoals.length) * 100)}%
            </span>
          </div>

          <div className="h-2 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden mb-4">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 transition-all duration-500"
              style={{ width: `${(completedGoals / dailyGoals.length) * 100}%` }}
            />
          </div>

          <div className="space-y-2.5 flex-1">
            {dailyGoals.map((goal) => (
              <button
                key={goal.id}
                onClick={() => toggleDailyGoal(goal.id)}
                className={`w-full text-left flex items-start gap-3 rounded-2xl p-3 border transition-all ${
                  goal.completed
                    ? 'bg-emerald-500/8 border-emerald-500/25'
                    : 'bg-white/50 dark:bg-white/5 border-violet-200/50 dark:border-white/10 hover:border-violet-400'
                }`}
              >
                {goal.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs font-bold leading-snug ${
                      goal.completed
                        ? 'line-through text-slate-500 dark:text-slate-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {goal.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-violet-300/70 mt-0.5 truncate">{goal.subtitle}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                  +{goal.xp} XP
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Lessons + Recent Activities */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Recommended Lessons</h3>
            <button
              onClick={() => setActivePage('coding')}
              className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline flex items-center gap-1"
            >
              View all tracks <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedLessons.map((lesson) => {
              const done = stats.lessonsCompleted.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          lesson.difficulty === 'Beginner'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : lesson.difficulty === 'Intermediate'
                              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
                              : 'bg-purple-500/15 text-purple-600 dark:text-purple-300'
                        }`}
                      >
                        {lesson.difficulty}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-violet-300/75 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {lesson.duration}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{lesson.title}</h4>
                    <p className="text-[11px] font-semibold text-violet-600 dark:text-violet-300 mt-0.5">{lesson.topic}</p>
                    <p className="text-xs text-slate-600 dark:text-violet-200/75 mt-2 line-clamp-2">{lesson.summary}</p>
                  </div>
                  <button
                    onClick={() => setActivePage('coding')}
                    className={done ? 'btn-secondary w-full !py-2 !text-xs' : 'btn-primary w-full !py-2 !text-xs'}
                  >
                    <Play className="w-3.5 h-3.5" /> {done ? 'Review Lesson' : 'Start Lesson'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Quick Jump to Interview Labs */}
          <div className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-blue-400/25">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-glow-blue">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {stats.moduleScores.resume === null
                    ? 'Run Your First ATS Resume Audit'
                    : `Latest ATS Score: ${stats.moduleScores.resume}%`}
                </h4>
                <p className="text-xs text-slate-600 dark:text-violet-200/80">
                  {stats.moduleScores.resume === null
                    ? 'Upload a PDF or DOCX resume to extract skills, projects, and personalized interview questions.'
                    : stats.moduleScores.resume >= 85
                      ? 'Strong ATS match! Keep tailoring your projects to each target role.'
                      : 'Add missing target keywords and measurable impact metrics to cross 85%.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setActivePage('interviews');
                setActiveInterviewModule('resume');
              }}
              className="btn-secondary shrink-0 !text-xs"
            >
              Open ATS Lab <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-4">Recent Activity</h3>
          {activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-violet-300/60 dark:border-violet-500/30 p-6 text-center space-y-2">
              <p className="text-xs font-bold text-slate-700 dark:text-violet-100">No activity recorded yet</p>
              <p className="text-[11px] text-slate-500 dark:text-violet-300/75">
                Complete a coding lesson, aptitude quiz, or mock interview to see your real history here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-2xl bg-white/55 dark:bg-white/5 border border-violet-200/40 dark:border-white/10 p-3"
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    item.type === 'coding'
                      ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                      : item.type === 'badge'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        : item.type === 'resume'
                          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  }`}
                >
                  {item.type === 'coding' ? (
                    <Code2 className="w-4 h-4" />
                  ) : item.type === 'badge' ? (
                    <Award className="w-4 h-4" />
                  ) : item.type === 'resume' ? (
                    <FileText className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</p>
                    {item.score && (
                      <span className="shrink-0 rounded-md bg-violet-500/12 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                        {item.score}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-violet-200/75 mt-0.5 truncate">{item.detail}</p>
                  <p className="text-[10px] font-medium text-slate-400 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

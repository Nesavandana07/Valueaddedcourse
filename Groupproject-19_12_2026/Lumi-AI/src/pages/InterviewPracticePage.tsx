import React from 'react';
import {
  FileText,
  BrainCircuit,
  Users,
  Code2,
  Briefcase,
  MessageSquareHeart,
  ArrowLeft,
  ArrowRight,
  Mic,
  CheckCircle2,
  Info,
  Clock,
} from 'lucide-react';
import { INTERVIEW_MODULES } from '../data/interviewData';
import { InterviewModuleId } from '../types';
import { useApp } from '../context/AppContext';
import { ResumeModule } from '../components/interviews/ResumeModule';
import { AptitudeModule } from '../components/interviews/AptitudeModule';
import { BehavioralModule, GdModule, HrModule, TechnicalModule } from '../components/interviews/GdAndInterviewModules';

const MODULE_ICONS: Record<InterviewModuleId, React.ComponentType<{ className?: string }>> = {
  resume: FileText,
  aptitude: BrainCircuit,
  gd: Users,
  technical: Code2,
  behavioral: Briefcase,
  hr: MessageSquareHeart,
};

export const InterviewPracticePage: React.FC = () => {
  const { activeInterviewModule, setActiveInterviewModule, stats, launchInterviewRoom, setRobotState } = useApp();

  if (activeInterviewModule) {
    const meta = INTERVIEW_MODULES.find((m) => m.id === activeInterviewModule)!;
    const Icon = MODULE_ICONS[meta.id];

    return (
      <div className="space-y-5 animate-fade-in-up">
        <div className="glass-card rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <button
              onClick={() => setActiveInterviewModule(null)}
              className="mt-0.5 rounded-xl p-2 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition"
              aria-label="Back to all interview modules"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center justify-center rounded-lg p-1.5 ${meta.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{meta.title}</h2>
                {stats.moduleScores[meta.id] !== null && (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Best: {stats.moduleScores[meta.id]}%
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-1">{meta.description}</p>
            </div>
          </div>

          <button onClick={() => launchInterviewRoom()} className="btn-primary !text-xs shrink-0">
            <Mic className="w-3.5 h-3.5" /> Open AI Interview Room
          </button>
        </div>

        {/* Instructions strip */}
        <div className="rounded-2xl bg-violet-500/8 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700 dark:text-violet-200">
          <span className="inline-flex items-center gap-1.5 font-bold text-violet-700 dark:text-violet-300">
            <Info className="w-3.5 h-3.5" /> Instructions:
          </span>
          {meta.instructions.map((ins, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                {i + 1}
              </span>
              {ins}
            </span>
          ))}
        </div>

        {/* Dedicated Module Screen */}
        {activeInterviewModule === 'resume' && <ResumeModule />}
        {activeInterviewModule === 'aptitude' && <AptitudeModule />}
        {activeInterviewModule === 'gd' && <GdModule />}
        {activeInterviewModule === 'technical' && <TechnicalModule />}
        {activeInterviewModule === 'behavioral' && <BehavioralModule />}
        {activeInterviewModule === 'hr' && <HrModule />}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Studio Spotlight Banner */}
      <section className="relative overflow-hidden rounded-[28px] glass-card p-6 sm:p-7 border-blue-400/30">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gradient-to-br from-blue-500/25 to-violet-500/25 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/12 border border-blue-400/25 px-3 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300">
              <Mic className="w-3.5 h-3.5" /> Virtual Studio Mode
            </span>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Step into the <span className="gradient-text">AI Interview Room</span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-violet-200/85">
              Practice face-to-face with Lumi, our 3D AI interviewer featuring webcam preview, live voice transcription, session timer, and instant answer evaluation.
            </p>
          </div>
          <button onClick={() => launchInterviewRoom()} className="btn-primary px-6 py-3.5 shrink-0">
            <Mic className="w-4 h-4" /> Launch Virtual Studio <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 6 Interactive Modules Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {INTERVIEW_MODULES.map((mod, i) => {
          const Icon = MODULE_ICONS[mod.id];
          const score = stats.moduleScores[mod.id];
          return (
            <div
              key={mod.id}
              className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${mod.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                      0{i + 1}
                    </span>
                    {score !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> {score}%
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">{mod.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-violet-200/80 leading-relaxed">{mod.description}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {mod.skills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-lg bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-violet-200"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-violet-200/40 dark:border-white/10">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-violet-300/75 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {mod.duration} • {mod.difficulty}
                </span>
                <button
                  onClick={() => {
                    setActiveInterviewModule(mod.id);
                    setRobotState('talking', `Let’s crush "${mod.shortTitle}"! Read the quick instructions and dive in.`);
                  }}
                  className="btn-primary !py-2 !px-3.5 !text-xs"
                >
                  Open Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

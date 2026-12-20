import React, { useEffect, useState } from 'react';
import { Clock, Flag, CheckCircle2, XCircle, RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { APTITUDE_QUESTIONS } from '../../data/interviewData';
import { formatDuration } from '../../utils/evaluators';
import { useApp } from '../../context/AppContext';
import { ProgressRing } from '../ProgressRing';

export const AptitudeModule: React.FC = () => {
  const { recordModuleScore, setRobotState, isDark } = useApp();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(12 * 60);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [submitted]);

  const current = APTITUDE_QUESTIONS[idx];
  const answeredCount = Object.keys(answers).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const correct = APTITUDE_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / APTITUDE_QUESTIONS.length) * 100);
    recordModuleScore('aptitude', pct, 'Aptitude & Online Assessment');
    setRobotState(
      pct >= 75 ? 'celebrating' : pct >= 50 ? 'encouraging' : 'tryagain',
      `Assessment complete: ${correct}/${APTITUDE_QUESTIONS.length} correct (${pct}%)!`,
    );
  };

  const resetQuiz = () => {
    setIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(12 * 60);
    setSubmitted(false);
    setRobotState('happy', 'Fresh aptitude round started — focus and pace yourself!');
  };

  if (submitted) {
    const correct = APTITUDE_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / APTITUDE_QUESTIONS.length) * 100);
    const cats = ['Quantitative', 'Logical', 'Verbal', 'Data Interpretation', 'Technical MCQ'] as const;
    const chartData = cats.map((cat) => {
      const qs = APTITUDE_QUESTIONS.filter((q) => q.category === cat);
      const ok = qs.filter((q) => answers[q.id] === q.correctIndex).length;
      return {
        category: cat === 'Data Interpretation' ? 'Data' : cat === 'Technical MCQ' ? 'Tech' : cat,
        accuracy: qs.length ? Math.round((ok / qs.length) * 100) : 0,
      };
    });

    return (
      <div className="space-y-5 animate-fade-in-up">
        <div className="glass-card rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="flex items-center gap-4">
            <ProgressRing value={pct} size={96} strokeWidth={9} sublabel="Score" />
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {correct} / {APTITUDE_QUESTIONS.length} Correct
              </h3>
              <p className="text-xs text-slate-600 dark:text-violet-200/80 mt-1">
                Time used: {formatDuration(12 * 60 - secondsLeft)}
              </p>
              <button onClick={resetQuiz} className="btn-secondary !py-1.5 !px-3 !text-xs mt-3">
                <RotateCcw className="w-3.5 h-3.5" /> Retake Assessment
              </button>
            </div>
          </div>
          <div className="md:col-span-2 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(124,58,237,0.12)'} />
                <XAxis dataKey="category" stroke={isDark ? '#c4b5fd' : '#475569'} fontSize={12} />
                <YAxis domain={[0, 100]} stroke={isDark ? '#c4b5fd' : '#475569'} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    background: isDark ? '#16112e' : '#ffffff',
                    border: '1px solid rgba(124,58,237,0.25)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#7c3aed" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {APTITUDE_QUESTIONS.map((q, i) => {
            const picked = answers[q.id];
            const right = picked === q.correctIndex;
            return (
              <div key={q.id} className="glass-card rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                    Q{i + 1} • {q.category}
                  </span>
                  {right ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{q.question}</p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-300 font-semibold">
                  Correct Answer: {q.options[q.correctIndex]}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-violet-200/80">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 glass-card rounded-3xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-violet-500/12 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-300">
              Question {idx + 1} of {APTITUDE_QUESTIONS.length}
            </span>
            <span className="rounded-full bg-blue-500/12 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
              {current.category}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-amber-500/12 border border-amber-500/25 px-3 py-1.5 text-xs font-extrabold text-amber-600 dark:text-amber-300 font-mono">
            <Clock className="w-3.5 h-3.5" /> {formatDuration(secondsLeft)}
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
          {current.question}
        </h3>

        <div className="space-y-2.5">
          {current.options.map((opt, i) => {
            const selected = answers[current.id] === i;
            return (
              <button
                key={opt}
                onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: i }))}
                className={`w-full text-left flex items-center gap-3 rounded-2xl p-4 border text-sm font-semibold transition-all ${
                  selected
                    ? 'bg-gradient-to-r from-violet-600/15 to-blue-600/15 border-violet-500 text-violet-900 dark:text-white shadow-sm'
                    : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-100 hover:border-violet-400'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                    selected
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'bg-violet-500/10 text-violet-700 dark:text-violet-300'
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-violet-200/40 dark:border-white/10">
          <button
            onClick={() => setFlagged((prev) => ({ ...prev, [current.id]: !prev[current.id] }))}
            className={`btn-secondary !text-xs ${flagged[current.id] ? '!bg-amber-500/15 !border-amber-500/40 !text-amber-600' : ''}`}
          >
            <Flag className="w-3.5 h-3.5" /> {flagged[current.id] ? 'Flagged' : 'Flag for Review'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="btn-secondary !text-xs disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Prev
            </button>
            {idx < APTITUDE_QUESTIONS.length - 1 ? (
              <button onClick={() => setIdx((i) => i + 1)} className="btn-primary !text-xs">
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button onClick={handleSubmit} className="btn-primary !text-xs">
                Submit Assessment
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Palette */}
      <div className="lg:col-span-4 glass-card rounded-3xl p-5 flex flex-col justify-between gap-5">
        <div>
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">Question Palette</h4>
          <p className="text-xs text-slate-500 dark:text-violet-300/75 mb-4">
            {answeredCount}/{APTITUDE_QUESTIONS.length} answered
          </p>
          <div className="grid grid-cols-4 gap-2">
            {APTITUDE_QUESTIONS.map((q, i) => {
              const isAns = answers[q.id] !== undefined;
              const isFlag = flagged[q.id];
              const isCur = i === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => setIdx(i)}
                  className={`h-11 rounded-xl text-xs font-extrabold border transition ${
                    isCur
                      ? 'bg-gradient-to-br from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                      : isFlag
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                        : isAns
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={handleSubmit} className="btn-primary w-full py-3">
          Finish &amp; View Report
        </button>
      </div>
    </div>
  );
};

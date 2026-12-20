import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Code2, Lightbulb, Terminal } from 'lucide-react';
import { getCourseLesson } from '../data/courseContent';
import { RoadmapTopic } from '../data/mentorData';
import { ProgrammingLanguage } from '../types';

interface LessonPanelProps {
  topic: RoadmapTopic;
  language: ProgrammingLanguage;
  isComplete: boolean;
  onComplete: () => void;
  onOpenWorkspace: () => void;
}

export const LessonPanel: React.FC<LessonPanelProps> = ({
  topic,
  language,
  isComplete,
  onComplete,
  onOpenWorkspace,
}) => {
  const lesson = getCourseLesson(topic, language);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  return (
    <div className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
      <section className="rounded-2xl bg-gradient-to-br from-violet-500/10 to-blue-500/10 border border-violet-300/35 p-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
          <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-300" />
          Lesson notes
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-violet-100/90">{lesson.concept}</p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-violet-200/50 dark:border-white/10">
        <div className="flex items-center justify-between gap-2 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">
          <span className="inline-flex items-center gap-2"><Code2 className="h-4 w-4 text-violet-300" /> Syntax &amp; example</span>
          <button type="button" onClick={onOpenWorkspace} className="inline-flex items-center gap-1 text-[11px] text-violet-200 hover:text-white">
            Open in workspace
          </button>
        </div>
        <pre className="max-h-72 overflow-auto bg-[#0e0a24] p-4 text-xs leading-relaxed text-violet-100"><code>{lesson.example}</code></pre>
      </section>

      <section className="rounded-2xl border border-blue-300/40 bg-blue-500/5 p-4">
        <h3 className="flex items-center gap-2 text-xs font-extrabold text-blue-800 dark:text-blue-200">
          <Terminal className="h-4 w-4" /> Expected output
        </h3>
        <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-violet-100">{lesson.expectedOutput}</pre>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-violet-200/50 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4">
          <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">Practice question</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-violet-100/85">{lesson.practiceQuestion}</p>
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer font-bold text-violet-700 dark:text-violet-300">Show answer</summary>
            <p className="mt-2 leading-relaxed text-slate-600 dark:text-violet-100/75">{lesson.practiceAnswer}</p>
          </details>
        </div>

        <div className="rounded-2xl border border-violet-200/50 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4">
          <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">Quick quiz</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-violet-100/85">{lesson.quizQuestion}</p>
          <div className="mt-2 space-y-1.5">
            {lesson.quizOptions.map((option, index) => (
              <label key={option} className="flex cursor-pointer items-start gap-2 rounded-xl px-2 py-1.5 text-xs text-slate-700 hover:bg-violet-500/5 dark:text-violet-100/85">
                <input
                  type="radio"
                  name={`quiz-${topic.id}`}
                  checked={selectedOption === index}
                  onChange={() => {
                    setSelectedOption(index);
                    setChecked(false);
                  }}
                  className="mt-0.5 accent-violet-600"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={() => setChecked(true)}
            className="btn-secondary mt-2 !px-3 !py-1.5 !text-xs disabled:cursor-not-allowed disabled:opacity-50"
          >
            Check answer
          </button>
          {checked && selectedOption !== null && (
            <p className={`mt-2 text-xs leading-relaxed ${selectedOption === lesson.quizAnswer ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-200'}`}>
              {selectedOption === lesson.quizAnswer ? 'Correct! ' : 'Not quite. '}
              {lesson.quizExplanation}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-300/35 bg-emerald-500/5 p-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
          <Lightbulb className="h-4 w-4" /> Mini exercise
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-violet-100/85">{lesson.exercise}</p>
        <details className="mt-2 text-xs">
          <summary className="cursor-pointer font-bold text-emerald-700 dark:text-emerald-300">Need a hint?</summary>
          <p className="mt-2 leading-relaxed text-slate-600 dark:text-violet-100/75">{lesson.hint}</p>
        </details>
      </section>

      <button
        type="button"
        onClick={onComplete}
        className={isComplete ? 'btn-secondary w-full' : 'btn-primary w-full'}
      >
        <CheckCircle2 className="h-4 w-4" />
        {isComplete ? 'Lesson completed — mark in progress' : 'Complete lesson'}
      </button>
    </div>
  );
};

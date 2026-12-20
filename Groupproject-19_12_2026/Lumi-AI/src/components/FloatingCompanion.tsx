import React, { useRef, useState } from 'react';
import {
  X,
  Sparkles,
  Mic,
  Code2,
  Minimize2,
  Send,
  Volume2,
  VolumeX,
  Loader2,
  BriefcaseBusiness,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RobotCompanion } from './RobotCompanion';
import { RobotExpression } from '../types';
import { sendMentorChat } from '../utils/mentorApi';
import { useSpeech } from '../utils/useSpeech';

interface CompanionMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'ai' | 'guided';
}

const STATE_BUTTONS: { expr: RobotExpression; label: string; msg: string }[] = [
  { expr: 'idle', label: 'Idle', msg: 'Ready whenever you want to learn or practice!' },
  { expr: 'talking', label: 'Speak', msg: 'I can read tips aloud and guide your interview answers.' },
  { expr: 'thinking', label: 'Think', msg: 'Let me break that question into smaller steps…' },
  { expr: 'explaining', label: 'Explain', msg: 'Ask me any concept doubt and I’ll walk through it.' },
  { expr: 'happy', label: 'Happy', msg: 'Awesome momentum! You’re getting sharper every session.' },
  { expr: 'confused', label: 'Confused', msg: 'Wait—let’s revisit that idea slowly together!' },
  { expr: 'encouraging', label: 'Encourage', msg: 'Mistakes are part of mastery. Try a smaller example!' },
  { expr: 'interviewer', label: 'Interview', msg: 'Switching to Interviewer Mode. Ready for a mock round?' },
];

function buildGuidedFallback(query: string, weakTopics: string[]): { reply: string; expr: RobotExpression } {
  const q = query.toLowerCase();
  if (q.includes('weak') || q.includes('improve') || q.includes('recommend')) {
    if (weakTopics.length > 0) {
      return {
        reply: `Based on your shared skill profile, prioritize reviewing: ${weakTopics.slice(0, 3).join(', ')}. Tap "Code Lab" to practice with examples, then re-test yourself!`,
        expr: 'explaining',
      };
    }
    return {
      reply: 'You have no flagged weak topics yet! Try a Technical Mock Interview to surface targeted areas for improvement.',
      expr: 'encouraging',
    };
  }
  if (q.includes('interview') || q.includes('hr') || q.includes('star')) {
    return {
      reply: 'For interviews, structure answers clearly (STAR for behavioral, tradeoffs + complexity for technical). Launch the AI Interview Room for a live timed round!',
      expr: 'interviewer',
    };
  }
  if (q.includes('inheritance') || q.includes('oop')) {
    return {
      reply: 'Inheritance lets a child class reuse attributes and methods from a parent class (e.g., `class Dog(Animal):`). Use `super()` to call the parent constructor, and prefer composition when classes aren’t a true "is-a" relationship.',
      expr: 'explaining',
    };
  }
  return {
    reply: `Great question! I’m currently in offline guided mode (add your LLM API key in backend/.env for full live AI replies). Tip: open Learn Coding for step-by-step practice, or ask me about your weak topics or interview prep!`,
    expr: 'encouraging',
  };
}

export const FloatingCompanion: React.FC = () => {
  const {
    settings,
    updateSettings,
    robotExpression,
    robotMessage,
    setRobotState,
    setActivePage,
    launchInterviewRoom,
    activePage,
    skillProfile,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatLog, setChatLog] = useState<CompanionMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! Ask me a coding doubt, request study recommendations, or jump straight into a mock interview.',
      source: 'guided',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { speak, stopSpeaking, isSpeaking } = useSpeech(settings.speechRate);

  if (!settings.companionVisible || activePage === 'interview-room') return null;

  const activeWeak = skillProfile.weakTopics
    .filter((w) => w.status !== 'reassessed_passed')
    .map((w) => w.topic);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || loading) return;
    setChatInput('');

    setChatLog((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setLoading(true);
    setRobotState('thinking', 'Thinking through your question…');

    let replyText = '';
    let nextExpr: RobotExpression = 'explaining';
    let source: 'ai' | 'guided' = 'ai';

    try {
      const res = await sendMentorChat({
        message: text,
        language: 'Python',
        level: 'Intermediate',
        topic: activeWeak[0] || 'General Coding & Interview Prep',
        mode: 'chat',
        history: chatLog.slice(-6).map((m) => ({ role: m.role, content: m.text })),
      });
      replyText = res.reply;
      nextExpr = res.suggestedState === 'happy' ? 'happy' : res.suggestedState === 'encouraging' ? 'encouraging' : 'explaining';
    } catch {
      const fb = buildGuidedFallback(text, activeWeak);
      replyText = fb.reply;
      nextExpr = fb.expr;
      source = 'guided';
    }

    setLoading(false);
    setChatLog((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: replyText, source }]);
    setRobotState(settings.voiceEnabled ? 'talking' : nextExpr, replyText.slice(0, 140));

    if (settings.voiceEnabled) {
      speak(replyText.slice(0, 320), () => setRobotState(nextExpr));
    }
    window.setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6 flex flex-col items-end gap-3">
      {open && (
        <div className="glass-card w-[340px] sm:w-96 rounded-3xl p-4 animate-scale-in border-violet-300/50 dark:border-violet-500/30 shadow-glow flex flex-col gap-3 max-h-[80vh]">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <RobotCompanion
                expression={isSpeaking ? 'talking' : robotExpression}
                size="sm"
                animated
                speakingRing={isSpeaking}
              />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  Lumi AI <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                </p>
                <p className="text-[11px] font-medium text-violet-600 dark:text-violet-300">
                  Interactive Robot Companion
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  updateSettings({ voiceEnabled: !settings.voiceEnabled });
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-500/10 hover:text-violet-600 transition"
                title={settings.voiceEnabled ? 'Mute voice output' : 'Enable voice output'}
              >
                {settings.voiceEnabled ? <Volume2 className="w-4 h-4 text-violet-600" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-500/10 hover:text-violet-600 transition"
                aria-label="Minimize Lumi"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Current status bubble */}
          <div className="rounded-2xl bg-violet-50/90 dark:bg-white/5 border border-violet-200/60 dark:border-white/10 px-3 py-2 text-[11px] leading-relaxed text-slate-700 dark:text-violet-100">
            “{robotMessage}”
          </div>

          {/* Mini chat log */}
          <div ref={scrollRef} className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {chatLog.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-8 bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                    : 'mr-4 bg-white/80 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-100'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.source && m.role === 'assistant' && (
                  <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {m.source === 'ai' ? 'Live AI Reply' : 'Guided Fallback'}
                  </p>
                )}
              </div>
            ))}
            {loading && (
              <div className="mr-8 flex items-center gap-2 rounded-2xl bg-violet-500/10 px-3 py-2 text-xs text-violet-700 dark:text-violet-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Lumi is thinking…
              </div>
            )}
          </div>

          {/* Input form */}
          <form onSubmit={handleSend} className="flex items-center gap-1.5">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a doubt or study tip…"
              className="input-glass !py-2 !text-xs flex-1"
            />
            <button
              type="submit"
              disabled={loading || !chatInput.trim()}
              className="btn-primary !p-2 !rounded-xl disabled:opacity-50"
              aria-label="Send message to Lumi"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Character State Controls (all 8 states) */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Character States
            </p>
            <div className="grid grid-cols-4 gap-1">
              {STATE_BUTTONS.map((m) => (
                <button
                  key={m.expr}
                  onClick={() => setRobotState(m.expr, m.msg)}
                  className={`rounded-lg px-1.5 py-1 text-[10px] font-semibold border transition ${
                    robotExpression === m.expr
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                      : 'bg-white/60 dark:bg-white/5 border-violet-200/60 dark:border-white/10 text-slate-700 dark:text-violet-200 hover:border-violet-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation guidance */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => {
                setActivePage('coding');
                setOpen(false);
              }}
              className="btn-secondary !py-1.5 !px-2 !text-[11px]"
            >
              <Code2 className="w-3.5 h-3.5" /> Code Lab
            </button>
            <button
              onClick={() => {
                setActivePage('interviews');
                setOpen(false);
              }}
              className="btn-secondary !py-1.5 !px-2 !text-[11px]"
            >
              <BriefcaseBusiness className="w-3.5 h-3.5" /> Labs
            </button>
            <button
              onClick={() => {
                launchInterviewRoom();
                setOpen(false);
              }}
              className="btn-primary !py-1.5 !px-2 !text-[11px]"
            >
              <Mic className="w-3.5 h-3.5" /> AI Room
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-2 rounded-full p-1 pr-3.5 glass-card shadow-glow hover:scale-105 transition-transform border-violet-300/60 dark:border-violet-400/35"
        title="Open Lumi AI Companion"
      >
        <RobotCompanion expression={isSpeaking ? 'talking' : robotExpression} size="xs" animated={!open} />
        <div className="hidden sm:flex flex-col items-start text-left">
          <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">Lumi AI</span>
          <span className="text-[10px] font-medium text-violet-600 dark:text-violet-300 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {activeWeak.length > 0 ? `${activeWeak.length} review tip${activeWeak.length > 1 ? 's' : ''}` : 'Ask me'}
          </span>
        </div>
        {open && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white shadow">
            <X className="h-3 w-3" />
          </span>
        )}
      </button>
    </div>
  );
};

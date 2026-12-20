import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  Compass,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  Trash2,
  Wifi,
  WifiOff,
  KeyRound,
  HelpCircle,
  Bug,
  Lightbulb,
} from 'lucide-react';
import { LANGUAGE_META } from '../data/codingData';
import { ROADMAPS_BY_LANGUAGE, SUGGESTED_PROMPTS } from '../data/mentorData';
import { Difficulty, ProgrammingLanguage, RobotExpression } from '../types';
import {
  fetchMentorHealth,
  MentorChatTurn,
  MentorHealth,
  MentorMode,
  sendMentorChat,
} from '../utils/mentorApi';
import { runWorkspaceCode, WorkspaceRunResult } from '../utils/pythonDemoRunner';
import { useApp } from '../context/AppContext';
import { RobotCompanion } from '../components/RobotCompanion';
import { MentorMessageBody } from '../components/MentorMessageBody';
import { LessonPanel } from '../components/LessonPanel';

type LumiState = 'idle' | 'thinking' | 'explaining' | 'happy' | 'encouraging';

const LUMI_STATE_MAP: Record<
  LumiState,
  { expr: RobotExpression; label: string; color: string; defaultBubble: string }
> = {
  idle: {
    expr: 'idle',
    label: 'Idle',
    color: 'bg-blue-500/12 text-blue-600 dark:text-blue-300 border-blue-400/25',
    defaultBubble: 'I’m ready whenever you are! Pick a topic or ask me anything.',
  },
  thinking: {
    expr: 'thinking',
    label: 'Thinking',
    color: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-400/30',
    defaultBubble: 'Hmm, let me craft the clearest explanation for you…',
  },
  explaining: {
    expr: 'talking',
    label: 'Explaining',
    color: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-400/30',
    defaultBubble: 'Take a look at the explanation & code example in chat!',
  },
  happy: {
    expr: 'happy',
    label: 'Happy',
    color: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-400/30',
    defaultBubble: 'Awesome work! You’re mastering this like a pro!',
  },
  encouraging: {
    expr: 'tryagain',
    label: 'Encouraging',
    color: 'bg-amber-500/12 text-amber-600 dark:text-amber-300 border-amber-400/30',
    defaultBubble: 'No worries at all! Mistakes help your brain lock it in. Try again!',
  },
};

interface MentorProgress {
  selectedLanguage: ProgrammingLanguage;
  selectedLevel: Difficulty;
  completedTopicIds: string[];
  attemptedQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  weakTopics: string[];
}

const PROGRESS_KEY = 'lumi_mentor_progress_v1';

const DEFAULT_PROGRESS: MentorProgress = {
  selectedLanguage: 'python',
  selectedLevel: 'Beginner',
  completedTopicIds: [],
  attemptedQuestions: 0,
  correctAnswers: 0,
  incorrectAnswers: 0,
  weakTopics: [],
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  content: string;
  mode?: string;
  providerLabel?: string;
  verdict?: 'correct' | 'incorrect' | null;
  retryPayload?: { text: string; mode: MentorMode };
}

const LANGUAGES: ProgrammingLanguage[] = ['python', 'java', 'c', 'cpp', 'javascript'];
const LEVELS: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

function loadProgress(): MentorProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...(JSON.parse(raw) as Partial<MentorProgress>) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export const LearnCodingPage: React.FC = () => {
  const {
    settings,
    setRobotState,
    recordLearningActivity,
    pushToast,
    mentorBridgeRequest,
    clearMentorBridgeRequest,
    markWeakTopicStatus,
    addWeakTopic,
  } = useApp();

  const [progress, setProgress] = useState<MentorProgress>(() => loadProgress());
  const language = progress.selectedLanguage;
  const level = progress.selectedLevel;

  const roadmap = ROADMAPS_BY_LANGUAGE[language];
  const [selectedTopicId, setSelectedTopicId] = useState<string>(roadmap[0].id);
  const topic = useMemo(
    () => roadmap.find((t) => t.id === selectedTopicId) || roadmap[0],
    [roadmap, selectedTopicId],
  );

  // Code workspace state
  const [code, setCode] = useState<string>(topic.starterCode);
  const [runResult, setRunResult] = useState<WorkspaceRunResult | null>(null);
  const [activeCenterTab, setActiveCenterTab] = useState<'lesson' | 'mentor' | 'workspace'>('lesson');

  // Lumi character state & speech bubble
  const [lumiState, setLumiState] = useState<LumiState>('idle');
  const [bubbleText, setBubbleText] = useState<string>(
    'Pick a topic on the left and ask me anything about coding!',
  );

  // Chat & Backend Health
  const [health, setHealth] = useState<MentorHealth | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activePracticeQ, setActivePracticeQ] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Persist progress in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota issues
    }
  }, [progress]);

  // Keep topic synchronized when language changes
  useEffect(() => {
    const nextList = ROADMAPS_BY_LANGUAGE[language];
    if (!nextList.some((t) => t.id === selectedTopicId)) {
      setSelectedTopicId(nextList[0].id);
    }
  }, [language, selectedTopicId]);

  // Sync starter code when switching topic
  useEffect(() => {
    setCode(topic.starterCode);
    setRunResult(null);
    setActivePracticeQ(null);
  }, [topic.id]);

  // Check FastAPI backend health on mount
  const checkBackend = async () => {
    setCheckingHealth(true);
    const res = await fetchMentorHealth();
    setHealth(res);
    setCheckingHealth(false);
  };

  useEffect(() => {
    checkBackend();
  }, []);

  // Consume weak-topic bridge request transferred from Mock Interview / Interview Room
  useEffect(() => {
    if (!mentorBridgeRequest) return;
    const req = mentorBridgeRequest;
    const targetLang = req.language || 'python';
    const nextList = ROADMAPS_BY_LANGUAGE[targetLang];
    const match =
      nextList.find((t) => req.topic.toLowerCase().includes(t.title.toLowerCase())) ||
      nextList.find((t) => t.title.toLowerCase().includes(req.topic.toLowerCase().split(' ')[0])) ||
      nextList[0];

    setProgress((prev) => {
      const weak = new Set(prev.weakTopics);
      weak.add(req.topic);
      return {
        ...prev,
        selectedLanguage: targetLang,
        weakTopics: Array.from(weak),
      };
    });
    if (match) setSelectedTopicId(match.id);
    if (req.codeExample) setCode(req.codeExample);
    setActiveCenterTab('mentor');

    const introContent =
      `### Focus Topic from Your Interview: ${req.topic}\n\n` +
      `${req.reason}\n\n` +
      (req.explanation ? `**Quick Concept Recap:**\n${req.explanation}\n\n` : '') +
      (req.codeExample ? `**Code Example (${LANGUAGE_META[targetLang].name}):**\n\`\`\`${targetLang}\n${req.codeExample}\n\`\`\`\n\n` : '') +
      `I’ve loaded the snippet into your Code Workspace! Click **"Give me a practice question"** when you’re ready to reassess your understanding.`;

    setMessages((prev) => [
      ...prev,
      {
        id: `bridge-${Date.now()}`,
        role: 'assistant',
        content: introContent,
        mode: 'From Interview',
        providerLabel: 'Shared Skill Profile',
      },
    ]);
    setCharacter('explaining', `Let’s master "${req.topic}" together! Try the example, then practice a quick question.`);
    clearMentorBridgeRequest();
  }, [mentorBridgeRequest, clearMentorBridgeRequest]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const setCharacter = (state: LumiState, message?: string) => {
    setLumiState(state);
    const text = message || LUMI_STATE_MAP[state].defaultBubble;
    setBubbleText(text);
    setRobotState(LUMI_STATE_MAP[state].expr, text);
  };

  const handleLanguageChange = (nextLang: ProgrammingLanguage) => {
    setProgress((p) => ({ ...p, selectedLanguage: nextLang }));
    setCharacter('idle', `Switched to ${LANGUAGE_META[nextLang].name}! Ready to learn together.`);
  };

  const handleLevelChange = (nextLevel: Difficulty) => {
    setProgress((p) => ({ ...p, selectedLevel: nextLevel }));
    setCharacter('idle', `Adjusting my explanations to ${nextLevel} level!`);
  };

  const handleSelectTopic = (id: string) => {
    const found = roadmap.find((t) => t.id === id);
    if (!found) return;
    setSelectedTopicId(id);
    setCharacter('idle', `Let’s explore "${found.title}" in ${LANGUAGE_META[language].name}!`);
  };

  const toggleTopicComplete = (topicId: string, topicTitle: string) => {
    setProgress((prev) => {
      const done = prev.completedTopicIds.includes(topicId);
      const nextIds = done
        ? prev.completedTopicIds.filter((x) => x !== topicId)
        : [...prev.completedTopicIds, topicId];
      if (!done) {
        recordLearningActivity({
          kind: 'lesson',
          title: `Completed ${topicTitle}`,
          detail: `${LANGUAGE_META[language].name} • ${level} track lesson`,
          language,
          score: 100,
          xp: 50,
          metadata: { topicId },
        });
        pushToast({ title: '+50 XP earned', message: `Completed ${topicTitle}`, tone: 'green' });
        setCharacter('happy', `Woohoo! "${topicTitle}" marked complete! (+50 XP)`);
      } else {
        setCharacter('idle', `Marked "${topicTitle}" back to in-progress.`);
      }
      return { ...prev, completedTopicIds: nextIds };
    });
  };

  const handleSend = async (rawText: string, mode: MentorMode = 'chat') => {
    const text = rawText.trim();
    if (!text) {
      setInputError('Please enter a question or pick a suggested prompt first.');
      setCharacter('encouraging', 'Type a quick question and I’ll walk you right through it!');
      return;
    }

    setInputError(null);
    const effectiveMode: MentorMode =
      mode === 'chat' && activePracticeQ ? 'check_answer' : mode;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      mode: effectiveMode === 'check_answer' ? 'Answer Attempt' : undefined,
    };

    const historyTurns: MentorChatTurn[] = messages
      .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } => m.role === 'user' || m.role === 'assistant')
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setActiveCenterTab('mentor');
    setCharacter('thinking', `Thinking about your ${LANGUAGE_META[language].name} question on ${topic.title}…`);

    try {
      const data = await sendMentorChat({
        message: text,
        language: LANGUAGE_META[language].name,
        level,
        topic: topic.title,
        code,
        mode: effectiveMode,
        history: historyTurns,
        practiceQuestion: effectiveMode === 'check_answer' ? activePracticeQ ?? undefined : undefined,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        mode:
          effectiveMode === 'check_answer'
            ? data.verdict === 'correct'
              ? 'Correct!'
              : 'Keep Going'
            : effectiveMode === 'practice'
              ? 'Practice Question'
              : effectiveMode === 'line_by_line'
                ? 'Line-by-Line'
                : effectiveMode === 'debug'
                  ? 'Debug Review'
                  : effectiveMode === 'hint'
                    ? 'Hint'
                    : effectiveMode === 'simpler'
                      ? 'Simplified'
                      : 'Lumi AI',
        providerLabel: `${data.provider} • ${data.model}`,
        verdict: data.verdict ?? null,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Track real practice question evaluation progress
      if (effectiveMode === 'practice') {
        setActivePracticeQ(data.reply);
        setCharacter('happy', 'Ooh, I generated a practice question! Reply with your answer to test yourself.');
      } else if (effectiveMode === 'check_answer') {
        const isCorrect = data.verdict === 'correct';
        setProgress((prev) => {
          const weak = new Set(prev.weakTopics);
          if (isCorrect) {
            weak.delete(topic.title);
          } else {
            weak.add(topic.title);
          }
          return {
            ...prev,
            attemptedQuestions: prev.attemptedQuestions + 1,
            correctAnswers: prev.correctAnswers + (isCorrect ? 1 : 0),
            incorrectAnswers: prev.incorrectAnswers + (isCorrect ? 0 : 1),
            weakTopics: Array.from(weak),
          };
        });

        if (isCorrect) {
          recordLearningActivity({
            kind: 'exercise',
            title: `Solved practice: ${topic.title}`,
            detail: `${LANGUAGE_META[language].name} • Verified correct by AI Mentor`,
            language,
            score: 100,
            xp: 40,
          });
          pushToast({ title: '+40 XP earned', message: `Correct practice answer on ${topic.title}`, tone: 'green' });
          markWeakTopicStatus(topic.title, 'reassessed_passed');
          setCharacter('happy', 'Spot on! You nailed that practice question and updated your skill profile! (+40 XP)');
          setActivePracticeQ(null);
        } else {
          recordLearningActivity({
            kind: 'exercise',
            title: `Practiced: ${topic.title}`,
            detail: `${LANGUAGE_META[language].name} • Needs another review`,
            language,
            score: 40,
            xp: 10,
          });
          addWeakTopic({
            topic: topic.title,
            language,
            source: 'coding_mentor',
            severity: 'medium',
            reason: `Needs additional practice after an incorrect attempt on ${topic.title}.`,
          });
          setCharacter(
            'encouraging',
            'Close effort! Read my hint above and try again — I added this topic to your review list.',
          );
        }
      } else if (data.suggestedState === 'encouraging') {
        setCharacter('encouraging', 'Take your time — check the simpler breakdown I wrote for you.');
      } else if (data.suggestedState === 'happy') {
        setCharacter('happy', 'Nice question! Take a look at what I prepared.');
      } else {
        setCharacter('explaining', `Here’s your ${level.toLowerCase()}-level explanation for ${topic.title}!`);
      }

      // Refresh health pill if previously offline/unconfigured
      if (!health?.configured) {
        checkBackend();
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to reach the AI backend.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          content: errMsg,
          retryPayload: { text, mode: effectiveMode },
        },
      ]);
      setCharacter(
        'encouraging',
        'I couldn’t reach the AI backend right now. Check the API key banner above and retry!',
      );
      checkBackend();
    } finally {
      setLoading(false);
    }
  };

  const handleRunCode = () => {
    setCharacter('thinking', `Checking your ${LANGUAGE_META[language].name} code…`);
    window.setTimeout(() => {
      const res = runWorkspaceCode(code, language);
      setRunResult(res);
      if (res.ok) {
        setCharacter(
          'happy',
          language === 'javascript'
            ? 'Code ran cleanly in the JS sandbox!'
            : 'Syntax checks passed in Demonstration Mode!',
        );
      } else {
        setCharacter('encouraging', 'I spotted an error! Check the error panel or click “Debug with Lumi”.');
      }
    }, 250);
  };

  const handleLoadCodeFromChat = (snippet: string, langHint?: string) => {
    setCode(snippet);
    setActiveCenterTab('workspace');
    if (langHint) {
      const norm = langHint.toLowerCase();
      if (norm.includes('py')) setProgress((p) => ({ ...p, selectedLanguage: 'python' }));
      else if (norm.includes('js') || norm.includes('javascript')) setProgress((p) => ({ ...p, selectedLanguage: 'javascript' }));
      else if (norm === 'java') setProgress((p) => ({ ...p, selectedLanguage: 'java' }));
      else if (norm === 'cpp' || norm === 'c++') setProgress((p) => ({ ...p, selectedLanguage: 'cpp' }));
      else if (norm === 'c') setProgress((p) => ({ ...p, selectedLanguage: 'c' }));
    }
    pushToast({ title: 'Loaded into Editor', message: 'Ready to inspect and run in Coding Workspace.', tone: 'violet' });
    setCharacter('happy', 'Loaded that code snippet right into your workspace!');
  };

  const completedInLang = roadmap.filter((t) => progress.completedTopicIds.includes(t.id)).length;
  const roadmapPct = Math.round((completedInLang / roadmap.length) * 100);
  const accuracyPct =
    progress.attemptedQuestions > 0
      ? Math.round((progress.correctAnswers / progress.attemptedQuestions) * 100)
      : 0;

  // Group roadmap topics by stage for clean visual hierarchy
  const stages = useMemo(() => {
    const map = new Map<string, typeof roadmap>();
    roadmap.forEach((t) => {
      if (!map.has(t.stage)) map.set(t.stage, []);
      map.get(t.stage)!.push(t);
    });
    return Array.from(map.entries());
  }, [roadmap]);

  const codeLines = code.split('\n');
  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const t = e.currentTarget;
      const start = t.selectionStart;
      const end = t.selectionEnd;
      const pad = ' '.repeat(settings.editorTabSize || 4);
      const next = code.substring(0, start) + pad + code.substring(end);
      setCode(next);
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = start + pad.length;
      });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Main 3-Column Lumi AI Coding Mentor Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT: SYLLABUS, LANGUAGE, LEVEL & ROADMAP ================= */}
        <aside className="xl:col-span-3 glass-card rounded-3xl p-4 space-y-4">
          {/* Language Selection */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 mb-2">
              Programming Language
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 xl:grid-cols-3 gap-1.5">
              {LANGUAGES.map((lang) => {
                const active = lang === language;
                return (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`rounded-xl px-2 py-2 text-[11px] font-bold border transition ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                        : 'bg-white/60 dark:bg-white/5 border-violet-200/50 dark:border-white/10 text-slate-700 dark:text-violet-200 hover:border-violet-400'
                    }`}
                  >
                    {LANGUAGE_META[lang].name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Learning Level */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 mb-2">
              Lumi Explanation Level
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-violet-500/8 dark:bg-white/5 p-1 border border-violet-200/40 dark:border-white/10">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => handleLevelChange(lvl)}
                  className={`rounded-xl py-1.5 text-[11px] font-bold transition ${
                    level === lvl
                      ? 'bg-white dark:bg-violet-600 text-violet-700 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-violet-200/75'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Roadmap Header */}
          <div className="pt-1 border-t border-violet-200/40 dark:border-white/10">
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-violet-500" /> {LANGUAGE_META[language].name} Roadmap
              </h3>
              <span className="text-[11px] font-bold text-violet-600 dark:text-violet-300">
                {completedInLang}/{roadmap.length}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden mb-3">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-500"
                style={{ width: `${roadmapPct}%` }}
              />
            </div>

            {/* Organized Topic Roadmap */}
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {stages.map(([stageName, topics]) => (
                <div key={stageName} className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-violet-300/60 px-1">
                    {stageName}
                  </p>
                  {topics.map((item) => {
                    const isSelected = item.id === topic.id;
                    const isDone = progress.completedTopicIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`group rounded-2xl border p-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-br from-violet-600/12 to-blue-600/12 border-violet-500/50 shadow-sm'
                            : 'bg-white/45 dark:bg-white/5 border-violet-200/40 dark:border-white/10 hover:border-violet-400/50'
                        }`}
                        onClick={() => handleSelectTopic(item.id)}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTopicComplete(item.id, item.title);
                            }}
                            className="mt-0.5 shrink-0"
                            title={isDone ? 'Mark incomplete' : 'Mark complete'}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Circle className="w-4 h-4 text-violet-400 hover:text-emerald-500 transition" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {item.title}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 dark:text-violet-300/70 font-semibold">
                              <span>{item.level}</span>
                              <span>{item.duration}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* ================= CENTER: AI MENTOR CHAT & CODING WORKSPACE ================= */}
        <section className="xl:col-span-6 space-y-4 min-w-0">
          {/* Active Topic + Backend Status Header */}
          <div className="glass-card rounded-3xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-500/12 px-2.5 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                    {LANGUAGE_META[language].name} • {topic.level} lesson
                  </span>
                  <span className="rounded-full bg-blue-500/12 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                    {topic.stage}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{topic.title}</h2>
                <p className="text-xs text-slate-600 dark:text-violet-200/80">{topic.summary}</p>
              </div>

              {/* Tab switcher */}
              <div className="flex items-center gap-1 rounded-2xl bg-violet-500/8 dark:bg-white/5 p-1 border border-violet-200/40 dark:border-white/10">
                <button
                  onClick={() => setActiveCenterTab('lesson')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    activeCenterTab === 'lesson'
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-violet-200/75'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Lesson
                </button>
                <button
                  onClick={() => setActiveCenterTab('mentor')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    activeCenterTab === 'mentor'
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-violet-200/75'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> AI Chat
                </button>
                <button
                  onClick={() => setActiveCenterTab('workspace')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    activeCenterTab === 'workspace'
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-violet-200/75'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" /> Code Workspace
                </button>
              </div>
            </div>

            {/* Honest Real-AI Connection Status Bar */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 text-[11px] font-semibold border ${
                checkingHealth
                  ? 'bg-violet-500/5 border-violet-200/50 text-slate-600 dark:text-violet-200'
                  : health?.configured
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                    : health
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200'
                      : 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                {checkingHealth ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : health?.configured ? (
                  <Wifi className="w-3.5 h-3.5 shrink-0" />
                ) : health ? (
                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {checkingHealth
                    ? 'Checking Lumi AI FastAPI backend…'
                    : health?.configured
                      ? `Live AI Connected • ${health.provider} (${health.model})`
                      : health
                        ? 'Backend online — add LLM_API_KEY in backend/.env to enable real AI replies'
                        : 'FastAPI backend offline (start uvicorn main:app in backend/ on port 8000)'}
                </span>
              </span>
              <button
                type="button"
                onClick={checkBackend}
                className="inline-flex items-center gap-1 rounded-lg bg-white/60 dark:bg-white/10 px-2 py-0.5 text-[10px] font-bold hover:opacity-80 transition shrink-0"
              >
                <RefreshCw className="w-3 h-3" /> Check
              </button>
            </div>
          </div>

          {activeCenterTab === 'lesson' && (
            <LessonPanel
              key={`${language}-${topic.id}`}
              topic={topic}
              language={language}
              isComplete={progress.completedTopicIds.includes(topic.id)}
              onComplete={() => toggleTopicComplete(topic.id, topic.title)}
              onOpenWorkspace={() => setActiveCenterTab('workspace')}
            />
          )}

          {/* ===== AI MENTOR CHAT VIEW ===== */}
          {activeCenterTab === 'mentor' && (
            <div className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col min-h-[500px] max-h-[680px]">
              {/* Suggested Prompt Chips */}
              <div className="flex flex-wrap gap-1.5 pb-3 border-b border-violet-200/40 dark:border-white/10">
                {SUGGESTED_PROMPTS.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend(sp.prompt, sp.mode)}
                    className="rounded-full bg-violet-500/8 dark:bg-white/6 border border-violet-300/40 dark:border-white/10 px-3 py-1.5 text-[11px] font-semibold text-violet-800 dark:text-violet-100 hover:bg-violet-500/15 hover:border-violet-400 transition disabled:opacity-50"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>

              {/* Conversation Stream */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1">
                {messages.length === 0 && (
                  <div className="my-8 text-center space-y-3 px-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-blue-500/15 text-violet-600 dark:text-violet-300">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Ask Lumi AI anything about {topic.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-violet-300/80 max-w-md mx-auto">
                      Every response is generated live by your configured LLM via the FastAPI backend—never hardcoded. Try asking:
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSend(topic.samplePrompt, 'explain')}
                      className="btn-primary !text-xs mt-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> “{topic.samplePrompt}”
                    </button>
                  </div>
                )}

                {messages.map((m) => {
                  if (m.role === 'error') {
                    return (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-rose-400/35 bg-rose-500/8 p-3.5 text-xs text-rose-700 dark:text-rose-200 space-y-2"
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                          <div className="flex-1 space-y-1">
                            <p className="font-bold">Could not generate AI response</p>
                            <p className="leading-relaxed">{m.content}</p>
                          </div>
                        </div>
                        {m.retryPayload && (
                          <button
                            type="button"
                            onClick={() => handleSend(m.retryPayload!.text, m.retryPayload!.mode)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 px-2.5 py-1 text-[11px] font-bold"
                          >
                            <RefreshCw className="w-3 h-3" /> Retry Request
                          </button>
                        )}
                      </div>
                    );
                  }

                  if (m.role === 'user') {
                    return (
                      <div key={m.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-xs sm:text-[13px] text-white shadow-sm">
                          {m.mode && (
                            <span className="inline-block mb-1 rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                              {m.mode}
                            </span>
                          )}
                          <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={m.id} className="flex justify-start">
                      <div className="max-w-[95%] rounded-2xl rounded-tl-sm bg-violet-50/90 dark:bg-white/6 border border-violet-200/60 dark:border-white/10 p-4 text-slate-800 dark:text-violet-100">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              m.verdict === 'correct'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : m.verdict === 'incorrect'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                            }`}
                          >
                            <Sparkles className="w-3 h-3" /> {m.mode || 'Lumi AI'}
                          </span>
                          {m.providerLabel && (
                            <span className="text-[10px] font-mono text-slate-400 dark:text-violet-300/60">
                              {m.providerLabel}
                            </span>
                          )}
                        </div>
                        <MentorMessageBody content={m.content} onLoadCode={handleLoadCodeFromChat} />
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-center gap-2.5 rounded-2xl bg-violet-500/8 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 px-4 py-3 text-xs font-semibold text-violet-700 dark:text-violet-200 w-fit">
                    <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                    Lumi AI is generating your {level.toLowerCase()} response…
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Active Practice Question Banner */}
              {activePracticeQ && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <span>Practice mode active — your next message will be checked by Lumi AI!</span>
                  <button
                    type="button"
                    onClick={() => setActivePracticeQ(null)}
                    className="underline text-[10px] font-bold"
                  >
                    Exit
                  </button>
                </div>
              )}

              {/* Chat Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input, 'chat');
                }}
                className="pt-2 border-t border-violet-200/40 dark:border-white/10 space-y-1.5"
              >
                {inputError && (
                  <p className="text-[11px] font-semibold text-rose-500">{inputError}</p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (inputError) setInputError(null);
                    }}
                    placeholder={
                      activePracticeQ
                        ? 'Type your answer to the practice question…'
                        : `Ask Lumi AI about ${topic.title} (${LANGUAGE_META[language].name})…`
                    }
                    className="input-glass flex-1 text-xs sm:text-sm"
                    disabled={loading}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary !px-4 !py-2.5 disabled:opacity-50"
                    aria-label="Send message"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMessages([]);
                        setActivePracticeQ(null);
                        setCharacter('idle', 'Fresh conversation started! What should we explore?');
                      }}
                      className="btn-secondary !p-2.5"
                      title="Clear conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* ===== INTERACTIVE CODING WORKSPACE VIEW ===== */}
          {activeCenterTab === 'workspace' && (
            <div className="space-y-4">
              <div className="glass-card rounded-3xl overflow-hidden border-violet-300/40 dark:border-violet-500/25">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900 text-slate-200 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <select
                      value={language}
                      onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
                      className="rounded-lg bg-white/10 px-2 py-1 font-mono text-xs font-semibold text-violet-200 outline-none"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l} className="text-slate-900">
                          main{LANGUAGE_META[l].ext} ({LANGUAGE_META[l].name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                      language === 'javascript'
                        ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                    }`}
                  >
                    {language === 'javascript' ? 'Live JS Sandbox' : 'Demonstration Mode (Safe Preview)'}
                  </span>
                </div>

                {/* Line-numbered Code Editor */}
                <div
                  className="flex bg-[#0e0a24] text-violet-50 font-mono overflow-x-auto"
                  style={{ fontSize: `${settings.editorFontSize}px` }}
                >
                  <div className="select-none py-4 px-3 text-right text-slate-500/80 border-r border-white/10 bg-black/20 leading-6">
                    {codeLines.map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck={false}
                    className="flex-1 min-h-[290px] bg-transparent p-4 outline-none resize-y leading-6 font-mono text-violet-100 caret-violet-400 whitespace-pre"
                  />
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white/80 dark:bg-[#140e2f] border-t border-violet-200/40 dark:border-white/10">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCode(topic.starterCode);
                        setRunResult(null);
                        setCharacter('idle', 'Reset back to the starter code!');
                      }}
                      className="btn-secondary !py-2 !px-3 !text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSend('Explain this code line by line.', 'line_by_line')}
                      className="btn-secondary !py-2 !px-3 !text-xs"
                    >
                      <Lightbulb className="w-3.5 h-3.5" /> Explain Line by Line
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSend('Debug my current code and explain any issues.', 'debug')}
                      className="btn-secondary !py-2 !px-3 !text-xs"
                    >
                      <Bug className="w-3.5 h-3.5" /> Debug with Lumi
                    </button>
                  </div>
                  <button type="button" onClick={handleRunCode} className="btn-primary !py-2 !px-4 !text-xs">
                    <Play className="w-3.5 h-3.5" /> Run Code
                  </button>
                </div>
              </div>

              {/* Output & Error Console */}
              <div className="glass-card rounded-3xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-violet-200/40 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                    <Terminal className="w-4 h-4 text-violet-500" /> Lumi Console Output
                  </span>
                  {runResult && (
                    <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-violet-300">
                      {runResult.modeLabel} • {runResult.runtimeMs}ms
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="rounded-2xl bg-[#0e0a24] p-4 font-mono text-xs min-h-[120px] whitespace-pre-wrap">
                    {!runResult ? (
                      <span className="text-slate-400">
                        Click “Run Code” to preview output safely.{' '}
                        {language !== 'javascript' &&
                          '(Python/Java/C/C++ use safe client-side Demonstration Mode — no arbitrary code is executed on the backend.)'}
                      </span>
                    ) : runResult.stderr ? (
                      <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5" /> Error Detected
                        </span>
                        <p className="text-rose-300">{runResult.stderr}</p>
                        {runResult.stdout && <p className="text-emerald-300 pt-2">{runResult.stdout}</p>}
                      </div>
                    ) : (
                      <p className="text-emerald-300">{runResult.stdout}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================= RIGHT: ANIMATED CHARACTER, PROGRESS & SUGGESTIONS ================= */}
        <aside className="xl:col-span-3 space-y-4">
          {/* AI Character with Speech Bubble */}
          <div className="glass-card rounded-3xl p-4 space-y-3 border-violet-300/45 dark:border-violet-400/25">
            <div className="flex items-start gap-3">
              <div className="flex-1 relative rounded-2xl bg-violet-50 dark:bg-white/8 border border-violet-200/70 dark:border-white/15 p-3 text-xs leading-relaxed text-slate-700 dark:text-violet-100 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 mb-1">
                  Lumi • {LUMI_STATE_MAP[lumiState].label}
                </p>
                <p>{bubbleText}</p>
                {/* Speech bubble tail */}
                <span className="absolute right-[-7px] top-6 h-3 w-3 rotate-45 bg-violet-50 dark:bg-[#231b46] border-r border-t border-violet-200/70 dark:border-white/15" />
              </div>
              <RobotCompanion
                expression={LUMI_STATE_MAP[lumiState].expr}
                size="md"
                animated
                speakingRing={lumiState === 'explaining' || lumiState === 'thinking'}
              />
            </div>

            {/* 5 Character States Interactive Switcher */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-violet-300/70 mb-1.5">
                Character States
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['idle', 'thinking', 'explaining', 'happy', 'encouraging'] as LumiState[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setCharacter(st)}
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                      lumiState === st
                        ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white border-transparent shadow-sm'
                        : LUMI_STATE_MAP[st].color
                    }`}
                  >
                    {LUMI_STATE_MAP[st].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Learning Progress Card (localStorage persisted) */}
          <div className="glass-card rounded-3xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-violet-500" /> Learning Progress
              </h3>
              <button
                type="button"
                onClick={() => {
                  setProgress(DEFAULT_PROGRESS);
                  pushToast({ title: 'Progress Reset', message: 'Mentor progress cleared locally.', tone: 'blue' });
                }}
                className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition"
              >
                Reset
              </button>
            </div>

            <div className="rounded-2xl bg-violet-500/8 dark:bg-white/5 p-3 border border-violet-200/40 dark:border-white/10">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-slate-700 dark:text-violet-100">
                  {LANGUAGE_META[language].name} Topics
                </span>
                <span className="font-extrabold text-violet-600 dark:text-violet-300">{roadmapPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-violet-200/60 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${roadmapPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] font-semibold text-slate-500 dark:text-violet-300/75">
                {completedInLang} completed • {roadmap.length - completedInLang} remaining
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/40 dark:border-white/10 p-2.5">
                <p className="text-base font-extrabold text-slate-900 dark:text-white">
                  {progress.attemptedQuestions}
                </p>
                <p className="text-[9px] font-bold uppercase text-slate-500 dark:text-violet-300/70">Attempted</p>
              </div>
              <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/20 p-2.5">
                <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-300">
                  {progress.correctAnswers}
                </p>
                <p className="text-[9px] font-bold uppercase text-emerald-700 dark:text-emerald-300/80">Correct</p>
              </div>
              <div className="rounded-2xl bg-amber-500/8 border border-amber-500/20 p-2.5">
                <p className="text-base font-extrabold text-amber-600 dark:text-amber-300">
                  {progress.incorrectAnswers}
                </p>
                <p className="text-[9px] font-bold uppercase text-amber-700 dark:text-amber-300/80">Review</p>
              </div>
            </div>

            {progress.attemptedQuestions > 0 && (
              <p className="text-[11px] font-bold text-center text-violet-600 dark:text-violet-300">
                Practice Accuracy: {accuracyPct}%
              </p>
            )}

            {/* Weak Topics */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-violet-300/70 mb-1.5">
                Weak Topics to Revisit
              </p>
              {progress.weakTopics.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-violet-300/70 italic">
                  None flagged yet — try a practice question!
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {progress.weakTopics.map((wt) => (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => {
                        const match = roadmap.find((t) => t.title === wt);
                        if (match) handleSelectTopic(match.id);
                        handleSend(`Re-explain ${wt} more simply with a small example.`, 'simpler');
                      }}
                      className="rounded-lg bg-amber-500/12 border border-amber-400/30 px-2 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-200 hover:bg-amber-500/20 transition"
                    >
                      {wt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Suggested Activities */}
          <div className="glass-card rounded-3xl p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Suggested Activities</h3>
            <button
              type="button"
              onClick={() => handleSend(topic.samplePrompt, 'explain')}
              className="w-full text-left rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-2.5 text-xs font-semibold text-slate-800 dark:text-violet-100 hover:border-violet-400 flex items-center gap-2 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-500 shrink-0" />
              Learn “{topic.title}”
            </button>
            <button
              type="button"
              onClick={() => handleSend('Give me one fun practice question for my current topic.', 'practice')}
              className="w-full text-left rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-2.5 text-xs font-semibold text-slate-800 dark:text-violet-100 hover:border-violet-400 flex items-center gap-2 transition"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              Take a Practice Question
            </button>
            <button
              type="button"
              onClick={() => setActiveCenterTab('workspace')}
              className="w-full text-left rounded-2xl bg-white/60 dark:bg-white/5 border border-violet-200/50 dark:border-white/10 p-2.5 text-xs font-semibold text-slate-800 dark:text-violet-100 hover:border-violet-400 flex items-center gap-2 transition"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              Open Coding Workspace
            </button>
            <button
              type="button"
              onClick={() => toggleTopicComplete(topic.id, topic.title)}
              className="w-full text-left rounded-2xl bg-emerald-500/8 border border-emerald-500/25 p-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 flex items-center gap-2 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {progress.completedTopicIds.includes(topic.id)
                ? 'Topic Completed ✓'
                : `Mark “${topic.title}” Complete`}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

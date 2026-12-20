import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AchievementBadge,
  ActivityEvent,
  ActivityEventKind,
  ActivityItem,
  AppSettings,
  CompletedLearningTask,
  DailyGoal,
  InterviewModuleId,
  InterviewRoomConfig,
  MentorBridgeRequest,
  NavPage,
  ProgrammingLanguage,
  RobotExpression,
  SharedSkillProfile,
  UserProfile,
  UserStats,
  WeakTopicEntry,
} from '../types';
import { INITIAL_ACHIEVEMENTS, INITIAL_DAILY_GOALS } from '../data/progressData';
import { computeRealStreak, formatRelativeTime, toDateKey } from '../utils/analytics';
import { useAuth } from './AuthContext';

const EMPTY_STATS: UserStats = {
  xp: 0,
  streak: 0,
  lessonsCompleted: [],
  codingScore: 0,
  interviewReadiness: 0,
  interviewsCompleted: 0,
  moduleScores: {
    resume: null,
    aptitude: null,
    gd: null,
    technical: null,
    behavioral: null,
    hr: null,
  },
};

const EMPTY_SKILL_PROFILE: SharedSkillProfile = {
  programmingProficiency: 0,
  technicalKnowledge: 0,
  aptitudePerformance: 0,
  communicationSkills: 0,
  interviewPerformance: 0,
  weakTopics: [],
  completedLearningTasks: [],
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  accent: 'violet',
  companionVisible: true,
  companionAutoReact: true,
  voiceEnabled: true,
  speechRate: 1.0,
  editorFontSize: 14,
  editorTabSize: 2,
  editorWordWrap: true,
  notifications: {
    dailyStreak: true,
    interviewTips: true,
    achievements: true,
    weeklyReport: true,
  },
};

const DEFAULT_PROFILE_TEMPLATE: UserProfile = {
  name: 'Student',
  email: '',
  roleGoal: 'Software Engineer',
  university: '',
  bio: '',
  primaryLanguage: 'python',
  targetCompanies: [],
  dailyGoalMinutes: 60,
  linkedin: '',
  github: '',
};

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: 'violet' | 'blue' | 'green' | 'amber';
}

export interface RecordActivityInput {
  kind: ActivityEventKind;
  title: string;
  detail: string;
  language?: string;
  score?: number | null;
  xp?: number;
  metadata?: Record<string, string | number | boolean>;
}

interface AppContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  activeInterviewModule: InterviewModuleId | null;
  setActiveInterviewModule: (mod: InterviewModuleId | null) => void;
  roomConfig: InterviewRoomConfig;
  setRoomConfig: (cfg: InterviewRoomConfig) => void;
  launchInterviewRoom: (cfg?: Partial<InterviewRoomConfig>) => void;

  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleDarkMode: () => void;
  isDark: boolean;

  stats: UserStats;
  activityLog: ActivityEvent[];
  recordLearningActivity: (event: RecordActivityInput) => void;
  addXp: (amount: number, reason?: string) => void;
  completeLesson: (lessonId: string, lessonTitle: string, xp: number, lang: string) => void;
  recordModuleScore: (moduleId: InterviewModuleId, score: number, label: string) => void;

  skillProfile: SharedSkillProfile;
  addWeakTopic: (entry: Omit<WeakTopicEntry, 'id' | 'detectedAt' | 'status'>) => WeakTopicEntry;
  markWeakTopicStatus: (topicName: string, status: WeakTopicEntry['status']) => void;
  mentorBridgeRequest: MentorBridgeRequest | null;
  sendWeakTopicToMentor: (entry: WeakTopicEntry) => void;
  clearMentorBridgeRequest: () => void;

  dailyGoals: DailyGoal[];
  toggleDailyGoal: (id: string) => void;
  activities: ActivityItem[];
  logActivity: (item: Omit<ActivityItem, 'id' | 'time'>) => void;
  achievements: AchievementBadge[];
  unlockAchievement: (id: string) => void;

  robotExpression: RobotExpression;
  robotMessage: string;
  setRobotState: (expression: RobotExpression, message?: string) => void;
  speakText: (text: string) => void;

  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function avgScore(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

const CODING_KINDS = new Set<ActivityEventKind>(['lesson', 'exercise', 'coding_practice']);
const INTERVIEW_KINDS = new Set<ActivityEventKind>(['interview', 'aptitude', 'resume', 'gd']);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token, authMode } = useAuth();
  const userKey = user?.id || 'guest';
  const lsPrefix = `lumi_v2_${userKey}_`;

  const [activePage, setActivePageState] = useState<NavPage>('dashboard');
  const [activeInterviewModule, setActiveInterviewModule] = useState<InterviewModuleId | null>(null);
  const [roomConfig, setRoomConfig] = useState<InterviewRoomConfig>({
    track: 'Mixed',
    role: 'Software Engineer',
    difficulty: user?.experienceLevel || 'Beginner',
  });

  const [profile, setProfile] = useState<UserProfile>(() =>
    loadLS(`${lsPrefix}profile`, {
      ...DEFAULT_PROFILE_TEMPLATE,
      name: user?.fullName || 'Student',
      email: user?.email || '',
      university: user?.college || '',
    }),
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadLS('lumi_v2_settings', DEFAULT_SETTINGS));
  const [rawStats, setRawStats] = useState<UserStats>(() => loadLS(`${lsPrefix}stats`, EMPTY_STATS));
  const [activityLog, setActivityLog] = useState<ActivityEvent[]>(() => loadLS(`${lsPrefix}activity_log`, []));
  const [skillProfile, setSkillProfile] = useState<SharedSkillProfile>(() =>
    loadLS(`${lsPrefix}skill_profile`, EMPTY_SKILL_PROFILE),
  );
  const [achievements, setAchievements] = useState<AchievementBadge[]>(() =>
    loadLS(`${lsPrefix}achievements`, INITIAL_ACHIEVEMENTS),
  );
  const [manualGoalOverrides, setManualGoalOverrides] = useState<Record<string, boolean>>({});
  const [mentorBridgeRequest, setMentorBridgeRequest] = useState<MentorBridgeRequest | null>(null);

  const [robotExpression, setRobotExpression] = useState<RobotExpression>('greeting');
  const [robotMessage, setRobotMessage] = useState<string>(
    `Welcome ${user?.fullName?.split(' ')[0] || 'there'}! Complete your first coding lesson or mock interview to start tracking real progress.`,
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isDark, setIsDark] = useState(false);

  const hydratedRef = useRef(false);

  // Sync user identity whenever the logged-in user changes
  useEffect(() => {
    if (!user) return;
    hydratedRef.current = false;
    const prefix = `lumi_v2_${user.id}_`;

    setProfile(
      loadLS(`${prefix}profile`, {
        ...DEFAULT_PROFILE_TEMPLATE,
        name: user.fullName || 'Student',
        email: user.email || '',
        university: user.college || '',
        roleGoal: user.roleGoal || 'Software Engineer',
      }),
    );
    setRawStats(loadLS(`${prefix}stats`, EMPTY_STATS));
    setActivityLog(loadLS(`${prefix}activity_log`, []));
    setSkillProfile(loadLS(`${prefix}skill_profile`, EMPTY_SKILL_PROFILE));
    setAchievements(loadLS(`${prefix}achievements`, INITIAL_ACHIEVEMENTS));
    setManualGoalOverrides({});

    const firstName = user.fullName?.split(' ')[0] || 'Student';
    setRobotMessage(
      `Welcome ${firstName}! All stats start at zero and update in real time from your actual lessons and interviews.`,
    );

    if (authMode === 'backend' && token && token !== 'demo-session') {
      fetch('/api/user/state', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { state?: Record<string, unknown> | null; activityLog?: ActivityEvent[] } | null) => {
          if (data?.state) {
            if (data.state.stats) setRawStats(data.state.stats as UserStats);
            if (data.state.skillProfile) setSkillProfile(data.state.skillProfile as SharedSkillProfile);
            if (data.state.achievements) setAchievements(data.state.achievements as AchievementBadge[]);
            if (data.state.profile) setProfile(data.state.profile as UserProfile);
          }
          if (Array.isArray(data?.activityLog)) {
            setActivityLog(data.activityLog);
          }
          hydratedRef.current = true;
        })
        .catch(() => {
          hydratedRef.current = true;
        });
    } else {
      hydratedRef.current = true;
    }
  }, [user?.id, authMode, token]);

  // Persist locally per user
  useEffect(() => {
    saveLS(`${lsPrefix}profile`, profile);
  }, [lsPrefix, profile]);
  useEffect(() => {
    saveLS('lumi_v2_settings', settings);
  }, [settings]);
  useEffect(() => {
    saveLS(`${lsPrefix}stats`, rawStats);
  }, [lsPrefix, rawStats]);
  useEffect(() => {
    saveLS(`${lsPrefix}activity_log`, activityLog);
  }, [lsPrefix, activityLog]);
  useEffect(() => {
    saveLS(`${lsPrefix}skill_profile`, skillProfile);
  }, [lsPrefix, skillProfile]);
  useEffect(() => {
    saveLS(`${lsPrefix}achievements`, achievements);
  }, [lsPrefix, achievements]);

  // Persist full state snapshot to backend SQLite when authenticated
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (authMode !== 'backend' || !token || token === 'demo-session') return;
    const t = window.setTimeout(() => {
      fetch('/api/user/state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          stats: rawStats,
          skillProfile,
          achievements,
          profile,
        }),
      }).catch(() => {
        // Offline / transient network error ignored cleanly
      });
    }, 400);
    return () => window.clearTimeout(t);
  }, [rawStats, skillProfile, achievements, profile, authMode, token]);

  // Apply theme & accent
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const darkPref =
        settings.theme === 'dark' ||
        (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', darkPref);
      root.setAttribute('data-accent', settings.accent);
      setIsDark(darkPref);
    };
    apply();
    if (settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [settings.theme, settings.accent]);

  // Derive 100% REAL stats strictly from activityLog + real completions
  const realStreak = useMemo(() => computeRealStreak(activityLog), [activityLog]);

  const stats: UserStats = useMemo(() => {
    const codingScores = activityLog
      .filter((e) => CODING_KINDS.has(e.kind) && typeof e.score === 'number')
      .map((e) => Number(e.score));
    const interviewScores = activityLog
      .filter((e) => INTERVIEW_KINDS.has(e.kind) && typeof e.score === 'number')
      .map((e) => Number(e.score));
    const interviewsDone = activityLog.filter(
      (e) => e.kind === 'interview' || e.kind === 'gd' || e.kind === 'aptitude' || e.kind === 'resume',
    ).length;

    const xpFromEvents = activityLog.reduce((sum, e) => sum + (e.xp || 0), 0);

    return {
      ...rawStats,
      xp: xpFromEvents,
      streak: realStreak,
      codingScore: avgScore(codingScores),
      interviewReadiness: avgScore(interviewScores),
      interviewsCompleted: interviewsDone,
    };
  }, [rawStats, activityLog, realStreak]);

  // Derive Daily Goals strictly from TODAY's real activityLog events!
  const dailyGoals: DailyGoal[] = useMemo(() => {
    const todayKey = toDateKey(Date.now());
    const todayEvents = activityLog.filter((e) => e.dateKey === todayKey);

    const hasCoding = todayEvents.some((e) => CODING_KINDS.has(e.kind));
    const hasResume = todayEvents.some((e) => e.kind === 'resume');
    const hasInterview = todayEvents.some((e) => e.kind === 'interview' || e.kind === 'gd');
    const hasAptitude = todayEvents.some((e) => e.kind === 'aptitude');

    const mapDone: Record<string, boolean> = {
      g1: hasCoding,
      g2: hasResume,
      g3: hasInterview,
      g4: hasAptitude,
    };

    return INITIAL_DAILY_GOALS.map((g) => ({
      ...g,
      completed: Boolean(mapDone[g.id] || manualGoalOverrides[g.id]),
    }));
  }, [activityLog, manualGoalOverrides]);

  // Derive recent Activities feed strictly from real activityLog
  const activities: ActivityItem[] = useMemo(() => {
    return activityLog.slice(0, 12).map((e) => ({
      id: e.id,
      title: e.title,
      detail: e.detail,
      time: formatRelativeTime(e.timestampMs),
      type:
        e.kind === 'badge'
          ? 'badge'
          : e.kind === 'resume'
            ? 'resume'
            : CODING_KINDS.has(e.kind)
              ? 'coding'
              : 'interview',
      score: typeof e.score === 'number' ? `${Math.round(e.score)}%` : e.xp > 0 ? `+${e.xp} XP` : undefined,
    }));
  }, [activityLog]);

  // Derive real Achievement progress from activityLog
  const derivedAchievements: AchievementBadge[] = useMemo(() => {
    const codingEvents = activityLog.filter((e) => CODING_KINDS.has(e.kind));
    const distinctLangs = new Set(codingEvents.map((e) => (e.language || '').toLowerCase()).filter(Boolean)).size;
    const highInterview = activityLog.some(
      (e) => (e.kind === 'interview' || e.kind === 'gd') && typeof e.score === 'number' && e.score >= 85,
    );
    const bestResume = Math.max(
      0,
      ...activityLog
        .filter((e) => e.kind === 'resume' && typeof e.score === 'number')
        .map((e) => Number(e.score)),
    );

    const progressMap: Record<string, number> = {
      b1: codingEvents.length,
      b2: distinctLangs,
      b3: realStreak,
      b4: highInterview ? 1 : 0,
      b5: Math.round(bestResume),
      b6: codingEvents.length,
      b7: activityLog.length,
      b8: realStreak,
    };

    return achievements.map((b) => {
      const prog = Math.min(b.target, progressMap[b.id] ?? b.progress);
      const unlocked = b.unlocked || prog >= b.target;
      return {
        ...b,
        progress: prog,
        unlocked,
        unlockedDate: unlocked ? b.unlockedDate || 'Earned' : undefined,
      };
    });
  }, [achievements, activityLog, realStreak]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const setRobotState = useCallback(
    (expression: RobotExpression, message?: string) => {
      if (!settings.companionAutoReact && expression !== 'idle') {
        if (message) setRobotMessage(message);
        return;
      }
      setRobotExpression(expression);
      if (message) setRobotMessage(message);
    },
    [settings.companionAutoReact],
  );

  const speakText = useCallback(
    (text: string) => {
      if (!settings.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = settings.speechRate;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore synthesis restrictions gracefully
      }
    },
    [settings.voiceEnabled, settings.speechRate],
  );

  const recordLearningActivity = useCallback(
    (input: RecordActivityInput) => {
      const ts = Date.now();
      const ev: ActivityEvent = {
        id: `ev-${ts}-${Math.random().toString(36).slice(2, 6)}`,
        timestampMs: ts,
        dateKey: toDateKey(ts),
        kind: input.kind,
        title: input.title,
        detail: input.detail,
        language: input.language,
        score: input.score ?? null,
        xp: input.xp ?? 0,
        metadata: input.metadata,
      };
      setActivityLog((prev) => [ev, ...prev.slice(0, 999)]);

      if (authMode === 'backend' && token && token !== 'demo-session') {
        fetch('/api/user/activity', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(ev),
        }).catch(() => {
          // Local copy already persisted
        });
      }
    },
    [authMode, token],
  );

  const setActivePage = useCallback(
    (page: NavPage) => {
      setActivePageState(page);
      if (page !== 'interviews') setActiveInterviewModule(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const first = profile.name.split(' ')[0];
      const reactions: Record<NavPage, [RobotExpression, string]> = {
        dashboard: [
          'greeting',
          stats.xp > 0
            ? `Welcome back, ${first}! Your real streak is ${stats.streak} day(s) with ${stats.xp} XP.`
            : `Welcome, ${first}! Complete your first lesson or mock interview to build real progress.`,
        ],
        coding: ['explaining', 'Pick a language and let’s complete a lesson or exercise together!'],
        interviews: ['interviewer', 'Choose any of the 6 interview labs — every score is saved in real time.'],
        'interview-room': ['interviewer', 'Welcome to the Live AI Interview Room! Grant camera & mic permissions to begin.'],
        progress: ['thinking', 'Here are your real-time daily, weekly, and monthly learning analytics.'],
        achievements: ['celebrating', 'Unlock badges strictly by completing real lessons, streaks, and interviews!'],
        settings: ['idle', 'Tune Lumi AI until it feels completely yours.'],
        profile: ['happy', 'Keep your career profile sharp so your target roles match seamlessly!'],
      };
      const [expr, msg] = reactions[page];
      setRobotState(expr, msg);
    },
    [profile.name, stats.streak, stats.xp, setRobotState],
  );

  const launchInterviewRoom = useCallback(
    (cfg?: Partial<InterviewRoomConfig>) => {
      if (cfg) setRoomConfig((prev) => ({ ...prev, ...cfg }));
      setActivePageState('interview-room');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRobotState('interviewer', 'Live AI Interview Room ready! Tap Begin Interview to enable camera & voice.');
    },
    [setRobotState],
  );

  const logActivity = useCallback(
    (item: Omit<ActivityItem, 'id' | 'time'>) => {
      const scoreNum = item.score ? parseFloat(item.score) : null;
      recordLearningActivity({
        kind: item.type === 'coding' ? 'coding_practice' : item.type === 'resume' ? 'resume' : item.type === 'badge' ? 'badge' : 'interview',
        title: item.title,
        detail: item.detail,
        score: Number.isFinite(scoreNum) ? scoreNum : null,
        xp: 0,
      });
    },
    [recordLearningActivity],
  );

  const unlockAchievement = useCallback(
    (id: string) => {
      setAchievements((prev) => {
        const target = prev.find((b) => b.id === id);
        if (!target || target.unlocked) return prev;
        pushToast({
          title: `Badge Unlocked: ${target.title}`,
          message: `${target.description} (+${target.xp} XP)`,
          tone: 'amber',
        });
        setRobotState('celebrating', `Awesome! You unlocked the "${target.title}" badge!`);
        return prev.map((b) =>
          b.id === id ? { ...b, unlocked: true, progress: b.target, unlockedDate: 'Today' } : b,
        );
      });
    },
    [pushToast, setRobotState],
  );

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      const isCoding = (reason || '').toLowerCase().includes('completed') || (reason || '').toLowerCase().includes('practice');
      recordLearningActivity({
        kind: isCoding ? 'exercise' : 'coding_practice',
        title: reason || 'Completed Learning Activity',
        detail: isCoding ? `Completed via AI Coding Mentor` : 'Recorded progress',
        language: profile.primaryLanguage,
        score: isCoding ? 100 : null,
        xp: amount,
      });
      if (reason) {
        pushToast({ title: `+${amount} XP earned`, message: reason, tone: 'violet' });
      }
    },
    [profile.primaryLanguage, pushToast, recordLearningActivity],
  );

  const completeLesson = useCallback(
    (lessonId: string, lessonTitle: string, xp: number, lang: string) => {
      setRawStats((prev) => {
        const already = prev.lessonsCompleted.includes(lessonId);
        return {
          ...prev,
          lessonsCompleted: already ? prev.lessonsCompleted : [...prev.lessonsCompleted, lessonId],
        };
      });
      recordLearningActivity({
        kind: 'lesson',
        title: `Completed ${lessonTitle}`,
        detail: `${lang.toUpperCase()} • Passed all test cases`,
        language: lang.toLowerCase(),
        score: 100,
        xp,
        metadata: { lessonId },
      });
      setSkillProfile((prev) => {
        const task: CompletedLearningTask = {
          id: `task-${Date.now()}`,
          title: lessonTitle,
          category: 'coding',
          language: lang.toLowerCase() as ProgrammingLanguage,
          score: 100,
          completedAt: 'Just now',
        };
        return {
          ...prev,
          programmingProficiency: Math.min(100, prev.programmingProficiency === 0 ? 100 : Math.round((prev.programmingProficiency + 100) / 2)),
          completedLearningTasks: [task, ...prev.completedLearningTasks.slice(0, 29)],
        };
      });
      pushToast({ title: 'Solution Accepted!', message: `${lessonTitle} saved (+${xp} XP)`, tone: 'green' });
      setRobotState('celebrating', `Crushed it! ${lessonTitle} passed and updated your real progress!`);
    },
    [pushToast, recordLearningActivity, setRobotState],
  );

  const recordModuleScore = useCallback(
    (moduleId: InterviewModuleId, score: number, label: string) => {
      const safeScore = Math.max(0, Math.min(100, Math.round(score)));
      setRawStats((prev) => ({
        ...prev,
        moduleScores: { ...prev.moduleScores, [moduleId]: safeScore },
      }));

      const kind: ActivityEventKind =
        moduleId === 'aptitude' ? 'aptitude' : moduleId === 'resume' ? 'resume' : moduleId === 'gd' ? 'gd' : 'interview';

      recordLearningActivity({
        kind,
        title: label,
        detail: `Scored ${safeScore}/100`,
        score: safeScore,
        xp: safeScore > 0 ? 75 : 0,
        metadata: { moduleId },
      });

      setSkillProfile((prev) => {
        const blend = (curr: number, next: number) => (curr === 0 ? next : Math.round((curr + next) / 2));
        const task: CompletedLearningTask = {
          id: `task-${Date.now()}`,
          title: label,
          category:
            moduleId === 'aptitude'
              ? 'aptitude'
              : moduleId === 'resume'
                ? 'resume'
                : moduleId === 'gd'
                  ? 'gd'
                  : 'interview',
          score: safeScore,
          completedAt: 'Just now',
        };
        return {
          ...prev,
          aptitudePerformance: moduleId === 'aptitude' ? blend(prev.aptitudePerformance, safeScore) : prev.aptitudePerformance,
          technicalKnowledge: moduleId === 'technical' ? blend(prev.technicalKnowledge, safeScore) : prev.technicalKnowledge,
          communicationSkills:
            moduleId === 'gd' || moduleId === 'hr' || moduleId === 'behavioral'
              ? blend(prev.communicationSkills, safeScore)
              : prev.communicationSkills,
          interviewPerformance: blend(prev.interviewPerformance, safeScore),
          completedLearningTasks: [task, ...prev.completedLearningTasks.slice(0, 29)],
        };
      });
    },
    [recordLearningActivity],
  );

  const addWeakTopic = useCallback(
    (entry: Omit<WeakTopicEntry, 'id' | 'detectedAt' | 'status'>): WeakTopicEntry => {
      const normalizedTopic = entry.topic.trim().toLowerCase();
      const created: WeakTopicEntry = {
        ...entry,
        id: `wt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        detectedAt: 'Just now',
        status: 'needs_review',
      };
      setSkillProfile((prev) => {
        const existingIdx = prev.weakTopics.findIndex((w) => w.topic.trim().toLowerCase() === normalizedTopic);
        if (existingIdx >= 0) {
          const updated = [...prev.weakTopics];
          updated[existingIdx] = {
            ...updated[existingIdx],
            reason: entry.reason,
            codeExample: entry.codeExample || updated[existingIdx].codeExample,
            explanation: entry.explanation || updated[existingIdx].explanation,
            status: 'needs_review',
            severity: entry.severity,
            detectedAt: 'Updated just now',
          };
          return { ...prev, weakTopics: updated };
        }
        return { ...prev, weakTopics: [created, ...prev.weakTopics.slice(0, 14)] };
      });
      return created;
    },
    [],
  );

  const markWeakTopicStatus = useCallback((topicName: string, status: WeakTopicEntry['status']) => {
    const target = topicName.trim().toLowerCase();
    setSkillProfile((prev) => {
      const nextWeak = prev.weakTopics.map((w) => {
        const wn = w.topic.trim().toLowerCase();
        if (wn === target || wn.includes(target) || target.includes(wn)) {
          return { ...w, status };
        }
        return w;
      });
      const bonus = status === 'reassessed_passed' ? 5 : 0;
      return {
        ...prev,
        programmingProficiency: Math.min(100, prev.programmingProficiency + bonus),
        technicalKnowledge: Math.min(100, prev.technicalKnowledge + bonus),
        weakTopics: nextWeak,
      };
    });
  }, []);

  const sendWeakTopicToMentor = useCallback(
    (entry: WeakTopicEntry) => {
      const lang: ProgrammingLanguage = entry.language || 'python';
      setMentorBridgeRequest({
        weakTopicId: entry.id,
        topic: entry.topic,
        language: lang,
        reason: entry.reason,
        explanation: entry.explanation,
        codeExample: entry.codeExample,
      });
      markWeakTopicStatus(entry.topic, 'practicing');
      setActivePageState('coding');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRobotState('explaining', `Loaded "${entry.topic}" into your Coding Mentor with an example and practice task!`);
      pushToast({
        title: 'Transferred to Coding Mentor',
        message: `Lumi prepared "${entry.topic}" (${lang.toUpperCase()}) for guided practice.`,
        tone: 'violet',
      });
    },
    [markWeakTopicStatus, pushToast, setRobotState],
  );

  const clearMentorBridgeRequest = useCallback(() => {
    setMentorBridgeRequest(null);
  }, []);

  // Prevent faking completion of activity-tracked goals!
  const toggleDailyGoal = useCallback(
    (id: string) => {
      const goal = dailyGoals.find((g) => g.id === id);
      if (!goal) return;
      if (goal.completed) {
        pushToast({
          title: 'Verified Goal',
          message: `"${goal.title}" was automatically recorded from your actual activity today.`,
          tone: 'green',
        });
        return;
      }
      const routeMap: Record<string, { label: string; action: () => void }> = {
        g1: { label: 'Learn Coding', action: () => setActivePage('coding') },
        g2: {
          label: 'Resume Screening',
          action: () => {
            setActivePage('interviews');
            setActiveInterviewModule('resume');
          },
        },
        g3: { label: 'AI Interview Room', action: () => launchInterviewRoom() },
        g4: {
          label: 'Aptitude Lab',
          action: () => {
            setActivePage('interviews');
            setActiveInterviewModule('aptitude');
          },
        },
      };
      const target = routeMap[id];
      pushToast({
        title: 'Complete the real task to earn this goal',
        message: target
          ? `Opening ${target.label} — goals update automatically once completed.`
          : 'Goals mark complete automatically after real activity.',
        tone: 'blue',
      });
      target?.action();
    },
    [dailyGoals, launchInterviewRoom, pushToast, setActivePage],
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      setRobotState('happy', 'Profile updated! Your preferences are saved.');
      pushToast({ title: 'Profile Saved', message: 'Your preferences are synced.', tone: 'blue' });
    },
    [pushToast, setRobotState],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: isDark ? 'light' : 'dark' }));
    setRobotState('happy', isDark ? 'Lavender daylight mode activated!' : 'Sleek dark mode activated!');
  }, [isDark, setRobotState]);

  const resetAllData = useCallback(() => {
    setRawStats(EMPTY_STATS);
    setActivityLog([]);
    setSkillProfile(EMPTY_SKILL_PROFILE);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setManualGoalOverrides({});
    ['profile', 'stats', 'activity_log', 'skill_profile', 'achievements'].forEach((k) => {
      localStorage.removeItem(`${lsPrefix}${k}`);
    });
    if (authMode === 'backend' && token && token !== 'demo-session') {
      fetch('/api/user/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setRobotState('farewell', 'All progress reset to zero. Every future metric will come from your real activity!');
    pushToast({ title: 'Progress Reset to Zero', message: 'All statistics and recorded activities cleared.', tone: 'blue' });
  }, [authMode, lsPrefix, pushToast, setRobotState, token]);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        activeInterviewModule,
        setActiveInterviewModule,
        roomConfig,
        setRoomConfig,
        launchInterviewRoom,
        profile,
        updateProfile,
        settings,
        updateSettings,
        toggleDarkMode,
        isDark,
        stats,
        activityLog,
        recordLearningActivity,
        addXp,
        completeLesson,
        recordModuleScore,
        skillProfile,
        addWeakTopic,
        markWeakTopicStatus,
        mentorBridgeRequest,
        sendWeakTopicToMentor,
        clearMentorBridgeRequest,
        dailyGoals,
        toggleDailyGoal,
        activities,
        logActivity,
        achievements: derivedAchievements,
        unlockAchievement,
        robotExpression,
        robotMessage,
        setRobotState,
        speakText,
        toasts,
        dismissToast,
        pushToast,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

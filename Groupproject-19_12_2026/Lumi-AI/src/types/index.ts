export type NavPage =
  | 'dashboard'
  | 'coding'
  | 'interviews'
  | 'interview-room'
  | 'progress'
  | 'achievements'
  | 'settings'
  | 'profile';

export type RobotExpression =
  | 'idle'
  | 'talking'     // speaking animation + speech text
  | 'greeting'
  | 'thinking'
  | 'explaining'  // explanatory gesture/pose
  | 'happy'
  | 'confused'
  | 'encouraging' // supportive pose (correct.png)
  | 'tryagain'    // try again pose (tryagain.png)
  | 'interviewer' // professional interviewer presentation
  | 'celebrating' // celebration.png
  | 'farewell';   // farewell.png

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  college: string;
  experienceLevel: Difficulty;
  roleGoal: string;
  isDemo: boolean;
}

export interface WeakTopicEntry {
  id: string;
  topic: string;
  language: ProgrammingLanguage;
  source: 'technical_interview' | 'interview_room' | 'coding_mentor' | 'aptitude';
  severity: 'high' | 'medium' | 'low';
  reason: string;
  codeExample?: string;
  explanation?: string;
  detectedAt: string;
  status: 'needs_review' | 'practicing' | 'reassessed_passed';
}

export interface CompletedLearningTask {
  id: string;
  title: string;
  category: 'coding' | 'interview' | 'aptitude' | 'resume' | 'gd';
  language?: ProgrammingLanguage;
  score?: number;
  completedAt: string;
}

export interface SharedSkillProfile {
  programmingProficiency: number; // 0-100
  technicalKnowledge: number;     // 0-100
  aptitudePerformance: number;    // 0-100
  communicationSkills: number;    // 0-100
  interviewPerformance: number;   // 0-100
  weakTopics: WeakTopicEntry[];
  completedLearningTasks: CompletedLearningTask[];
}

export interface MentorBridgeRequest {
  weakTopicId: string;
  topic: string;
  language: ProgrammingLanguage;
  reason: string;
  explanation?: string;
  codeExample?: string;
}

export type ProgrammingLanguage = 'python' | 'java' | 'c' | 'cpp' | 'javascript';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type InterviewModuleId =
  | 'resume'
  | 'aptitude'
  | 'gd'
  | 'technical'
  | 'behavioral'
  | 'hr';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentPreset = 'violet' | 'lavender' | 'blue' | 'indigo';

export interface UserProfile {
  name: string;
  email: string;
  roleGoal: string;
  university: string;
  bio: string;
  primaryLanguage: ProgrammingLanguage;
  targetCompanies: string[];
  dailyGoalMinutes: number;
  linkedin: string;
  github: string;
}

export interface AppSettings {
  theme: ThemeMode;
  accent: AccentPreset;
  companionVisible: boolean;
  companionAutoReact: boolean;
  voiceEnabled: boolean;
  speechRate: number;
  editorFontSize: number;
  editorTabSize: number;
  editorWordWrap: boolean;
  notifications: {
    dailyStreak: boolean;
    interviewTips: boolean;
    achievements: boolean;
    weeklyReport: boolean;
  };
}

export interface DailyGoal {
  id: string;
  title: string;
  subtitle: string;
  xp: number;
  completed: boolean;
  category: 'coding' | 'interview' | 'theory';
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'coding' | 'interview' | 'badge' | 'resume';
  score?: string;
}

export type ActivityEventKind =
  | 'lesson'
  | 'exercise'
  | 'coding_practice'
  | 'interview'
  | 'aptitude'
  | 'resume'
  | 'gd'
  | 'goal'
  | 'badge';

export interface ActivityEvent {
  id: string;
  timestampMs: number;
  dateKey: string; // YYYY-MM-DD in local time
  kind: ActivityEventKind;
  title: string;
  detail: string;
  language?: string;
  score?: number | null;
  xp: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface TestCase {
  id: string;
  label: string;
  input: string;
  expectedOutput: string;
}

export interface CodingLesson {
  id: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  duration: string;
  xp: number;
  summary: string;
  problemStatement: string;
  starterCode: Record<ProgrammingLanguage, string>;
  solutionCode: Record<ProgrammingLanguage, string>;
  expectedContains: Record<ProgrammingLanguage, string[]>;
  testCases: TestCase[];
  hints: string[];
  explanation: string;
  practiceQuestions: { q: string; a: string }[];
  complexity: { time: string; space: string };
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'Coding' | 'Interviews' | 'Streaks' | 'AI Mastery';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xp: number;
  unlocked: boolean;
  progress: number;
  target: number;
  icon: string;
  unlockedDate?: string;
}

export interface InterviewRoomConfig {
  track: 'Technical' | 'Behavioral' | 'HR' | 'Mixed';
  role: string;
  difficulty: Difficulty;
}

export interface AnswerEvaluation {
  overall: number;
  technical: number;
  accuracy?: number;
  communication: number;
  problemSolving?: number;
  confidence: number;
  structure: number;
  strengths: string[];
  improvements: string[];
  keywordsHit: string[];
  keywordsMissed: string[];
  fillerCount: number;
  verdict: string;
  characterState?: RobotExpression;
  interviewerReply?: string;
  followUpQuestion?: string;
  nextDifficulty?: Difficulty;
  scoreRationale?: {
    technical: string;
    accuracy: string;
    communication: string;
    problemSolving: string;
  };
  detectedWeakTopic?: {
    topic: string;
    language: ProgrammingLanguage;
    reason: string;
    codeExample?: string;
  } | null;
  aiEvaluated?: boolean;
  provider?: string;
}

export interface UserStats {
  xp: number;
  streak: number;
  lessonsCompleted: string[];
  codingScore: number;
  interviewReadiness: number;
  interviewsCompleted: number;
  moduleScores: Record<InterviewModuleId, number | null>;
}

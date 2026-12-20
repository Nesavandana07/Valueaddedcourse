import { AchievementBadge, ActivityItem, DailyGoal } from '../types';

/**
 * Clean starting daily goals — ALWAYS initialized as incomplete (never pre-completed).
 * Goals automatically mark complete when the matching real activity is logged.
 */
export const INITIAL_DAILY_GOALS: DailyGoal[] = [
  {
    id: 'g1',
    title: 'Complete 1 coding lesson or exercise',
    subtitle: 'Finish any topic or practice question in Learn Coding',
    xp: 80,
    completed: false,
    category: 'coding',
  },
  {
    id: 'g2',
    title: 'Run an ATS Resume check',
    subtitle: 'Upload or paste your resume in Resume Screening',
    xp: 60,
    completed: false,
    category: 'interview',
  },
  {
    id: 'g3',
    title: 'Complete an AI Mock Interview',
    subtitle: 'Answer questions in any interview lab or live room',
    xp: 100,
    completed: false,
    category: 'interview',
  },
  {
    id: 'g4',
    title: 'Complete an Aptitude assessment',
    subtitle: 'Test your Quant, Logical, Verbal & Technical MCQ skills',
    xp: 50,
    completed: false,
    category: 'theory',
  },
];

/**
 * New users start with zero pre-filled activity history.
 */
export const INITIAL_ACTIVITIES: ActivityItem[] = [];

/**
 * Clean achievement definitions — ALL start locked at progress 0.
 * Progress and unlocks are updated strictly from real user actions.
 */
export const INITIAL_ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'b1',
    title: 'First Spark',
    description: 'Complete your first coding lesson or exercise inside Lumi AI.',
    category: 'Coding',
    rarity: 'Common',
    xp: 50,
    unlocked: false,
    progress: 0,
    target: 1,
    icon: 'zap',
  },
  {
    id: 'b2',
    title: 'Polyglot Coder',
    description: 'Complete coding activities across 3 different languages.',
    category: 'Coding',
    rarity: 'Rare',
    xp: 120,
    unlocked: false,
    progress: 0,
    target: 3,
    icon: 'code',
  },
  {
    id: 'b3',
    title: 'Streak Ignition',
    description: 'Keep a 7-day consistent learning streak alive.',
    category: 'Streaks',
    rarity: 'Rare',
    xp: 150,
    unlocked: false,
    progress: 0,
    target: 7,
    icon: 'flame',
  },
  {
    id: 'b4',
    title: 'Interview Ace',
    description: 'Score 85% or higher in any AI Interview evaluation.',
    category: 'Interviews',
    rarity: 'Epic',
    xp: 250,
    unlocked: false,
    progress: 0,
    target: 1,
    icon: 'mic',
  },
  {
    id: 'b5',
    title: 'ATS Optimizer',
    description: 'Achieve an 85%+ ATS resume match score.',
    category: 'Interviews',
    rarity: 'Rare',
    xp: 140,
    unlocked: false,
    progress: 0,
    target: 85,
    icon: 'file',
  },
  {
    id: 'b6',
    title: 'Coding Momentum',
    description: 'Complete 5 coding lessons or exercises.',
    category: 'Coding',
    rarity: 'Legendary',
    xp: 400,
    unlocked: false,
    progress: 0,
    target: 5,
    icon: 'trophy',
  },
  {
    id: 'b7',
    title: 'Active Learner',
    description: 'Record 10 real learning activities across coding and interviews.',
    category: 'AI Mastery',
    rarity: 'Common',
    xp: 90,
    unlocked: false,
    progress: 0,
    target: 10,
    icon: 'sparkles',
  },
  {
    id: 'b8',
    title: 'Unstoppable 30',
    description: 'Reach a 30-day learning streak across coding & interviews.',
    category: 'Streaks',
    rarity: 'Legendary',
    xp: 500,
    unlocked: false,
    progress: 0,
    target: 30,
    icon: 'crown',
  },
];

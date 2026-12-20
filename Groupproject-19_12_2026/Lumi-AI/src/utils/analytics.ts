import { ActivityEvent, ProgrammingLanguage } from '../types';

export type AnalyticsRange = 'daily' | 'weekly' | 'monthly';

export function toDateKey(tsMs: number): string {
  const d = new Date(tsMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatRelativeTime(tsMs: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - tsMs) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  return days === 1 ? 'Yesterday' : `${days}d ago`;
}

/**
 * Compute consecutive active days streak strictly from real activity events.
 * Zero events => 0 streak.
 */
export function computeRealStreak(events: ActivityEvent[]): number {
  if (events.length === 0) return 0;
  const days = new Set(events.map((e) => e.dateKey));
  const now = new Date();
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toDateKey(cursor.getTime());

  if (!days.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(toDateKey(cursor.getTime()))) {
      return 0;
    }
  }

  let streak = 0;
  while (days.has(toDateKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface ChartBucket {
  label: string;
  lessons: number;
  exercises: number;
  interviews: number;
  totalActivities: number;
  xp: number;
  codingScore: number;
  interviewScore: number;
}

const CODING_KINDS = new Set<ActivityEvent['kind']>(['lesson', 'exercise', 'coding_practice']);
const INTERVIEW_KINDS = new Set<ActivityEvent['kind']>(['interview', 'aptitude', 'resume', 'gd']);

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

/**
 * Build interactive chart buckets strictly from real recorded activity events.
 */
export function buildProgressSeries(events: ActivityEvent[], range: AnalyticsRange): ChartBucket[] {
  const now = new Date();

  if (range === 'daily') {
    const todayKey = toDateKey(now.getTime());
    const todayEvents = events.filter((e) => e.dateKey === todayKey);
    const slots = [
      { label: '12–4a', start: 0, end: 4 },
      { label: '4–8a', start: 4, end: 8 },
      { label: '8–12p', start: 8, end: 12 },
      { label: '12–4p', start: 12, end: 16 },
      { label: '4–8p', start: 16, end: 20 },
      { label: '8–12a', start: 20, end: 24 },
    ];
    return slots.map((slot) => {
      const slice = todayEvents.filter((e) => {
        const h = new Date(e.timestampMs).getHours();
        return h >= slot.start && h < slot.end;
      });
      return summarizeBucket(slot.label, slice);
    });
  }

  if (range === 'weekly') {
    const buckets: ChartBucket[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = toDateKey(d.getTime());
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const slice = events.filter((e) => e.dateKey === key);
      buckets.push(summarizeBucket(label, slice));
    }
    return buckets;
  }

  // Monthly: last 30 days grouped into 10 three-day windows for crisp readability
  const buckets: ChartBucket[] = [];
  for (let w = 9; w >= 0; w--) {
    const startOffset = w * 3 + 2;
    const endOffset = w * 3;
    const keys = new Set<string>();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - startOffset);
    for (let dOff = startOffset; dOff >= endOffset; dOff--) {
      const dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dOff);
      keys.add(toDateKey(dd.getTime()));
    }
    const label = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const slice = events.filter((e) => keys.has(e.dateKey));
    buckets.push(summarizeBucket(label, slice));
  }
  return buckets;
}

function summarizeBucket(label: string, slice: ActivityEvent[]): ChartBucket {
  const lessons = slice.filter((e) => e.kind === 'lesson').length;
  const exercises = slice.filter((e) => e.kind === 'exercise' || e.kind === 'coding_practice').length;
  const interviews = slice.filter((e) => INTERVIEW_KINDS.has(e.kind)).length;
  const codingScores = slice
    .filter((e) => CODING_KINDS.has(e.kind) && typeof e.score === 'number')
    .map((e) => Number(e.score));
  const interviewScores = slice
    .filter((e) => INTERVIEW_KINDS.has(e.kind) && typeof e.score === 'number')
    .map((e) => Number(e.score));
  const xp = slice.reduce((sum, e) => sum + (e.xp || 0), 0);

  return {
    label,
    lessons,
    exercises,
    interviews,
    totalActivities: slice.length,
    xp,
    codingScore: avg(codingScores),
    interviewScore: avg(interviewScores),
  };
}

/**
 * Compute per-language coding proficiency strictly from real activity events.
 */
export function computeLanguageProficiency(events: ActivityEvent[]) {
  const langs: { key: ProgrammingLanguage; name: string; color: string }[] = [
    { key: 'python', name: 'Python', color: '#7c3aed' },
    { key: 'javascript', name: 'JavaScript', color: '#4f46e5' },
    { key: 'java', name: 'Java', color: '#2563eb' },
    { key: 'cpp', name: 'C++', color: '#8b5cf6' },
    { key: 'c', name: 'C', color: '#38bdf8' },
  ];

  return langs.map((l) => {
    const matched = events.filter(
      (e) => CODING_KINDS.has(e.kind) && (e.language || '').toLowerCase() === l.key,
    );
    const scores = matched.filter((e) => typeof e.score === 'number').map((e) => Number(e.score));
    return {
      name: l.name,
      lessons: matched.length,
      score: avg(scores),
      color: l.color,
    };
  });
}

/**
 * Build a real 14-week activity heatmap (intensity 0–4) from recorded activity events.
 */
export function computeRealHeatmap(events: ActivityEvent[]): number[][] {
  const counts = new Map<string, number>();
  for (const e of events) {
    counts.set(e.dateKey, (counts.get(e.dateKey) || 0) + 1);
  }
  const now = new Date();
  const weeks: number[][] = [];
  for (let w = 13; w >= 0; w--) {
    const col: number[] = [];
    for (let d = 6; d >= 0; d--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (w * 7 + d));
      const c = counts.get(toDateKey(date.getTime())) || 0;
      const lvl = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : c <= 5 ? 3 : 4;
      col.push(lvl);
    }
    weeks.push(col);
  }
  return weeks;
}

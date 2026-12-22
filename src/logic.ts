import type { Lift } from './program';
import { WEEKLY_CARDIO_GOAL } from './program';

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
/** Monday of the week containing date. */
export const weekStart = (s: string) => { const d = parseYmd(s); return addDays(s, -((d.getDay() + 6) % 7)); };
export const fmtDate = (s: string) => parseYmd(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
export const fmtClock = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.max(0, secs % 60)).padStart(2, '0')}`;

/** Next weight for a lift from the last time it was done. */
export interface LastPerf { weight: number; reps: number[] }
export function suggestion(l: Lift, last: LastPerf | undefined, step: number): { weight: number; advice: string } {
  if (!last || !last.reps.length) return { weight: l.start, advice: `Start light (about ${l.start} lb). Pick a weight where the last 2 reps feel hard but your form stays clean.` };
  const all = last.reps.length >= l.sets && last.reps.every(r => r >= l.max);
  const miss = last.reps.some(r => r < l.min);
  if (all) return { weight: last.weight + step, advice: `You hit ${l.max} reps on every set last time. Go up to ${last.weight + step} lb.` };
  if (miss) return { weight: last.weight, advice: `Stay at ${last.weight} lb and aim for ${l.min}+ reps on every set.` };
  return { weight: last.weight, advice: `Stay at ${last.weight} lb and add a rep or two. When every set reaches ${l.max}, go up.` };
}

/** Advice after one set, from reps done. */
export function setAdvice(l: Lift, reps: number, weight: number, step: number): string {
  if (reps > l.max + 2) return `Too easy. Next set try ${weight + step} lb.`;
  if (reps < l.min - 2) return `Too heavy. Next set try ${Math.max(0, weight - step)} lb.`;
  if (reps >= l.max) return 'Great set. If the next one feels the same, go up next workout.';
  if (reps < l.min) return 'A bit heavy. Keep the weight, rest fully, aim for more reps.';
  return 'Right in range. Keep it up.';
}

export interface WeekInput { sessions: { date: string; completedAt?: number; cardioMinutes: number }[]; walks: { date: string; minutes: number }[] }
export function weekCardio(i: WeekInput, anyDate: string) {
  const ws = weekStart(anyDate), we = addDays(ws, 7);
  const inW = (d: string) => d >= ws && d < we;
  const workouts = i.sessions.filter(s => s.completedAt && inW(s.date)).reduce((a, s) => a + s.cardioMinutes, 0);
  const walks = i.walks.filter(w => inW(w.date)).reduce((a, w) => a + w.minutes, 0);
  return { workouts, walks, total: workouts + walks, goal: WEEKLY_CARDIO_GOAL };
}

/** Weeks in a row (ending this week, or last week if this one isn't done yet) with ≥ target workouts. */
export function weekStreak(doneDates: string[], today: string, target = 4): number {
  const per = new Map<string, Set<string>>();
  for (const d of doneDates) { const w = weekStart(d); if (!per.has(w)) per.set(w, new Set()); per.get(w)!.add(d); }
  let w = weekStart(today), n = 0;
  if ((per.get(w)?.size ?? 0) < target) w = addDays(w, -7);
  while ((per.get(w)?.size ?? 0) >= target) { n++; w = addDays(w, -7); }
  return n;
}

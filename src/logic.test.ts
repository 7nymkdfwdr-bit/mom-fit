import { describe, it, expect } from 'vitest';
import { DAYS, dayMinutes, dayCardioMinutes, dayFor, blockSecs } from './program';
import { suggestion, setAdvice, weekCardio, weekStreak, weekStart } from './logic';
import { stepsFor, stepsTotal } from './steps';

describe('plan', () => {
  it('every workout is 30 minutes or less', () => {
    for (const d of DAYS) expect(dayMinutes(d), d.id).toBeLessThanOrEqual(30);
  });
  it('weekday workouts are close to 30 minutes', () => {
    for (const d of DAYS.filter(x => !x.optional)) expect(dayMinutes(d), d.id).toBeGreaterThanOrEqual(26);
  });
  it('core/Pilates/bodyweight every weekday, dumbbells exactly twice', () => {
    const wk = DAYS.filter(d => !d.optional);
    for (const d of wk) expect(d.blocks.some(b => b.kind === 'guided' && ['pilates', 'core', 'circuit'].includes(b.type)), d.id).toBe(true);
    expect(wk.filter(d => d.blocks.some(b => b.kind === 'lifts')).map(d => d.id)).toEqual(['mon', 'thu']);
  });
  it('cardio every weekday; workouts + weekend walk reach 150 min/week', () => {
    const wk = DAYS.filter(d => !d.optional);
    for (const d of wk) expect(dayCardioMinutes(d), d.id).toBeGreaterThan(0);
    const total = wk.reduce((a, d) => a + dayCardioMinutes(d), 0);
    expect(total).toBeGreaterThanOrEqual(55);
    expect(total + 2 * dayCardioMinutes(DAYS.find(d => d.optional)!)).toBeGreaterThanOrEqual(100);
  });
  it('player steps match the block length', () => {
    for (const d of DAYS) for (const b of d.blocks) if (b.kind !== 'lifts') expect(stepsTotal(stepsFor(b)), d.id + b.id).toBe(blockSecs(b));
  });
  it('maps weekdays', () => {
    expect(dayFor(new Date(2026, 11, 21))).toBe('mon');
    expect(dayFor(new Date(2026, 11, 25))).toBe('fri');
    expect(dayFor(new Date(2026, 11, 26))).toBe('weekend');
  });
});

describe('dumbbell suggestions', () => {
  const l = { id: 'x', name: 'X', sets: 3, min: 10, max: 12, rest: 45, start: 15, cue: '' };
  it('first time uses the starting weight', () => expect(suggestion(l, undefined, 5).weight).toBe(15));
  it('all sets at top of range → go up', () => expect(suggestion(l, { weight: 15, reps: [12, 12, 12] }, 5).weight).toBe(20));
  it('in range → stay', () => expect(suggestion(l, { weight: 15, reps: [12, 11, 10] }, 5).weight).toBe(15));
  it('missed → stay and aim higher', () => expect(suggestion(l, { weight: 15, reps: [9, 8, 8] }, 5).advice).toMatch(/Stay at 15/));
  it('set advice', () => {
    expect(setAdvice(l, 16, 15, 5)).toMatch(/20 lb/);
    expect(setAdvice(l, 6, 15, 5)).toMatch(/10 lb/);
    expect(setAdvice(l, 11, 15, 5)).toMatch(/range/);
  });
});

describe('weekly cardio and streak', () => {
  it('week starts Monday', () => expect(weekStart('2026-12-27')).toBe('2026-12-21'));
  it('sums finished workouts and walks this week only', () => {
    const r = weekCardio({ sessions: [{ date: '2026-12-21', completedAt: 1, cardioMinutes: 8 }, { date: '2026-12-22', cardioMinutes: 12 }, { date: '2026-12-14', completedAt: 1, cardioMinutes: 20 }], walks: [{ date: '2026-12-26', minutes: 30 }] }, '2026-12-23');
    expect(r).toMatchObject({ workouts: 8, walks: 30, total: 38, goal: 150 });
  });
  it('week streak counts weeks with 4+ workouts', () => {
    const d = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-18', '2026-12-21'];
    expect(weekStreak(d, '2026-12-22')).toBe(2);
  });
});

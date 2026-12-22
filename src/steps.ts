import { TRANSITION, type Block, type CardioKind } from './program';

export interface Step { label: string; secs: number; cue?: string; kind: 'work' | 'next' | 'rest' | 'hard' | 'easy'; side?: boolean; upNext?: string; round?: string }

/** Flatten a guided or cardio block into timed steps for the player. */
export function stepsFor(b: Block, cardio: CardioKind = 'bike'): Step[] {
  const out: Step[] = [];
  if (b.kind === 'guided') {
    for (let r = 0; r < b.rounds; r++) {
      b.moves.forEach((mv, i) => {
        const round = b.rounds > 1 ? `Round ${r + 1} of ${b.rounds}` : undefined;
        if (i > 0) out.push({ label: 'Get ready', secs: TRANSITION, kind: 'next', upNext: mv.name, cue: mv.cue, round });
        out.push({ label: mv.name, secs: mv.secs, cue: mv.cue, kind: 'work', side: mv.side, round });
      });
      if (r < b.rounds - 1 && b.rest) out.push({ label: 'Rest', secs: b.rest, kind: 'rest', upNext: b.moves[0].name, cue: 'Breathe. Sip water.' });
    }
  } else if (b.kind === 'cardio') {
    const what = b.id === 'walk' ? 'Walk' : cardio === 'bike' ? 'Bike' : cardio === 'rope' ? 'Jump rope' : 'Walk / jog';
    const iv = b.intervals;
    if (!iv) out.push({ label: what, secs: b.minutes * 60, cue: b.note, kind: 'work' });
    else {
      out.push({ label: 'Easy warm-up', secs: iv.warm, cue: `${what} easy.`, kind: 'easy' });
      for (let r = 0; r < iv.rounds; r++) {
        out.push({ label: 'Hard!', secs: iv.work, cue: cardio === 'walkjog' ? 'Jog or fast uphill walk.' : 'Push the pace.', kind: 'hard', round: `${r + 1} of ${iv.rounds}` });
        out.push({ label: 'Easy', secs: iv.easy, cue: 'Recover. Slow down and breathe.', kind: 'easy', round: `${r + 1} of ${iv.rounds}` });
      }
      out.push({ label: 'Cool down', secs: iv.cool, cue: 'Easy pace.', kind: 'easy' });
    }
  }
  return out;
}
export const stepsTotal = (s: Step[]) => s.reduce((a, x) => a + x.secs, 0);

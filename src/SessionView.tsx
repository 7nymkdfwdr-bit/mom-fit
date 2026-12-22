import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { blockSecs, CARDIO_NAMES, dayById, type Block, type CardioKind } from './program';
import { stepsFor } from './steps';
import { fmtDate } from './logic';
import { useSettings } from './hooks';
import { unlockAudio, useWakeLock } from './audio';
import Player from './Player';
import Lifts from './Lifts';

const ICON: Record<string, string> = { warmup: '🔥', pilates: '🧘', core: '💪', circuit: '🤸', stretch: '🌿', lifts: '🏋️', cardio: '❤️' };
const iconOf = (b: Block) => ICON[b.kind === 'guided' ? b.type : b.kind];

export default function SessionView({ id, close }: { id: number; close: () => void }) {
  const s = useLiveQuery(() => db.sessions.get(id), [id]);
  const setCount = useLiveQuery(() => db.sets.where('sessionId').equals(id).count(), [id]) ?? 0;
  const [settings] = useSettings();
  const [playing, setPlaying] = useState<Block | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useWakeLock(settings.keepAwake);
  if (!s) return null;
  const day = dayById(s.dayId);
  const cardio: CardioKind = s.cardio ?? settings.cardio;
  const markDone = async (bid: string) => { const cur = await db.sessions.get(id); if (cur && !cur.done.includes(bid)) await db.sessions.update(id, { done: [...cur.done, bid] }); };
  const cardioMins = (done: string[]) => day.blocks.reduce((a, b) => a + (b.kind === 'cardio' && done.includes(b.id) ? b.minutes : 0), 0);

  async function finish() {
    const cur = (await db.sessions.get(id))!;
    const done = [...cur.done];
    for (const b of day.blocks) if (b.kind === 'lifts' && setCount > 0 && !done.includes(b.id)) done.push(b.id);
    if (!done.length) { if (confirm('Nothing done yet. Close this workout without saving?')) { await db.sessions.delete(id); close(); } return; }
    await db.sessions.update(id, { done, completedAt: Date.now(), cardioMinutes: cardioMins(done) });
    close();
  }

  if (playing) return (
    <Player title={playing.title} steps={stepsFor(playing, cardio)}
      onClose={() => setPlaying(null)}
      onDone={async () => { await markDone(playing.id); setPlaying(null); }} />
  );

  return (
    <div className="page">
      <header className="hero">
        <button className="link" onClick={close}>‹ Back</button>
        <h1>{day.name}</h1>
        <p className="muted">{day.focus} · {fmtDate(s.date)}</p>
      </header>
      {day.blocks.some(b => b.kind === 'cardio' && b.id !== 'walk') && (
        <div className="card">
          <label className="field"><span>Today's cardio</span>
            <select aria-label="Cardio type" value={cardio} onChange={e => db.sessions.update(id, { cardio: e.target.value as CardioKind })}>
              {(Object.keys(CARDIO_NAMES) as CardioKind[]).map(k => <option key={k} value={k}>{CARDIO_NAMES[k]}</option>)}
            </select></label>
        </div>
      )}
      <ol className="blocks">
        {day.blocks.map(b => {
          const done = s.done.includes(b.id);
          const mins = Math.round(blockSecs(b) / 60);
          return (
            <li key={b.id} className={'card block' + (done ? ' done' : '')}>
              <div className="b-head">
                <span className="b-ico" aria-hidden>{iconOf(b)}</span>
                <div><h2>{b.title}</h2><small className="muted">{mins} min{b.kind === 'guided' && b.rounds > 1 ? ` · ${b.rounds} rounds` : ''}{b.kind === 'cardio' && b.intervals ? ` · ${b.intervals.rounds} × ${b.intervals.work} s hard` : ''}</small></div>
                {done && <span className="ok" aria-label="Done">✓</span>}
              </div>
              {b.kind === 'guided' && (
                <>
                  <button className="link small" onClick={() => setOpen(open === b.id ? null : b.id)}>{open === b.id ? 'Hide moves' : `See the ${b.moves.length} moves`}</button>
                  {open === b.id && <ul className="moves">{b.moves.map(mv => (
                    <li key={mv.id}><b>{mv.name}</b> · {mv.secs} s<br /><span className="small">{mv.cue}</span>
                      {(mv.easier || mv.harder) && <br />}{mv.easier && <span className="small muted">Easier: {mv.easier} </span>}{mv.harder && <span className="small muted">Harder: {mv.harder}</span>}</li>))}</ul>}
                </>
              )}
              {b.kind === 'cardio' && <p className="small muted">{b.note}</p>}
              {b.kind === 'lifts'
                ? <Lifts lifts={b.lifts} sessionId={id} step={settings.dbStep} />
                : <button className={'btn ' + (done ? '' : 'primary') + ' wide'} onClick={() => { unlockAudio(); setPlaying(b); }}>{done ? 'Do it again' : '▶ Start: ' + b.title}</button>}
            </li>
          );
        })}
      </ol>
      <button className="btn primary wide big" onClick={finish}>Finish workout</button>
    </div>
  );
}

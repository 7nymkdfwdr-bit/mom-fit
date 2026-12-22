import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type SetLog } from './db';
import { setAdvice, suggestion, fmtClock, type LastPerf } from './logic';
import type { Lift } from './program';
import { beep, say, unlockAudio } from './audio';

async function lastPerf(liftId: string, beforeSession: number): Promise<LastPerf | undefined> {
  const sets = (await db.sets.where('liftId').equals(liftId).toArray()).filter(s => s.sessionId !== beforeSession);
  if (!sets.length) return;
  const sid = sets.reduce((a, s) => (s.timestamp > a.timestamp ? s : a)).sessionId;
  const mine = sets.filter(s => s.sessionId === sid).sort((a, b) => a.setIndex - b.setIndex);
  return { weight: Math.max(...mine.map(s => s.weight)), reps: mine.map(s => s.reps) };
}

function RestTimer({ until, onEnd }: { until: number; onEnd: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(id); }, []);
  const left = Math.ceil((until - now) / 1000);
  useEffect(() => { if (left <= 0) { beep(2); say('Next set'); onEnd(); } }, [left, onEnd]);
  return <div className="rest" role="timer">Rest {fmtClock(Math.max(0, left))} <button className="link" onClick={onEnd}>Skip</button></div>;
}

function LiftCard({ lift, sessionId, step }: { lift: Lift; sessionId: number; step: number }) {
  const logged = useLiveQuery(() => db.sets.where('sessionId').equals(sessionId).filter(s => s.liftId === lift.id).sortBy('setIndex'), [sessionId, lift.id]) ?? [];
  const last = useLiveQuery(() => lastPerf(lift.id, sessionId), [lift.id, sessionId]);
  const sug = suggestion(lift, last ?? undefined, step);
  const [weight, setWeight] = useState<number | null>(null);
  const [reps, setReps] = useState<number>(lift.max);
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const [tip, setTip] = useState('');
  const w = weight ?? (logged.length ? logged[logged.length - 1].weight : sug.weight);
  const done = logged.length >= lift.sets;

  async function log() {
    unlockAudio();
    const s: SetLog = { sessionId, liftId: lift.id, setIndex: logged.length, weight: w, reps, timestamp: Date.now() };
    await db.sets.add(s);
    setTip(setAdvice(lift, reps, w, step));
    if (logged.length + 1 < lift.sets) setRestUntil(Date.now() + lift.rest * 1000);
  }

  return (
    <div className={'lift' + (done ? ' done' : '')}>
      <h3>{lift.name}</h3>
      <p className="muted small">{lift.sets} sets × {lift.min}–{lift.max} reps{lift.perSide ? ' each side' : ''} · rest {lift.rest} s</p>
      <details><summary>How to</summary><p className="small">{lift.cue}</p></details>
      <p className="advice small">{sug.advice}</p>
      {logged.length > 0 && <ul className="sets">{logged.map(s => (
        <li key={s.id}>Set {s.setIndex + 1}: <b>{s.weight} lb × {s.reps}</b>
          <button className="x" aria-label={`Delete set ${s.setIndex + 1}`} onClick={() => db.sets.delete(s.id!)}>✕</button></li>))}</ul>}
      {tip && <p className="tip small">{tip}</p>}
      {restUntil && <RestTimer until={restUntil} onEnd={() => setRestUntil(null)} />}
      {!done && (
        <div className="logrow">
          <label><span>lb</span>
            <span className="stepper"><button aria-label={`Less weight for ${lift.name}`} onClick={() => setWeight(Math.max(0, w - step))}>−</button>
              <input inputMode="decimal" aria-label={`Weight for ${lift.name}`} value={w} onChange={e => setWeight(Number(e.target.value) || 0)} />
              <button aria-label={`More weight for ${lift.name}`} onClick={() => setWeight(w + step)}>+</button></span></label>
          <label><span>reps</span>
            <span className="stepper"><button aria-label={`Fewer reps for ${lift.name}`} onClick={() => setReps(Math.max(0, reps - 1))}>−</button>
              <input inputMode="numeric" aria-label={`Reps for ${lift.name}`} value={reps} onChange={e => setReps(Number(e.target.value) || 0)} />
              <button aria-label={`More reps for ${lift.name}`} onClick={() => setReps(reps + 1)}>+</button></span></label>
          <button className="btn primary" onClick={log}>Log set {logged.length + 1}</button>
        </div>
      )}
      {done && <p className="ok small">✓ All {lift.sets} sets done</p>}
    </div>
  );
}

export default function Lifts({ lifts, sessionId, step }: { lifts: Lift[]; sessionId: number; step: number }) {
  return <div className="lifts">{lifts.map(l => <LiftCard key={l.id} lift={l} sessionId={sessionId} step={step} />)}</div>;
}

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { fmtDate, ymd } from './logic';

export function WalkForm({ onSaved }: { onSaved?: () => void }) {
  const [date, setDate] = useState(ymd(new Date()));
  const [minutes, setMinutes] = useState('');
  const [steps, setSteps] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <form className="walkform" onSubmit={async e => {
      e.preventDefault();
      const m = Math.round(Number(minutes)), st = Math.round(Number(steps));
      if (!(m > 0) && !(st > 0)) { setMsg('Enter minutes or steps.'); return; }
      await db.walks.add({ date, minutes: m > 0 ? m : 0, steps: st > 0 ? st : undefined });
      setMinutes(''); setSteps(''); setMsg('Saved ✓'); onSaved?.();
    }}>
      <div className="inline">
        <label className="field"><span>Minutes</span><input inputMode="numeric" aria-label="Walk minutes" value={minutes} onChange={e => setMinutes(e.target.value)} placeholder="30" /></label>
        <label className="field"><span>Steps (optional)</span><input inputMode="numeric" aria-label="Steps" value={steps} onChange={e => setSteps(e.target.value)} placeholder="4000" /></label>
      </div>
      <label className="field"><span>Date</span><input type="date" aria-label="Walk date" value={date} max={ymd(new Date())} onChange={e => setDate(e.target.value)} /></label>
      <button className="btn primary wide" type="submit">Log walk</button>
      {msg && <p className="small ok" role="status">{msg}</p>}
    </form>
  );
}

export function WalkList({ limit = 10 }: { limit?: number }) {
  const walks = useLiveQuery(() => db.walks.orderBy('date').reverse().limit(limit).toArray(), [limit]) ?? [];
  if (!walks.length) return <p className="muted small">No walks logged yet.</p>;
  return (
    <ul className="hist">{walks.map(w => (
      <li key={w.id}><span>{fmtDate(w.date)}</span><b>{w.minutes ? `${w.minutes} min` : ''}{w.minutes && w.steps ? ' · ' : ''}{w.steps ? `${w.steps.toLocaleString()} steps` : ''}</b>
        <button className="x" aria-label={`Delete walk on ${fmtDate(w.date)}`} onClick={() => db.walks.delete(w.id!)}>✕</button></li>))}</ul>
  );
}

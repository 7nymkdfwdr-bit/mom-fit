import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { dayById } from './program';
import { addDays, fmtDate, parseYmd, ymd } from './logic';

export default function Calendar({ openSession }: { openSession: (id: number) => void }) {
  const today = ymd(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const [sel, setSel] = useState(today);
  const sessions = useLiveQuery(() => db.sessions.toArray()) ?? [];
  const walks = useLiveQuery(() => db.walks.toArray()) ?? [];
  const done = sessions.filter(s => s.completedAt);
  const first = parseYmd(month + '-01');
  const start = addDays(month + '-01', -((first.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const shift = (n: number) => { const d = new Date(first); d.setMonth(d.getMonth() + n); setMonth(ymd(d).slice(0, 7)); };
  const inMonth = done.filter(s => s.date.startsWith(month)).length;
  const daySessions = done.filter(s => s.date === sel);
  const dayWalks = walks.filter(w => w.date === sel);

  return (
    <div className="page">
      <header className="hero"><h1>Calendar</h1><p className="muted">{inMonth} workouts this month</p></header>
      <div className="card">
        <div className="cal-head">
          <button className="btn" aria-label="Previous month" onClick={() => shift(-1)}>‹</button>
          <b>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
          <button className="btn" aria-label="Next month" onClick={() => shift(1)}>›</button>
        </div>
        <div className="cal">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <small key={i} className="muted">{d}</small>)}
          {cells.map(d => {
            const w = done.some(s => s.date === d), wk = walks.some(x => x.date === d);
            return <button key={d} className={'day' + (d.startsWith(month) ? '' : ' out') + (w ? ' w' : '') + (d === today ? ' today' : '') + (d === sel ? ' sel' : '')}
              aria-label={`${fmtDate(d)}${w ? ', workout done' : ''}${wk ? ', walk' : ''}`} onClick={() => setSel(d)}>
              {parseYmd(d).getDate()}{wk && <i className="dot" />}</button>;
          })}
        </div>
      </div>
      <div className="card">
        <h2>{fmtDate(sel)}</h2>
        {!daySessions.length && !dayWalks.length && <p className="muted">Nothing logged.</p>}
        {daySessions.map(s => (
          <div key={s.id} className="day-session">
            <b>{dayById(s.dayId).focus}</b>
            <small className="muted"> · {Math.round(((s.completedAt ?? s.startedAt) - s.startedAt) / 60000)} min · {s.cardioMinutes} min cardio</small>
            <div className="inline">
              <button className="btn" onClick={() => openSession(s.id!)}>Open</button>
              <button className="btn danger" onClick={async () => {
                if (!confirm('Delete this workout?')) return;
                await db.transaction('rw', db.sessions, db.sets, async () => { await db.sets.where('sessionId').equals(s.id!).delete(); await db.sessions.delete(s.id!); });
              }}>Delete</button>
            </div>
          </div>
        ))}
        {dayWalks.map(w => <p key={w.id}>🚶 Walk {w.minutes ? `${w.minutes} min` : ''}{w.steps ? ` · ${w.steps.toLocaleString()} steps` : ''}</p>)}
      </div>
    </div>
  );
}

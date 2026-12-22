import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { DAYS, blockSecs, dayCardioMinutes, dayFor, dayMinutes, type DayId } from './program';
import { addDays, weekStart, weekStreak, ymd } from './logic';
import { useSettings } from './hooks';
import { unlockAudio } from './audio';
import WeekBar from './WeekBar';
import { WalkForm } from './Walks';

export default function Today({ openSession }: { openSession: (id: number) => void }) {
  const today = ymd(new Date());
  const [settings] = useSettings();
  const [pick, setPick] = useState<DayId>(dayFor(new Date()));
  const [walkOpen, setWalkOpen] = useState(false);
  const sessions = useLiveQuery(() => db.sessions.toArray()) ?? [];
  const day = DAYS.find(d => d.id === pick)!;
  const open = sessions.find(s => s.date === today && !s.completedAt);
  const doneToday = sessions.filter(s => s.date === today && s.completedAt);
  const ws = weekStart(today);
  const doneDates = [...new Set(sessions.filter(s => s.completedAt).map(s => s.date))];
  const thisWeek = doneDates.filter(d => d >= ws && d < addDays(ws, 7)).length;
  const streak = weekStreak(doneDates, today);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  async function start() {
    unlockAudio();
    const id = await db.sessions.add({ date: today, dayId: pick, startedAt: Date.now(), done: [], cardio: settings.cardio, cardioMinutes: 0 });
    openSession(id);
  }

  return (
    <div className="page">
      <header className="hero">
        <h1>{hello}{settings.name ? `, ${settings.name}` : ''}</h1>
        <p className="muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </header>
      <div className="stats">
        <div><small>This week</small><b>{thisWeek}/5</b></div>
        <div><small>Week streak</small><b>{streak}</b></div>
        <div><small>Today</small><b>{doneToday.length ? '✓' : '—'}</b></div>
      </div>
      <div className="card"><WeekBar /></div>

      <div className="card">
        <div className="chips" role="group" aria-label="Choose workout">
          {DAYS.map(d => <button key={d.id} className={'chip' + (d.id === pick ? ' on' : '')} aria-pressed={d.id === pick} onClick={() => setPick(d.id)}>{d.short}</button>)}
        </div>
        <h2 className="day-title">{day.focus}</h2>
        <p className="muted">{dayMinutes(day)} min total · {dayCardioMinutes(day)} min cardio{day.optional ? ' · optional' : ''}</p>
        <ul className="plan">
          {day.blocks.map(b => <li key={b.id}><span>{b.title}</span><b>{Math.round(blockSecs(b) / 60)} min</b></li>)}
        </ul>
        {open
          ? <button className="btn primary wide big" onClick={() => openSession(open.id!)}>Continue workout</button>
          : <button className="btn primary wide big" onClick={start}>{doneToday.length ? 'Start another workout' : 'Start workout'}</button>}
        {day.optional && <p className="small muted">Or just log your walk below.</p>}
      </div>

      <div className="card">
        <button className="btn wide" aria-expanded={walkOpen} onClick={() => setWalkOpen(!walkOpen)}>🚶 Log a walk or steps</button>
        {walkOpen && <WalkForm onSaved={() => setTimeout(() => setWalkOpen(false), 900)} />}
      </div>
    </div>
  );
}

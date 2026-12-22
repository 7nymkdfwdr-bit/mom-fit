import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { allLifts, WEEKLY_CARDIO_GOAL } from './program';
import { addDays, fmtDate, weekCardio, weekStart, ymd } from './logic';
import { WalkForm, WalkList } from './Walks';

export default function Progress() {
  const data = useLiveQuery(async () => {
    const sessions = await db.sessions.toArray(), walks = await db.walks.toArray(), sets = await db.sets.toArray();
    const ws = weekStart(ymd(new Date()));
    const weeks = Array.from({ length: 8 }, (_, i) => addDays(ws, -7 * (7 - i))).map(w => ({ w, ...weekCardio({ sessions, walks }, w) }));
    const lifts = allLifts().map(l => {
      const mine = sets.filter(s => s.liftId === l.id);
      if (!mine.length) return { l, cur: null as null | number, first: null as null | number, best: 0 };
      const bySess = new Map<number, number>();
      for (const s of mine) bySess.set(s.sessionId, Math.max(bySess.get(s.sessionId) ?? 0, s.weight));
      const order = [...bySess.entries()].sort((a, b) => a[0] - b[0]);
      return { l, cur: order[order.length - 1][1], first: order[0][1], best: Math.max(...order.map(x => x[1])) };
    });
    const totalWorkouts = sessions.filter(s => s.completedAt).length;
    const steps7 = walks.filter(w => w.date > addDays(ymd(new Date()), -7)).reduce((a, w) => a + (w.steps ?? 0), 0);
    return { weeks, lifts, totalWorkouts, steps7 };
  });
  if (!data) return null;
  const max = Math.max(WEEKLY_CARDIO_GOAL, ...data.weeks.map(w => w.total));
  return (
    <div className="page">
      <header className="hero"><h1>Progress</h1><p className="muted">{data.totalWorkouts} workouts all-time</p></header>
      <div className="card">
        <h2>Weekly cardio</h2>
        <div className="weeks" aria-label="Cardio minutes, last 8 weeks">
          <i className="goal" style={{ bottom: (WEEKLY_CARDIO_GOAL / max) * 100 + '%' }} title="150 min goal" />
          {data.weeks.map(w => (
            <div key={w.w} className="wk" title={`${fmtDate(w.w)}: ${w.total} min`}>
              <span style={{ height: (w.total / max) * 100 + '%' }} className={w.total >= WEEKLY_CARDIO_GOAL ? 'full' : ''} />
              <small>{w.total}</small>
            </div>))}
        </div>
        <p className="small muted">Last 8 weeks, minutes. The line is the 150-minute weekly goal.</p>
      </div>
      <div className="card">
        <h2>Dumbbells</h2>
        <ul className="hist">{data.lifts.map(({ l, cur, first }) => (
          <li key={l.id}><span>{l.name}</span><b>{cur == null ? <span className="muted">—</span> : <>{cur} lb{first != null && cur > first ? <small className="up"> ▲{cur - first}</small> : null}</>}</b></li>))}</ul>
      </div>
      <div className="card">
        <h2>Walks & steps</h2>
        {data.steps7 > 0 && <p className="small">{data.steps7.toLocaleString()} steps logged in the last 7 days</p>}
        <WalkForm />
        <WalkList />
      </div>
    </div>
  );
}

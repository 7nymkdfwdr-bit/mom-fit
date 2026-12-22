import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import { weekCardio, ymd } from './logic';

export default function WeekBar() {
  const data = useLiveQuery(async () => weekCardio({ sessions: await db.sessions.toArray(), walks: await db.walks.toArray() }, ymd(new Date())));
  if (!data) return null;
  const pct = Math.min(100, (data.total / data.goal) * 100);
  return (
    <div className="weekbar">
      <div className="wb-top"><b>{data.total} of {data.goal} min</b><span className="muted small">cardio this week</span></div>
      <div className="bar" role="progressbar" aria-valuenow={data.total} aria-valuemax={data.goal} aria-label="Weekly cardio minutes"><i style={{ width: pct + '%' }} className={data.total >= data.goal ? 'full' : ''} /></div>
      <small className="muted">Workouts {data.workouts} min · Walks {data.walks} min{data.total >= data.goal ? ' · Goal reached 🎉' : ''}</small>
    </div>
  );
}

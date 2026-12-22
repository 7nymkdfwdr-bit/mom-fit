import { useEffect, useRef, useState } from 'react';
import { beep, say } from './audio';
import { fmtClock } from './logic';
import { stepsTotal, type Step } from './steps';

/** Full-screen guided timer: counts down each move, beeps and announces the next one. */
export default function Player({ title, steps, onDone, onClose }: { title: string; steps: Step[]; onDone: () => void; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [endAt, setEndAt] = useState(() => Date.now() + steps[0].secs * 1000);
  const [paused, setPaused] = useState<number | null>(null); // remaining ms when paused
  const [now, setNow] = useState(Date.now());
  const half = useRef(false), warned = useRef(false);
  const step = steps[i];

  useEffect(() => { announce(0); /* eslint-disable-next-line */ }, []);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(id); }, []);

  function announce(k: number) {
    const s = steps[k];
    half.current = false; warned.current = false;
    if (s.kind === 'next') say(`Next: ${s.upNext}`);
    else if (s.kind === 'rest') say('Rest');
    else if (s.kind === 'hard') say('Go hard');
    else if (s.kind === 'easy') say(s.label === 'Easy' ? 'Easy' : s.label);
    else say(s.label);
  }
  function go(k: number) {
    if (k >= steps.length) { beep(3, 660); say('Done. Nice work.'); onDone(); return; }
    setI(k); setEndAt(Date.now() + steps[k].secs * 1000); setPaused(null);
    announce(k);
  }

  const remainingMs = paused ?? Math.max(0, endAt - now);
  const remaining = Math.ceil(remainingMs / 1000);
  useEffect(() => {
    if (paused != null) return;
    if (remainingMs <= 0) { beep(2); go(i + 1); return; }
    if (step.side && !half.current && remainingMs <= step.secs * 500) { half.current = true; beep(1, 660); say('Switch sides'); }
    if (!step.side && step.secs >= 300 && !half.current && remainingMs <= step.secs * 500) { half.current = true; beep(1, 660); say('Halfway'); }
    if (!warned.current && remaining === 3 && step.secs > 5) { warned.current = true; beep(1, 520); }
  });

  const elapsedBefore = stepsTotal(steps.slice(0, i));
  const totalLeft = stepsTotal(steps) - elapsedBefore - (step.secs - remaining);
  const pct = 100 * (1 - remainingMs / (step.secs * 1000));
  const next = steps.slice(i + 1).find(s => s.kind !== 'next');

  return (
    <div className={'player k-' + step.kind} role="dialog" aria-label={title}>
      <header>
        <button className="link" onClick={() => { speechSynthesis?.cancel?.(); onClose(); }}>✕ Close</button>
        <span>{title}</span>
        <span className="muted">{fmtClock(totalLeft)} left</span>
      </header>
      <div className="p-main">
        {step.round && <small className="muted">{step.round}</small>}
        <h2 aria-live="polite">{step.kind === 'next' ? <>Next: {step.upNext}</> : step.label}</h2>
        <div className="p-clock" role="timer">{fmtClock(remaining)}</div>
        <div className="p-bar"><i style={{ width: pct + '%' }} /></div>
        {step.cue && <p className="p-cue">{step.cue}</p>}
        {step.side && <p className="muted">Switch sides at the halfway beep.</p>}
      </div>
      <footer>
        <button className="btn" onClick={() => go(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous">◀</button>
        <button className="btn primary big" onClick={() => {
          if (paused != null) { setEndAt(Date.now() + paused); setPaused(null); } else setPaused(remainingMs);
        }}>{paused != null ? 'Resume' : 'Pause'}</button>
        <button className="btn" onClick={() => go(i + 1)} aria-label="Skip">▶</button>
      </footer>
      {next && <p className="p-next muted">Then: {next.label}</p>}
    </div>
  );
}

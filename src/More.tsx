import { useRef, useState } from 'react';
import { exportAll, importAll } from './db';
import { CARDIO_NAMES, type CardioKind } from './program';
import { useSettings } from './hooks';
import { ymd } from './logic';

const GUIDE: [string, string][] = [
  ['Your week', '5 workouts, 30 minutes each: two dumbbell days (Mon, Thu), Pilates and core every day, and cardio every day. Weekends are optional walks and stretching.'],
  ['Cardio goal', 'Aim for 150 minutes a week of moderate cardio (you can talk but not sing). Your 5 workouts give about 65 minutes; walks and the weekend fill the rest. This is the WHO and American College of Sports Medicine guideline for adults.'],
  ['Why dumbbells', 'Strength training at least twice a week is recommended for all adults. Around and after menopause, muscle and bone are lost faster, and lifting challenging weights is one of the best-supported ways to protect both.'],
  ['Choosing weights', 'Pick a weight where the last 2 reps of each set feel hard but your form stays clean. When you reach the top of the rep range on every set, the app tells you to go up.'],
  ['Pilates & core', 'Slow and controlled beats fast. Keep breathing, keep your low back gently pressed down on back-lying moves. Use the easier option any time.'],
  ['The timer', 'Tap Start on a block and the timer guides you: it beeps and announces each move, rest and side switch. You can pause, skip or go back.'],
  ['Listen to your body', 'Mild muscle effort is good; sharp pain is not. Skip or swap any move that hurts. Check with your doctor before starting if you have heart, joint or blood pressure concerns.'],
];

async function saveFile(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Fit 30 backup' }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export default function More() {
  const [s, update] = useSettings();
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const Toggle = ({ k, label, sub }: { k: 'sound' | 'voice' | 'keepAwake'; label: string; sub: string }) => (
    <label className="toggle"><span><b>{label}</b><br /><small className="muted">{sub}</small></span>
      <input type="checkbox" checked={s[k]} onChange={e => update({ [k]: e.target.checked })} aria-label={label} /></label>
  );
  return (
    <div className="page">
      <header className="hero"><h1>More</h1></header>
      <div className="card">
        <h2>Settings</h2>
        <label className="field"><span>Your name</span>
          <input defaultValue={s.name ?? ''} maxLength={30} aria-label="Your name" onBlur={e => update({ name: e.target.value.trim() || undefined })} /></label>
        <label className="field"><span>Usual cardio</span>
          <select aria-label="Usual cardio" value={s.cardio} onChange={e => update({ cardio: e.target.value as CardioKind })}>
            {(Object.keys(CARDIO_NAMES) as CardioKind[]).map(k => <option key={k} value={k}>{CARDIO_NAMES[k]}</option>)}</select></label>
        <label className="field"><span>Dumbbell jumps</span>
          <select aria-label="Dumbbell jumps" value={s.dbStep} onChange={e => update({ dbStep: Number(e.target.value) })}>
            <option value={2.5}>2.5 lb</option><option value={5}>5 lb</option></select></label>
        <Toggle k="sound" label="Beeps" sub="Beep when a move, rest or set ends" />
        <Toggle k="voice" label="Voice cues" sub="Say the next move out loud" />
        <Toggle k="keepAwake" label="Keep screen on" sub="During workouts" />
      </div>
      <div className="card">
        <h2>Guide</h2>
        {GUIDE.map(([t, d]) => <details key={t}><summary>{t}</summary><p className="small">{d}</p></details>)}
      </div>
      <div className="card">
        <h2>Backup</h2>
        <p className="small muted">Your data lives only on this phone. Save a backup now and then (to Files or iCloud Drive).</p>
        <div className="inline">
          <button className="btn" onClick={async () => saveFile(`fit30-backup-${ymd(new Date())}.json`, JSON.stringify(await exportAll()))}>Save backup</button>
          <button className="btn" onClick={() => file.current?.click()}>Restore</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden aria-label="Backup file" onChange={async e => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const j = JSON.parse(await f.text()); if (!confirm('Replace everything on this phone with this backup?')) return; await importAll(j); setMsg('Backup restored ✓'); }
          catch (x) { setMsg((x as Error).message || 'Could not read that file.'); }
          e.target.value = '';
        }} />
        {msg && <p className="small" role="status">{msg}</p>}
      </div>
      <p className="small muted center">Fit 30 · add to Home Screen from Safari's Share menu</p>
    </div>
  );
}

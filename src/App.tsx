import { useEffect, useState } from 'react';
import Today from './Today';
import SessionView from './SessionView';
import Calendar from './Calendar';
import Progress from './Progress';
import More from './More';
import { useSettings } from './hooks';
import { setAudio } from './audio';

const TABS = [['today', 'Today', '☀️'], ['calendar', 'Calendar', '📅'], ['progress', 'Progress', '📈'], ['more', 'More', '⚙️']] as const;
type Tab = typeof TABS[number][0];

export default function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [s] = useSettings();
  useEffect(() => setAudio(s.sound, s.voice), [s.sound, s.voice]);
  useEffect(() => { document.querySelector('main')?.scrollTo(0, 0); }, [tab, sessionId]);
  const open = (id: number) => { setSessionId(id); setTab('today'); };
  return (
    <>
      <main>
        {tab === 'today' && (sessionId != null ? <SessionView id={sessionId} close={() => setSessionId(null)} /> : <Today openSession={open} />)}
        {tab === 'calendar' && <Calendar openSession={open} />}
        {tab === 'progress' && <Progress />}
        {tab === 'more' && <More />}
      </main>
      <nav>
        {TABS.map(([k, label, ico]) => (
          <button key={k} className={tab === k ? 'on' : ''} aria-current={tab === k} onClick={() => setTab(k)}><span aria-hidden>{ico}</span>{label}</button>
        ))}
      </nav>
    </>
  );
}

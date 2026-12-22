import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_SETTINGS, db, getSettings, saveSettings, type Settings } from './db';

export function useSettings(): [Settings, (p: Partial<Settings>) => Promise<void>] {
  const s = useLiveQuery(() => db.kv.get('settings').then(r => ({ ...DEFAULT_SETTINGS, ...((r?.value as Partial<Settings>) ?? {}) })), []) ?? DEFAULT_SETTINGS;
  return [s, async p => { await saveSettings({ ...(await getSettings()), ...p }); }];
}

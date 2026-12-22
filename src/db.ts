import Dexie, { type Table } from 'dexie';
import type { CardioKind, DayId } from './program';

export interface Session { id?: number; date: string; dayId: DayId; startedAt: number; completedAt?: number; done: string[]; cardio?: CardioKind; cardioMinutes: number }
export interface SetLog { id?: number; sessionId: number; liftId: string; setIndex: number; weight: number; reps: number; timestamp: number }
export interface Walk { id?: number; date: string; minutes: number; steps?: number }
export interface Settings { sound: boolean; voice: boolean; keepAwake: boolean; cardio: CardioKind; dbStep: number; name?: string }

export const DEFAULT_SETTINGS: Settings = { sound: true, voice: true, keepAwake: true, cardio: 'bike', dbStep: 5 };

class FitDB extends Dexie {
  sessions!: Table<Session, number>;
  sets!: Table<SetLog, number>;
  walks!: Table<Walk, number>;
  kv!: Table<{ key: string; value: unknown }, string>;
  constructor() {
    super('fit30');
    this.version(1).stores({ sessions: '++id, date, dayId', sets: '++id, sessionId, liftId', walks: '++id, date', kv: 'key' });
  }
}
export const db = new FitDB();

export async function getSettings(): Promise<Settings> {
  const row = await db.kv.get('settings');
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<Settings>) ?? {}) };
}
export async function saveSettings(s: Settings) { await db.kv.put({ key: 'settings', value: s }); }

const TABLES = ['sessions', 'sets', 'walks', 'kv'] as const;
export async function exportAll() {
  const data: Record<string, unknown> = { app: 'fit30', version: 1, exportedAt: new Date().toISOString() };
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  return data;
}
export async function importAll(data: Record<string, unknown>) {
  if (data.app !== 'fit30') throw new Error('This is not a Fit 30 backup file.');
  await db.transaction('rw', TABLES.map(t => db.table(t)), async () => {
    for (const t of TABLES) { await db.table(t).clear(); await db.table(t).bulkAdd((data[t] as object[]) ?? []); }
  });
}

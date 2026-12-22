import { useEffect } from 'react';

let ctx: AudioContext | null = null;
let soundOn = true, voiceOn = true;
export const setAudio = (sound: boolean, voice: boolean) => { soundOn = sound; voiceOn = voice; };

/** Call from a tap so iOS allows sound later. */
export function unlockAudio() {
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { /* no audio */ }
  try { if (voiceOn && 'speechSynthesis' in window) speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(''), { volume: 0 })); } catch { /* ignore */ }
}

export function beep(count = 1, freq = 880) {
  try { navigator.vibrate?.(count > 1 ? [200, 100, 200] : 200); } catch { /* ignore */ }
  if (!soundOn || !ctx) return;
  const t0 = ctx.currentTime;
  for (let i = 0; i < count; i++) {
    const o = ctx.createOscillator(), g = ctx.createGain(), dt = i * 0.22;
    o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t0 + dt);
    g.gain.exponentialRampToValueAtTime(0.5, t0 + dt + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.16);
    o.start(t0 + dt); o.stop(t0 + dt + 0.18);
  }
}

export function say(text: string) {
  if (!voiceOn || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1; speechSynthesis.speak(u); } catch { /* ignore */ }
}

/** Keep the screen on while a workout is open (where supported). */
export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null, dead = false;
    const get = async () => { try { lock = await navigator.wakeLock.request('screen'); if (dead) void lock.release(); } catch { /* ignore */ } };
    void get();
    const vis = () => { if (document.visibilityState === 'visible') void get(); };
    document.addEventListener('visibilitychange', vis);
    return () => { dead = true; document.removeEventListener('visibilitychange', vis); void lock?.release(); };
  }, [enabled]);
}

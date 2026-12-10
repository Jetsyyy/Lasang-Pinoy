/**
 * Timer alarm. Browsers only allow audio after a user gesture, so call primeAudio()
 * from a click (e.g. "Start timer"); the same AudioContext is reused for the alarm.
 */
let ctx: AudioContext | null = null;

export function primeAudio(): void {
  try {
    if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new AudioContext();
    if (ctx?.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

/** Three short beeps plus a vibration where supported. Silent if audio is unavailable. */
export function playAlarm(): void {
  try {
    primeAudio();
    if (ctx) {
      const now = ctx.currentTime;
      [0, 0.35, 0.7, 1.4, 1.75, 2.1].forEach((start) => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.35, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + 0.3);
      });
    }
  } catch {
    // Sound is a nice-to-have.
  }
  if (typeof navigator !== 'undefined') navigator.vibrate?.([300, 120, 300, 120, 300]);
}

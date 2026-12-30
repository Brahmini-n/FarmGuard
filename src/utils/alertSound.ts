/**
 * Synthesizes a clear, gentle farm alert siren using the Web Audio API.
 * Works fully offline without external audio files and respects mute state.
 */
let sharedAudioCtx: AudioContext | null = null;
let activeTimer: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Browser may block audio until user interacts directly.
    });
  }
  return sharedAudioCtx;
}

function playSingleBeep(
  ctx: AudioContext,
  startTime: number,
  freq: number,
  duration: number,
  gainPeak = 0.12
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playAlertBurst(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  playSingleBeep(ctx, now, 780, 0.2, 0.14);
  playSingleBeep(ctx, now + 0.24, 980, 0.2, 0.14);
  playSingleBeep(ctx, now + 0.48, 780, 0.22, 0.12);
}

export function startRepeatingAlertSound(muted: boolean): void {
  stopAlertSound();
  if (muted) return;

  playAlertBurst(false);
  activeTimer = window.setInterval(() => {
    playAlertBurst(false);
  }, 2400);
}

export function stopAlertSound(): void {
  if (activeTimer !== null) {
    window.clearInterval(activeTimer);
    activeTimer = null;
  }
}

export function playGentleConfirmChime(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playSingleBeep(ctx, now, 520, 0.1, 0.08);
  playSingleBeep(ctx, now + 0.12, 680, 0.14, 0.08);
}

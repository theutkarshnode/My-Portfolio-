import confetti from 'canvas-confetti';

const PALETTE = ['#3B82F6', '#7C3AED', '#10B981', '#F59E0B', '#F43F5E'];

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function celebrateTaskComplete(intensity: 'subtle' | 'big' = 'subtle') {
  if (prefersReducedMotion()) return;
  try {
    if (intensity === 'big') {
      confetti({
        particleCount: 85,
        spread: 72,
        origin: { y: 0.62 },
        colors: PALETTE,
        ticks: 210,
      });
      setTimeout(() => {
        confetti({
          particleCount: 42,
          angle: 60,
          spread: 58,
          origin: { x: 0.12, y: 0.68 },
          colors: PALETTE,
        });
        confetti({
          particleCount: 42,
          angle: 120,
          spread: 58,
          origin: { x: 0.88, y: 0.68 },
          colors: PALETTE,
        });
      }, 150);
    } else {
      confetti({
        particleCount: 38,
        spread: 55,
        origin: { y: 0.68 },
        colors: PALETTE,
        scalar: 0.88,
        ticks: 160,
      });
    }
  } catch {
    // Gracefully skip if canvas unavailable
  }
}

export function playChime(type: 'complete' | 'tick' | 'goal' = 'complete') {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      type === 'goal'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'complete'
          ? [523.25, 659.25, 783.99]
          : [440];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.11 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.45);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore autoplay or Web Audio restrictions
  }
}

/**
 * Krátke zvuky syntetizované cez Web Audio API (bez zvukových súborov – funguje aj offline).
 * AudioContext sa vytvára až pri prvom použití (po kliknutí dieťaťa), inak by ho prehliadač zablokoval.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface Note {
  /** začiatok v sekundách od teraz */
  at: number;
  dur: number;
  from: number;
  to?: number;
  type?: OscillatorType;
  vol?: number;
}

function play(notes: Note[], master = 0.5) {
  const ac = audio();
  if (!ac) return;
  const out = ac.createGain();
  out.gain.value = master;
  out.connect(ac.destination);
  const t0 = ac.currentTime + 0.005;
  for (const n of notes) {
    const a = t0 + n.at;
    const osc = ac.createOscillator();
    osc.type = n.type ?? 'sine';
    osc.frequency.setValueAtTime(n.from, a);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, a + n.dur);
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, a);
    env.gain.exponentialRampToValueAtTime(n.vol ?? 0.3, a + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, a + n.dur);
    osc.connect(env).connect(out);
    osc.start(a);
    osc.stop(a + n.dur + 0.02);
  }
}

export type Sound = 'tap' | 'select' | 'on' | 'off' | 'start' | 'hit' | 'miss' | 'repeat' | 'win' | 'lose' | 'poke';

export function playSound(kind: Sound) {
  switch (kind) {
    case 'tap':
      return play([{ at: 0, dur: 0.09, from: 620, to: 420, vol: 0.35 }]);
    case 'select':
      return play([
        { at: 0, dur: 0.09, from: 660, type: 'triangle' },
        { at: 0.07, dur: 0.14, from: 990, type: 'triangle' },
      ]);
    case 'on':
      return play([{ at: 0, dur: 0.14, from: 520, to: 880, type: 'triangle', vol: 0.35 }]);
    case 'off':
      return play([{ at: 0, dur: 0.14, from: 760, to: 400, type: 'triangle', vol: 0.3 }]);
    case 'start':
      return play([523, 659, 784, 1047].map((f, i) => ({ at: i * 0.075, dur: 0.16, from: f, type: 'triangle' as const, vol: 0.3 })));
    case 'hit': // písmeno je v slove – „bublinka“ nahor
      return play([
        { at: 0, dur: 0.13, from: 380, to: 980, vol: 0.4 },
        { at: 0.02, dur: 0.1, from: 760, to: 1500, type: 'triangle', vol: 0.12 },
      ]);
    case 'miss': // písmeno v slove nie je – mäkké „bum-bum“
      return play([
        { at: 0, dur: 0.16, from: 330, to: 280, type: 'triangle', vol: 0.4 },
        { at: 0.17, dur: 0.24, from: 262, to: 196, type: 'triangle', vol: 0.4 },
      ]);
    case 'repeat':
      return play([{ at: 0, dur: 0.08, from: 440, type: 'triangle', vol: 0.25 }]);
    case 'win':
      return play(
        [523, 659, 784, 1047, 1319].map((f, i) => ({ at: i * 0.09, dur: 0.22, from: f, type: 'triangle' as const, vol: 0.32 })),
      );
    case 'lose':
      return play([392, 330, 262].map((f, i) => ({ at: i * 0.18, dur: 0.3, from: f, to: f * 0.94, type: 'triangle' as const, vol: 0.35 })));
    case 'poke': // ťuknutie na postavičku – „boing“
      return play([{ at: 0, dur: 0.22, from: 260, to: 720, type: 'sine', vol: 0.4 }]);
  }
}

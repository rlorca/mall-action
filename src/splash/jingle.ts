/** The FLICKERSOFT jingle: two square-wave voices, playable on any AudioContext. */
export interface JingleNote {
  /** Hz */
  freq: number;
  /** Seconds from the start. */
  at: number;
  /** Seconds. */
  len: number;
  voice: 0 | 1;
}

const N = { C5: 523.25, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G4: 392, C4: 261.63, E4: 329.63 };

export const SPLASH_JINGLE: readonly JingleNote[] = [
  { freq: N.C5, at: 0, len: 0.08, voice: 0 },
  { freq: N.E5, at: 0.08, len: 0.08, voice: 0 },
  { freq: N.G5, at: 0.16, len: 0.08, voice: 0 },
  { freq: N.C6, at: 0.24, len: 0.16, voice: 0 },
  { freq: N.A5, at: 0.44, len: 0.08, voice: 0 },
  { freq: N.E6, at: 0.54, len: 0.45, voice: 0 },
  { freq: N.C4, at: 0, len: 0.2, voice: 1 },
  { freq: N.E4, at: 0.24, len: 0.2, voice: 1 },
  { freq: N.G4, at: 0.54, len: 0.45, voice: 1 },
];

export function playSplashJingle(ctx: AudioContext, out: AudioNode, volume = 0.12): void {
  const start = ctx.currentTime + 0.02;
  for (const n of SPLASH_JINGLE) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.voice === 0 ? 'square' : 'triangle';
    osc.frequency.value = n.freq;
    const at = start + n.at;
    gain.gain.setValueAtTime(volume * (n.voice === 0 ? 1 : 1.8), at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + n.len);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + n.len + 0.02);
  }
}

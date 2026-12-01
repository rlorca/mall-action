// Little pictures: HUD icons and the agent's portrait.
import type { Painter } from './painter';

export const HEAD_ICON = [
  '..HHHH..',
  '.HHHHHH.',
  'HHHSSSHH',
  'HHSESEH.',
  '.HSSSSS.',
  '..SSMS..',
  '.RRCCRR.',
  'RRRCCRRR',
];

export const HEAD_COLOURS = { H: '#3a2018', S: '#f2c39a', E: '#120c24', M: '#8f1230', R: '#e0243a', C: '#e9d8b4' };

export const VEST_ICON = [
  'VV....VV',
  'VVV..VVV',
  'VVVVVVVV',
  '.VVYYVV.',
  '.VVVVVV.',
  '.VVYYVV.',
  '.VVVVVV.',
];

export const RADAR_ICON = [
  '..GGGG..',
  '.G....G.',
  'G..GG..G',
  'G.G.WG.G',
  'G.G..G.G',
  'G..GG..G',
  '.G....G.',
  '..GGGG..',
];

export type Mood = 'smile' | 'wink' | 'peace' | 'cool';

/** The agent's photo, drawn into a w x h frame. */
export function portrait(p: Painter, x: number, y: number, w: number, h: number, mood: Mood, tint = 0): void {
  const skies: Array<[number, string]>[] = [
    [[0, '#3b2a78'], [1, '#ff8f6b']],
    [[0, '#1c2f78'], [1, '#4fe0e8']],
    [[0, '#52306e'], [1, '#ff62c0']],
    [[0, '#1d6048'], [1, '#ffd23f']],
  ];
  p.gradient(x, y, w, h, skies[tint % skies.length]);
  p.clip(x, y, w, h, () => {
    const u = Math.max(1, Math.floor(Math.min(w / 40, h / 34)));
    const cx = Math.round(x + w / 2);
    const base = y + h;
    const r = (dx: number, dy: number, rw: number, rh: number, c: string): void =>
      p.rect(cx + dx * u, base - dy * u, rw * u, rh * u, c);
    // A skyline behind.
    for (let i = 0; i < 9; i++) r(-26 + i * 6, 12 + ((i * 7) % 5) * 2, 5, 14 + ((i * 7) % 5) * 2, 'rgba(18,12,36,0.45)');
    // Coat and collar.
    r(-13, 12, 26, 12, '#e0243a');
    r(-15, 8, 30, 8, '#e0243a');
    r(-4, 12, 8, 12, '#e9d8b4');
    r(-8, 13, 4, 7, '#8f1230');
    r(4, 13, 4, 7, '#8f1230');
    // Neck, head and hair.
    r(-3, 15, 6, 4, '#c98a62');
    r(-8, 28, 16, 14, '#f2c39a');
    r(-9, 31, 18, 5, '#2a1812');
    r(-10, 29, 4, 11, '#2a1812');
    r(6, 29, 4, 8, '#2a1812');
    r(-6, 27, 9, 2, '#2a1812');
    // Face.
    if (mood === 'cool') {
      r(-7, 23, 14, 3, '#120c24');
      r(-5, 22, 3, 1, '#4fe0e8');
    } else {
      r(-5, 23, 2, 2, '#120c24');
      if (mood === 'wink') r(2, 22, 4, 1, '#120c24');
      else r(3, 23, 2, 2, '#120c24');
    }
    r(-3, 18, 6, 1, '#8f1230');
    if (mood !== 'cool') r(-4, 19, 1, 1, '#8f1230'), r(3, 19, 1, 1, '#8f1230');
    if (mood === 'peace') {
      r(11, 17, 2, 8, '#f2c39a');
      r(15, 17, 2, 8, '#f2c39a');
      r(11, 11, 6, 5, '#f2c39a');
      r(11, 7, 6, 7, '#e0243a');
    }
  });
}

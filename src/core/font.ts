import type { Surface } from './surface';

/** 8x8 main font: seven rows of hex per glyph, bit 6 is the leftmost of seven columns. */
const BIG: Record<string, string> = {
  A: '1C3663637F6363', B: '7E63637E63637E', C: '1E33606060331E', D: '7C66636363667C', E: '7F60607C60607F',
  F: '7F60607C606060', G: '1F30606763331F', H: '6363637F636363', I: '3F0C0C0C0C0C3F', J: '0303030303633E',
  K: '63666C787C6E67', L: '6060606060607F', M: '63777F7F6B6363', N: '63737B7F6F6763', O: '3E63636363633E',
  P: '7E6363637E6060', Q: '3E6363636F663D', R: '7E6363677C6E67', S: '3C66603E03633E', T: '3F0C0C0C0C0C0C',
  U: '6363636363633E', V: '636363773E1C08', W: '63636B7F7F7763', X: '63773E1C3E7763', Y: '3333331E0C0C0C',
  Z: '7F070E1C38707F', '0': '1C26636363321C', '1': '0C1C0C0C0C0C3F', '2': '3E63071E3C707F', '3': '3F060C1E03633E',
  '4': '0E1E36667F0606', '5': '7E607E0303633E', '6': '1E30607E63633E', '7': '7F63060C181818', '8': '3E63633E63633E',
  '9': '3E63633F03063C', ' ': '00000000000000', '.': '00000000001818', ',': '00000000181830', '!': '18181818180018',
  '?': '3E63030E180018', "'": '18183000000000', '"': '36361200000000', ':': '00181800181800', ';': '00181800181830',
  '-': '0000003E000000', '/': '03060C18306000', '(': '0C18303030180C', ')': '180C0606060C18', '%': '71720408102747',
  '#': '14147F147F1414', '&': '1C36361C3B663B', $: '083E683E0B3E08', '+': '0008083E080800', '*': '002A1C7F1C2A00',
  '=': '00003E003E0000', '>': '30180C060C1830', '<': '060C1830180C06', '♥': '0036777F3E1C08', '…': '0000000000002A',
  '©': '3E415D515D413E', '↑': '081C3E7F1C1C1C', _: '0000000000007F',
};
/** 3x5 tiny font (signs, bubbles, legends). Width varies per glyph; rows are separated by '/'. */
const TINY: Record<string, string> = {
  A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##', D: '##./#.#/#.#/#.#/##.',
  E: '###/#../##./#../###', F: '###/#../##./#../#..', G: '.##/#../#.#/#.#/.##', H: '#.#/#.#/###/#.#/#.#',
  I: '###/.#./.#./.#./###', J: '..#/..#/..#/#.#/.#.', K: '#.#/#.#/##./#.#/#.#', L: '#../#../#../#../###',
  M: '#...#/##.##/#.#.#/#...#/#...#', N: '#..#/##.#/#.##/#..#/#..#', O: '###/#.#/#.#/#.#/###', P: '###/#.#/###/#../#..',
  Q: '###/#.#/#.#/###/..#', R: '##./#.#/##./#.#/#.#', S: '.##/#../.#./..#/##.', T: '###/.#./.#./.#./.#.',
  U: '#.#/#.#/#.#/#.#/###', V: '#.#/#.#/#.#/#.#/.#.', W: '#...#/#...#/#.#.#/##.##/#...#', X: '#.#/#.#/.#./#.#/#.#',
  Y: '#.#/#.#/.#./.#./.#.', Z: '###/..#/.#./#../###', '0': '.#./#.#/#.#/#.#/.#.', '1': '.#./##./.#./.#./###',
  '2': '##./..#/.#./#../###', '3': '##./..#/.#./..#/##.', '4': '#.#/#.#/###/..#/..#', '5': '###/#../##./..#/##.',
  '6': '.##/#../###/#.#/###', '7': '###/..#/.#./.#./.#.', '8': '###/#.#/###/#.#/###', '9': '###/#.#/###/..#/##.',
  ' ': '../../../../..', '.': '././././#', ',': '../../../.#/#.', '!': '#/#/#/./#', '?': '##./..#/.#./.../.#.',
  "'": '#/#/././.', '"': '#.#/#.#/.../.../...', ':': './#/./#/.', '-': '../../##/../..', '/': '..#/..#/.#./#../#..',
  '(': '.#/#./#./#./.#', ')': '#./.#/.#/.#/#.', '%': '#.#/..#/.#./#../#.#', '#': '#.#/###/#.#/###/#.#',
  '&': '.#./#.#/.#./#.#/.##', $: '.##/##./.#./.##/##.', '*': '#.#/.#./###/.#./#.#', '+': '.../.#./###/.#./...',
  '♥': '.#.#./#####/#####/.###./..#..', '↑': '.#./###/.#./.#./.#.', '=': '../##/../##/..', ';': '../.#/../.#/#.',
  '…': '...../...../...../...../#.#.#', '>': '#../.#./..#/.#./#..', '<': '..#/.#./#../.#./..#',
};
interface Glyph { w: number; rows: number[] }
const big = new Map<string, number[]>();
for (const [ch, hex] of Object.entries(BIG)) big.set(ch, hex.match(/../g)!.map((h) => parseInt(h, 16)));
const tiny = new Map<string, Glyph>();
for (const [ch, s] of Object.entries(TINY)) {
  const rows = s.split('/');
  tiny.set(ch, { w: rows[0]!.length, rows: rows.map((r) => [...r].reduce((a, c, i) => a | (c === '#' ? 1 << i : 0), 0)) });
}

export const hasGlyph = (ch: string): boolean => big.has(ch) && tiny.has(ch);
/** 8x8 bitmap of a main-font glyph, one byte per pixel; the logo scales this up. */
export function glyphBits(ch: string): Uint8Array {
  const rows = big.get(ch) ?? big.get('?')!;
  const out = new Uint8Array(64);
  rows.forEach((r, y) => {
    for (let x = 0; x < 7; x++) if (r & (64 >> x)) out[y * 8 + x] = 1;
  });
  return out;
}
export const textWidth = (s: string): number => s.length * 8;
export function tinyWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += (tiny.get(ch) ?? tiny.get('?')!).w + 1;
  return Math.max(0, w - 1);
}
export function drawText(g: Surface, s: string, x: number, y: number, c: number, shadow = -1): void {
  if (shadow >= 0) drawText(g, s, x + 1, y + 1, shadow);
  let cx = x;
  for (const ch of s) {
    const rows = big.get(ch) ?? big.get('?')!;
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (rows[j]! & (64 >> i)) g.px(cx + i, y + j, c);
    cx += 8;
  }
}
export function drawTiny(g: Surface, s: string, x: number, y: number, c: number): void {
  let cx = x;
  for (const ch of s) {
    const gl = tiny.get(ch) ?? tiny.get('?')!;
    gl.rows.forEach((r, j) => {
      for (let i = 0; i < gl.w; i++) if (r & (1 << i)) g.px(cx + i, y + j, c);
    });
    cx += gl.w + 1;
  }
}
export const centerText = (g: Surface, s: string, cx: number, y: number, c: number, shadow = -1): void =>
  drawText(g, s, Math.round(cx - (s.length * 8 - 1) / 2), y, c, shadow);
export const centerTiny = (g: Surface, s: string, cx: number, y: number, c: number): void =>
  drawTiny(g, s, Math.round(cx - tinyWidth(s) / 2), y, c);

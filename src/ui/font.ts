// The game's pixel font: the studio alphabet plus digits and punctuation.
import { GLYPH_H, GLYPH_W, LETTERS, rowsOf } from '../splash/glyphs';

const MORE: Record<string, string> = {
  0: 'EHJLPHE', 1: '4C4444E', 2: 'EH1248V', 3: 'V2421HE', 4: '26AIV22', 5: 'VGU11HE', 6: '68GUHHE',
  7: 'V124888', 8: 'EHHEHHE', 9: 'EHHF12C',
  '.': '00000CC', ',': '0000C48', ':': '0CC0CC0', ';': '0CC0C48', '!': '4444404', '?': 'EH12404',
  "'": 'C480000', '"': 'AAA0000', '-': '000V000', '+': '044V440', '/': '01248G0', '%': 'OP248J3',
  '#': 'AAVAVAA', '&': 'CIK8LID', '(': '2488842', ')': '8422248', $: '4FKE5U4', '*': '04LEL40',
  '♥': '0AVVE40', '<': '248G842', '>': '8421248', '=': '00V0V00', _: '000000V', '…': '000000L',
  '×': '00A4A00', '↑': '4EL4444', '↓': '4444LE4', '←': '048V840', '→': '042V240', '|': '4444444', '@': 'EHNLNGE',
};

const GLYPHS: Record<string, number[]> = {};
for (const [ch, g] of Object.entries({ ...LETTERS, ...MORE })) GLYPHS[ch] = rowsOf(g);

export { GLYPH_H, GLYPH_W };
export const ADVANCE = GLYPH_W + 1;
export const LINE_H = GLYPH_H + 3;

export const hasGlyph = (ch: string): boolean => ch.toUpperCase() in GLYPHS;

export const glyph = (ch: string): number[] => GLYPHS[ch.toUpperCase()] ?? GLYPHS['?'];

export const textWidth = (text: string, scale = 1): number =>
  text.length ? (Array.from(text).length * ADVANCE - 1) * scale : 0;

/** Visit every lit pixel of a line of text. */
export function eachPixel(text: string, fn: (x: number, y: number) => void): void {
  Array.from(text).forEach((ch, i) => {
    const rows = glyph(ch);
    for (let y = 0; y < GLYPH_H; y++) {
      for (let x = 0; x < GLYPH_W; x++) if (rows[y] & (1 << (GLYPH_W - 1 - x))) fn(i * ADVANCE + x, y);
    }
  });
}

/** Break text into lines of at most `width` characters, on spaces. */
export function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

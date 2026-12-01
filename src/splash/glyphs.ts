// A 5 x 7 pixel alphabet. Each glyph is seven base-32 digits, one per row,
// with the leftmost pixel in the highest bit.
export const LETTERS: Readonly<Record<string, string>> = {
  A: 'EHHVHHH', B: 'UHHUHHU', C: 'EHGGGHE', D: 'SIHHHIS', E: 'VGGUGGV', F: 'VGGUGGG', G: 'EHGNHHF',
  H: 'HHHVHHH', I: 'E44444E', J: '72222IC', K: 'HIKOKIH', L: 'GGGGGGV', M: 'HRLLHHH', N: 'HHPLJHH',
  O: 'EHHHHHE', P: 'UHHUGGG', Q: 'EHHHLID', R: 'UHHUKIH', S: 'FGGE11U', T: 'V444444', U: 'HHHHHHE',
  V: 'HHHHHA4', W: 'HHHLLLA', X: 'HHA4AHH', Y: 'HHA4444', Z: 'V1248GV', ' ': '0000000',
};

export const GLYPH_W = 5;
export const GLYPH_H = 7;

/** Row bit masks of a glyph string. */
export const rowsOf = (glyph: string): number[] => Array.from(glyph, (d) => parseInt(d, 32));

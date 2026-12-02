/**
 * MALL ACTION soundtrack, written in the MML dialect described in ./mml.ts.
 * Every song uses exactly the four NES channels: [pulse 1, pulse 2, triangle, noise].
 * All melodies are original compositions for this game.
 *
 * Writing convention: one bar between "|" marks; a bar that can't rely on the previous octave starts with "oN".
 * Looping songs must have all four channels the same length in ticks (tests enforce it).
 */

import type { JingleId, TrackId } from './ids';
import type { SongDef } from './sequencer';

// ---------------------------------------------------------------- helpers

const rep = (s: string, n: number): string => `[${s}]${n}`;
/** four-note arpeggio pattern repeated to fill a bar at the current default length */
const arp = (oct: number, pat: string, times = 4): string => `o${oct}[${pat}]${times}`;
/** surf-guitar tremolo: a note re-picked in 32nds for 1/denom of a whole note */
const trem = (note: string, denom: number): string => `[${note}32]${32 / denom}`;
/** bossa comping figure on two chord tones (tokens carry their own octave, e.g. "o4g") */
const comp = (x: string, y: string): string => `${x}4 ${y}8 ${x}8 r8 ${y}8 r8 ${x}8`;
/** bossa bass: root (dotted quarter), fifth, fifth (dotted quarter), root */
const bossa = (root: string, fifth: string): string => `${root}4. ${fifth}8 ${fifth}4. ${root}8`;

// Common drum bars (noise channel, 4/4)
const ROCK = 'K8 H8 S8 H8 K8 K8 S8 H8';
const ROCK_C = 'C8 H8 S8 H8 K8 K8 S8 H8';
const ROCK_FILL = 'K8 H8 S8 H8 S16 S16 S16 S16 S8 S8';

// ---------------------------------------------------------------- TITLE
// Heroic spy theme in D minor. A: the hook (bars 1-8), B: the climb (bars 9-16).
const TITLE_MELODY = `
o4 a8. a16 >d8 e8 f4 e8 d8 | c+4 d8 e8 a4 r4 | f8. f16 g8 a8 b-4 a8 g8 | a4. g8 e4 c4 |
o4 a8. a16 >d8 e8 f4 e8 d8 | c+4 d8 e8 f4 a4 | b-8. a16 g8 f8 g4 b-4 | a2 r8 a8 b8 >c+8 |
o6 d4. c8 <b-4 a4 | g4. a8 g8 f8 e8 g8 | a4. e8 c8 e8 a8 >c8 | d4 c8 <a8 f4 d4 |
o5 g8. g16 b-8 >d8 c4 <b-8 a8 | g8. g16 >c8 e8 d4 c8 <b-8 | f4 b-4 >d4 f4 | e2 c+4 <a4 |`;

const A_DM = 'dfa>d<';
const A_BB = 'dfb->d<';
const A_C = 'eg>ce<';
const A_GM = 'dgb->d<';
const A_A = 'c+ea>c+<';
const A_AM = 'cea>c<';

const TITLE_P2 = `@0 v5 q6 l16
${arp(4, A_DM)} ${arp(4, A_DM)} ${arp(4, A_BB)} ${arp(4, A_C)}
${arp(4, A_DM)} ${arp(4, A_DM)} ${arp(4, A_GM)} ${arp(4, A_A)}
v6 ${arp(4, A_BB)} ${arp(4, A_C)} ${arp(4, A_AM)} ${arp(4, A_DM)}
${arp(4, A_GM)} ${arp(4, A_C)} ${arp(4, A_BB)} ${arp(4, A_A)}`;

const pump = (oct: number, n: string): string => `o${oct}[${n}>${n}<]4`;
const TITLE_TRI = `q7 l8
${pump(2, 'd')} ${pump(2, 'd')} ${pump(1, 'b-')} ${pump(2, 'c')}
${pump(2, 'd')} ${pump(2, 'd')} ${pump(1, 'g')} ${pump(1, 'a')}
${pump(1, 'b-')} ${pump(2, 'c')} ${pump(1, 'a')} ${pump(2, 'd')}
${pump(1, 'g')} ${pump(2, 'c')} ${pump(1, 'b-')} o1 a8 >a8< a8 >a8 c+8 e8 g8 a8`;

const TITLE_NOISE = `v12 ${ROCK_C} ${rep(ROCK, 6)} ${ROCK_FILL} ${ROCK_C} ${rep(ROCK, 6)} ${ROCK_FILL}`;

// ---------------------------------------------------------------- MALL (ambient bed)
// Fmaj7 Em7 Dm7 Cmaj7 Bbmaj7 Am7 Gm7 C, slow pads with two rare bell phrases.
const PAD1 = '@2 v6 s40 y0 w8 q8';
const BELL = '@0 v8 s0 y8 w0 q8';
const MALL_P1 = `
${PAD1} o4 a1 | g1 | f1 | e2 ${BELL} o5 g4 >c4 |
${PAD1} o4 d1 | e1 | d1 | e2 ${BELL} o5 e8 g8 >c4 |`;
const MALL_P2 = '@1 v5 s50 w6 q8 o4 e1 | d1 | c1 | <b1 | a1 | >c1 | <b-1 | g1 |';
const MALL_TRI = 'v9 q8 o2 f2 >c2< | e2 b2 | d2 a2 | c2 g2 | <b-2 >f2 | <a2 >e2 | <g2 >d2 | c2 g2 |';
const MALL_NOISE = `v3 ${rep('r2 B4 r4 | r1', 4)}`;

// ---------------------------------------------------------------- ALARM
// Tense E-minor groove at 168 bpm; pulse 2 plays a hi-lo siren in bars 1-4 and 9-12.
const ALARM_P1 = `@2 v10 q5 l8
o5 e r e g r f+ e d+ | e4 r8 b8 >c4 <b4 | e r e g r f+ e d+ | e4 r8 g8 f+4 d+4 |
o5 c r c e r d c <b | >c4 r8 g8 a4 g4 | f+ r f+ a r g f+ d+ | f+2 d+4 <b4 |
q7 o5 b2 a4 g4 | f+2 g4 a4 | b2 >c4 <b4 | a2 g4 f+4 |
o5 e2 g4 >c4 | o5 d2 c4 <a4 | o5 d+2 f+4 a4 | b4 a4 f+4 d+4 |`;
const SIREN = '@1 v5 q8 w25 o6 e4 o5 b4 o6 e4 o5 b4';
const STAB = (n: string): string => `[r8 ${n}8]4`;
const ALARM_P2 = `
${rep(SIREN, 4)} q4 w0 v5 o4 ${STAB('e')} ${STAB('e')} ${STAB('d+')} ${STAB('d+')}
${rep(SIREN, 4)} q4 w0 v5 o4 ${STAB('g')} ${STAB('f+')} ${STAB('d+')} ${STAB('f+')}`;
const AL_EM = 'o2 e8 e8 >e8< e8 g8 e8 a8 b-8';
const AL_C = 'o2 c8 c8 >c8< c8 e8 c8 f8 f+8';
const AL_D = 'o2 d8 d8 >d8< d8 f+8 d8 a8 a-8';
const AL_B = 'o1 b8 b8 >b8< b8 >d+8< b8 >f+8 f8';
const ALARM_TRI = `q7 ${rep(AL_EM, 4)} ${AL_C} ${AL_C} ${AL_B} ${AL_B} ${rep(AL_EM, 4)} ${AL_C} ${AL_D} ${AL_B} ${AL_B}`;
const GROOVE16 = 'K16 H16 H16 H16 S16 H16 H16 K16 K16 H16 H16 H16 S16 H16 H16 H16';
const FILL16 = 'K16 H16 S16 H16 S16 S16 S16 S16 T16 T16 T16 T16 S16 S16 S16 S16';
const ALARM_NOISE = `v11 ${rep(GROOVE16, 7)} ${FILL16} ${rep(GROOVE16, 7)} ${FILL16}`;

// ---------------------------------------------------------------- ELEVATOR (muzak cover of the title theme)
const ELEV_P1 = `@2 v8 q7 w18 s3 ${TITLE_MELODY}`;
// line-cliche inner voice (D C# C B) under the Dm bars, soft "strings"
const ELEV_P2 = `@0 v4 q8 s12 w6
o4 d2 c+2 | c2 <b2 | >d2 f2 | e2 g2 | d2 c+2 | c2 <b2 | >d2 <b-2 | >c+2 e2 |
f2 d2 | e2 g2 | e2 c2 | f2 a2 | <b-2 >d2 | e2 g2 | f2 d2 | e2 c+2 |`;
const tb = (root: string, fifth: string): string => `${root}4. ${fifth}8 ${root}4 ${fifth}4`;
const T_DM = tb('o2d', 'o2a');
const T_BB = tb('o1b-', 'o2f');
const T_C = tb('o2c', 'o2g');
const T_GM = tb('o1g', 'o2d');
const T_A = tb('o1a', 'o2e');
const ELEV_TRI = `v12 q6
${T_DM} ${T_DM} ${T_BB} ${T_C} ${T_DM} ${T_DM} ${T_GM} ${T_A}
${T_BB} ${T_C} ${T_A} ${T_DM} ${T_GM} ${T_C} ${T_BB} ${T_A}`;
const ELEV_NOISE = `v5 ${rep(rep('B6 H12', 4), 16)}`;

// ---------------------------------------------------------------- F12: disco strut (A dorian)
const F12_P1 = `@1 v10 q5
o5 r8 e8 g8 a8 r8 a8 g8 e8 | g8 a4 e8 r2 | r8 f+8 a8 b8 r8 b8 a8 f+8 | a8 b4 >d8 r2 |
o5 r8 e8 g8 a8 >c8 <a8 g8 e8 | d8 e4 c8 <a4 r4 | o5 r8 a8 >c8 d8 e8 d8 c8 <a8 | b4 a4 f+4 r4 |
o5 c4. <a8 >c8 e8 r8 c8 | f4 e4 c4 <a4 | o4 b4. g+8 b8 >d8 r8 <b8 | o5 d4 e4 g+4 b4 |
o5 a4. g8 e8 g8 r8 e8 | f+4. e8 d8 e8 r8 f+8 | a8 g8 f8 e8 f8 e8 c8 <a8 | o5 g+4 b4 >e4 r4 |`;
const SC_AM = '[r8 e8 r8 g8]2';
const SC_D = '[r8 f+8 r8 a8]2';
const SC_F = '[r8 a8 r8 >c8<]2';
const SC_E = '[r8 g+8 r8 b8]2';
const F12_P2 = `@0 v6 q3 o4
${SC_AM} ${SC_AM} ${SC_D} ${SC_D} ${SC_AM} ${SC_AM} ${SC_D} ${SC_D}
${SC_F} ${SC_F} ${SC_E} ${SC_E} ${SC_AM} ${SC_D} ${SC_F} ${SC_E}`;
const F12_TRI = `q6 l8
${pump(2, 'a')} ${pump(2, 'a')} ${pump(2, 'd')} ${pump(2, 'd')} ${pump(2, 'a')} ${pump(2, 'a')} ${pump(2, 'd')} ${pump(2, 'd')}
${pump(2, 'f')} ${pump(2, 'f')} ${pump(2, 'e')} ${pump(2, 'e')} ${pump(2, 'a')} ${pump(2, 'd')} ${pump(2, 'f')} ${pump(2, 'e')}`;
const DISCO = 'K8 O8 S8 O8 K8 O8 S8 O8';
const DISCO_C = 'C8 O8 S8 O8 K8 O8 S8 O8';
const DISCO_FILL = 'K8 O8 S8 O8 S16 S16 S16 S16 S8 S8';
const F12_NOISE = `v11 ${DISCO_C} ${rep(DISCO, 6)} ${DISCO_FILL} ${DISCO_C} ${rep(DISCO, 6)} ${DISCO_FILL}`;

// ---------------------------------------------------------------- RADIOSHOCK: bleepy arpeggios (C lydian-ish)
const R_C = 'ceg>c<';
const R_D = 'df+a>d<';
const R_EM = 'egb>e<';
const R_AM = 'ea>ce<';
const R_F = 'fa>cf<';
const R_G = 'gb>dg<';
const R_BB = 'fb->df<';
const RS_P1 = `@1 v6 q6 l32
${arp(4, R_C, 8)} ${arp(4, R_D, 8)} ${arp(4, R_EM, 8)} ${arp(4, R_C, 8)}
${arp(4, R_C, 8)} ${arp(4, R_D, 8)} ${arp(4, R_EM, 8)} ${arp(4, R_C, 8)}
${arp(4, R_AM, 8)} ${arp(4, R_F, 8)} ${arp(4, R_G, 8)} ${arp(4, R_G, 8)}
${arp(4, R_AM, 8)} ${arp(4, R_F, 8)} ${arp(4, R_BB, 8)} ${arp(4, R_G, 8)}`;
const RS_P2 = `@0 v10 q4
o5 e8 g8 >c8< b8 g8 e8 g4 | f+8 a8 >d8< a8 f+8 e8 d4 | g8 b8 >e8 d8< b8 g8 e4 | e8 g8 a8 g8 e8 d8 c4 |
o5 e8 g8 >c8< b8 g8 e8 g4 | f+8 a8 >d8< a8 f+8 e8 d4 | g8 b8 >e8 d8< b8 g8 e4 | e8 g8 a8 b8 >c4< r4 |
o5 a8 >c8 e8 c8< a8 >c8 e4< | a8 >c8 f8 c8< a8 >c8 f4< | b8 >d8 g8 d8< b8 >d8 g4< | >d8 c8< b8 a8 g4 r4 |
o5 a8 >c8 e8 c8< a8 >c8 e4< | a8 >c8 f8 c8< a8 >c8 f4< | b-8 >d8 f8 d8< b-8 >d8 f4< | g8 a8 b8 >d8 g4< r4 |`;
const eb = (oct: number, n: string): string => `o${oct}[${n}8 ${n}8 >${n}8< ${n}8]2`;
const RS_TRI = `q6
${eb(2, 'c')} ${eb(2, 'd')} ${eb(2, 'e')} ${eb(2, 'c')} ${eb(2, 'c')} ${eb(2, 'd')} ${eb(2, 'e')} ${eb(2, 'c')}
${eb(1, 'a')} ${eb(2, 'f')} ${eb(2, 'g')} ${eb(2, 'g')} ${eb(1, 'a')} ${eb(2, 'f')} ${eb(1, 'b-')} ${eb(2, 'g')}`;
const RS_NOISE = `v9 ${rep(rep('K16 M16 H16 M16 S16 M16 H16 M16', 2), 16)}`;

// ---------------------------------------------------------------- KGB: music-box waltz, 3/4, E minor
const KGB_P1 = `@0 v10 y7 q8
o5 e4 g4 b4 | >e2 d+4< | >c4< b4 a4 | e2. |
o5 d+4 f+4 a4 | b2 a4 | g4 f+4 e4 | e2 <b4 |
o5 e4 g4 >c4< | >d2 c4< | o4 b4 >d4 g4 | b2 a4 |
o5 >c4< a4 e4 | f+4 d+4 <b4 | o5 e4 g4 b4 | f+2 d+4 |
o5 e4 g4 b4 | >e2 d+4< | >c4< b4 a4 | e2. |
o5 g4 e4 c4 | d+4 f+4 a4 | g4 f+4 d+4 | e2. |`;
const W_EM = 'r4 g4 b4';
const W_AM = 'r4 a4 >c4<';
const W_B7 = 'r4 f+4 a4';
const W_C = 'r4 e4 g4';
const W_G = 'r4 g4 b4';
const KGB_P2 = `@1 v5 y5 q8 o4
${W_EM} ${W_EM} ${W_AM} ${W_AM} ${W_B7} ${W_B7} ${W_EM} ${W_EM}
${W_C} ${W_C} ${W_G} ${W_G} ${W_AM} ${W_B7} ${W_EM} ${W_B7}
${W_EM} ${W_EM} ${W_AM} ${W_AM} ${W_C} ${W_B7} ${W_EM} ${W_EM}`;
const O_EM = 'o3 e4 r2';
const O_AM = 'o2 a4 r2';
const O_B7 = 'o2 b4 r2';
const O_C = 'o3 c4 r2';
const O_G = 'o2 g4 r2';
const KGB_TRI = `v13 q6
${O_EM} ${O_EM} ${O_AM} ${O_AM} ${O_B7} ${O_B7} ${O_EM} ${O_EM}
${O_C} ${O_C} ${O_G} ${O_G} ${O_AM} ${O_B7} ${O_EM} ${O_B7}
${O_EM} ${O_EM} ${O_AM} ${O_AM} ${O_C} ${O_B7} ${O_EM} ${O_EM}`;
const KGB_NOISE = `v4 ${rep('M4 r4 B4', 24)}`;

// ---------------------------------------------------------------- HOTSPY: boardwalk polka (F major)
const HS_P1 = `@1 v11 q5
o5 c8 <a8 >c8 f8 a8 g8 f8 c8 | d8 c8 <a8 >c8 f4 r4 | o5 e8 <g8 >e8 g8 b-8 a8 g8 e8 | f8 e8 d8 e8 c4 r4 |
o4 b-8 >c8 d8 e8 g8 b-8 a8 g8 | e8 c8 d8 e8 g4 r4 | o5 a8 g8 f8 g8 a8 >c8< a8 f8 | g8 e8 c8 e8 f4 r4 |
o5 d8 d16 d16 f8 d8 b-8 a8 b-8 >d8< | >c8< b-8 a8 g8 f4 r4 | o5 c8 c16 c16 f8 c8 a8 g8 a8 >c8< | b-8 a8 g8 a8 f4 r4 |
o5 g8 g16 g16 b-8 g8 e8 d8 e8 g8 | >c8< b-8 a8 g8 e4 r4 | o5 f8 a8 >c8< a8 g8 b-8 e8 g8 | f4 r8 c8 f4 r4 |`;
const PAH_F = '[r8 a8 r8 >c8<]2';
const PAH_C7 = '[r8 g8 r8 b-8]2';
const PAH_BB = '[r8 b-8 r8 >d8<]2';
const HS_P2 = `@2 v6 q4 o4
${PAH_F} ${PAH_F} ${PAH_C7} ${PAH_C7} ${PAH_C7} ${PAH_C7} ${PAH_F} ${PAH_F}
${PAH_BB} ${PAH_BB} ${PAH_F} ${PAH_F} ${PAH_C7} ${PAH_C7} ${PAH_F} ${PAH_F}`;
const OOM_F = 'o2[f8 r8 c8 r8]2';
const OOM_C7 = 'o2[c8 r8 <g8 r8>]2';
const OOM_BB = 'o1[b-8 r8 >f8 r8<]2';
const HS_TRI = `q4
${OOM_F} ${OOM_F} ${OOM_C7} ${OOM_C7} ${OOM_C7} ${OOM_C7} ${OOM_F} ${OOM_F}
${OOM_BB} ${OOM_BB} ${OOM_F} ${OOM_F} ${OOM_C7} ${OOM_C7} ${OOM_F} ${OOM_F}`;
const POLKA = 'K8 H8 K8 S8 K8 H8 K8 S8';
const POLKA_FILL = 'K8 H8 K8 S8 S16 S16 S16 S16 C4';
const HS_NOISE = `v10 ${rep(`${rep(POLKA, 7)} ${POLKA_FILL}`, 2)}`;

// ---------------------------------------------------------------- FOOTLOCK: stadium march (Bb major)
const FL_P1 = `@2 v11 q6
o4 f8. f16 b-8. >d16 f4 d4 | o5 c8. d16 e-8. d16 c4 <b-4 | o4 g8. b-16 >e-8. d16 c4 <b-4 | o4 f2 r4 f4 |
o4 b-8. >c16 d8. e-16 f4 d4 | o5 d4. e-8 d4 <b-4 | o5 c8. d16 e8. f16 g4 e4 | o5 f2 r2 |
o5 d8. d16 d8. e-16 f4 d4 | o5 b-4 f4 d4 <b-4 | o5 e-8. e-16 e-8. f16 g4 e-4 | o5 b-4 g4 e-4 <b-4 |
o5 f4. d8 f4 b-4 | o5 a4. g8 f4 e-4 | o5 d8. f16 b-8. a16 b-4 >d4 | o5 b-2 r4 <f4 |`;
const AB = (x: string, y: string): string => `[r8 ${x}8 r8 ${y}8]2`;
const FL_P2 = `@1 v6 q5 o4
${AB('d', 'f')} ${AB('d', 'f')} ${AB('e-', 'g')} ${AB('d', 'f')} ${AB('d', 'f')} ${AB('d', 'g')} ${AB('e', 'g')} ${AB('f', 'a')}
${AB('d', 'f')} ${AB('d', 'f')} ${AB('e-', 'g')} ${AB('e-', 'g')} ${AB('d', 'f')} ${AB('f', 'a')} ${AB('d', 'f')} ${AB('d', 'f')}`;
const M_BB = 'o2[b-4 f4]2';
const M_EB = 'o2[e-4 b-4]2';
const M_GM = 'o2[g4 d4]2';
const M_C = 'o2[c4 g4]2';
const M_F = 'o2[f4 c4]2';
const FL_TRI = `q6
${M_BB} ${M_BB} ${M_EB} ${M_BB} ${M_BB} ${M_GM} ${M_C} ${M_F}
${M_BB} ${M_BB} ${M_EB} ${M_EB} ${M_BB} ${M_F} ${M_BB} ${M_BB}`;
const MARCH = 'K8 S16 S16 S8 S8 K8 S16 S16 S8 S8';
const MARCH_C = 'C8 S16 S16 S8 S8 K8 S16 S16 S8 S8';
const MARCH_FILL = 'S16 S16 S16 S16 S16 S16 S16 S16 S8 S8 C4';
const FL_NOISE = `v10 ${rep(MARCH, 7)} ${MARCH_FILL} ${MARCH_C} ${rep(MARCH, 6)} ${MARCH_FILL}`;

// ---------------------------------------------------------------- SAMBADDY: rock riff (E minor)
const RIFF = 'o4 e8 e8 g8 a8 r8 a8 g8 e8 | d8 e8 r8 e8 g4 a8 g8 |';
const SB_LEAD = `
o5 e4 g4 e8 d8 c4 | d4 f+4 a4 g8 f+8 | g2 e4 <b4 | o5 e2. r4 |
o5 e4 g4 >c4< b8 a8 | a4 f+4 d4 e8 f+8 | f+2 d+4 f+4 | b2 a4 f+4 |`;
const SB_P1 = `@2 v10 q6 _0 ${RIFF} ${RIFF} _5 ${RIFF} _0 ${RIFF} @1 v11 q7 ${SB_LEAD}`;
const SB_P2 = `@1 v7 q6 _-5 ${RIFF} ${RIFF} _0 ${RIFF} _-5 ${RIFF} _0 v6 q8 s4 o4 g1 | a1 | b1 | b1 | g1 | a1 | f+1 | f+1 | s0`;
const r8x8 = (oct: number, n: string): string => `o${oct}[${n}8]8`;
const SB_TRI = `q6
${r8x8(2, 'e')} ${r8x8(2, 'e')} ${r8x8(2, 'e')} ${r8x8(2, 'e')} ${r8x8(2, 'a')} ${r8x8(2, 'a')} ${r8x8(2, 'e')} ${r8x8(2, 'e')}
${r8x8(2, 'c')} ${r8x8(2, 'd')} ${r8x8(2, 'e')} ${r8x8(2, 'e')} ${r8x8(2, 'c')} ${r8x8(2, 'd')} ${r8x8(1, 'b')} ${r8x8(1, 'b')}`;
const SB_NOISE = `v12 ${ROCK_C} ${rep(ROCK, 6)} ${ROCK_FILL} ${ROCK_C} ${rep(ROCK, 6)} ${ROCK_FILL}`;

// ---------------------------------------------------------------- CROOKSTONE: lounge bossa nova (A minor ii-V cycle)
const CS_P1 = `@2 v9 q8 w12 s2
o5 e2 d8 c8 <b8 >c8 | o5 e4. d8 r4 c4 | o4 b2 a8 g8 f+8 g8 | o4 b4. g8 e2 |
o4 a2 g8 a8 b8 >c8 | o5 d4. c8 <b4 a4 | o4 g+4. b8 >d4 c4 | o4 b4 a2 r4 |
o5 a2 g8 e8 c8 e8 | o5 f+4. e8 d4 c4 | o5 d2 <b8 a8 g8 b8 | o4 g2. r4 |
o5 c2 <a8 g8 a8 >c8 | o5 d4. f8 e4 d4 | o5 d4. c8 <b4 g+4 | o4 a2. r4 |`;
const CS_COMP = [
  comp('o4g', 'o5c'), comp('o4f+', 'o5c'), comp('o4f+', 'o4b'), comp('o4e', 'o4b'),
  comp('o4e', 'o4a'), comp('o4d', 'o4a'), comp('o4d', 'o4g+'), comp('o4c', 'o4e'),
].join(' ');
const CS_P2 = `@1 v5 q5 ${CS_COMP} ${CS_COMP}`;
const CS_BASS = [
  bossa('o2a', 'o3e'), bossa('o2d', 'o2a'), bossa('o2g', 'o3d'), bossa('o2c', 'o2g'),
  bossa('o2f', 'o3c'), bossa('o2b', 'o3f'), bossa('o2e', 'o2b'), bossa('o2a', 'o3e'),
].join(' ');
const CS_TRI = `v14 q7 ${CS_BASS} ${CS_BASS}`;
const CS_NOISE = `v6 ${rep('M16 H16 H16 M16 H16 H16 M16 H16 H16 H16 M16 H16 M16 H16 H16 H16', 16)}`;

// ---------------------------------------------------------------- SHARPER IMAGE-ish: dreamy synth pads (Eb lydian colours)
const SH_P1 = '@1 v7 s20 w14 q8 o5 b-2. g4 | a1 | f2 e4 d4 | d2 c4 <b4 | o5 d2. e-4 | g1 | f2 e-4 f4 | d1 |';
const SH_P2 = '@2 v4 s40 w8 q8 o4 g1 | f1 | a1 | g1 | e-1 | c1 | e-1 | d1 |';
const SH_TRI = `v10 q6 l8
${arp(3, 'e-gb->d<', 2)} ${arp(3, 'e-fa>c<', 2)} ${arp(3, 'dfa>c<', 2)} ${arp(3, 'dgb>d<', 2)}
${arp(3, 'ce-g>d<', 2)} ${arp(2, 'a->ce-g<', 2)} ${arp(2, 'b->e-fb-<', 2)} ${arp(2, 'b->dfb-<', 2)}`;
const SH_NOISE = `v4 ${rep('K4 H8 H8 B4 H8 O8', 8)}`;

// ---------------------------------------------------------------- SPENDERS: surf groove (E)
const SP_P1 = `@1 v10 q6
o5 e8 g8 a8 b8 ${trem('b', 2)} | o5 a8 g8 e8 d8 ${trem('e', 2)} | o5 c+8 e8 f+8 a8 ${trem('a', 2)} | o5 g8 f+8 e8 c+8 ${trem('e', 2)} |
o5 e8 g8 a8 b8 ${trem('b', 4)} a8 g8 | o5 e8 d8 e8 g8 ${trem('e', 2)} | o5 f+8 a8 b8 a8 ${trem('f+', 2)} | o5 a8 g8 f+8 e8 ${trem('c+', 2)} |
o5 e8 g8 >c8< b8 ${trem('g', 2)} | o5 f+8 a8 >d8< a8 ${trem('f+', 2)} | o5 g8 a8 b8 >d8< ${trem('b', 2)} | o5 r8 b8 a8 g8 ${trem('e', 2)} |
o5 e8 g8 >c8 e8 ${trem('c', 2)} | o5 f+8 a8 >d8 f+8 ${trem('d', 2)} | o5 f+4 a4 b4 >d+4 | o5 b4 a4 f+4 d+4 |`;
const SG = (x: string, y: string): string => `o4[r8 ${x}8 r8 ${y}8]2`;
const SP_P2 = `@0 v5 q4
${SG('b', 'e')} ${SG('b', 'e')} ${SG('c+', 'e')} ${SG('c+', 'e')} ${SG('b', 'e')} ${SG('b', 'e')} ${SG('f+', 'd+')} ${SG('a', 'e')}
${SG('g', 'e')} ${SG('a', 'f+')} ${SG('b', 'e')} ${SG('b', 'e')} ${SG('g', 'e')} ${SG('a', 'f+')} ${SG('f+', 'd+')} ${SG('f+', 'd+')}`;
const SU_E = 'o2 e8 e8 >e8< e8 g8 g8 a8 b8';
const SU_A = 'o2 a8 a8 >a8< a8 >c+8 c+8 d8 e8';
const SU_C = 'o2 c8 c8 >c8< c8 e8 e8 f8 g8';
const SU_D = 'o2 d8 d8 >d8< d8 f+8 f+8 g8 a8';
const SU_B = 'o1 b8 b8 >b8< b8 >d+8 d+8 e8 f+8';
const SP_TRI = `q6
${SU_E} ${SU_E} ${SU_A} ${SU_A} ${SU_E} ${SU_E} ${SU_B} ${SU_A}
${SU_C} ${SU_D} ${SU_E} ${SU_E} ${SU_C} ${SU_D} ${SU_B} ${SU_B}`;
const SURF = 'K8 T16 T16 S8 H8 K8 T16 T16 S8 H8';
const SURF_FILL = 'T16 T16 T16 T16 S16 S16 S16 S16 T16 T16 T16 T16 C4';
const SP_NOISE = `v11 ${rep(SURF, 7)} ${SURF_FILL} ${rep(SURF, 7)} ${SURF_FILL}`;

// ---------------------------------------------------------------- GAMESTONK: hyper game-menu jingle (C major, short loop)
const GS_B1 = 'o5 c16 e16 g16 >c16< g16 e16 g16 >c16< e8 g8 >c8< r8 |';
const GS_B2 = 'o5 a16 g16 e16 c16 e16 g16 a16 >c16< a8 >c8 e8< r8 |';
const GS_P1 = `@1 v10 q6
${GS_B1} ${GS_B2} o5 a16 g16 f16 a16 >c16< a16 f16 a16 >c8 d8 c8< r8 | o5 b16 a16 g16 b16 >d16< b16 g16 b16 >d8 e8 d8< r8 |
${GS_B1} ${GS_B2} o5 a16 >c16 f16 c16< a8 f8 b16 >d16 g16 d16< b8 g8 | o6 c8 <g8 e8 g8 >c8 e8 c4 |`;
const GS_P2 = `@0 v5 q6 l16
${arp(4, R_C)} ${arp(4, R_AM)} ${arp(4, R_F)} ${arp(4, R_G)}
${arp(4, R_C)} ${arp(4, R_AM)} ${arp(4, R_F, 2)} ${arp(4, R_G, 2)} ${arp(4, R_C)}`;
const GS_TRI = `q6 l8
${pump(2, 'c')} ${pump(1, 'a')} ${pump(2, 'f')} ${pump(2, 'g')}
${pump(2, 'c')} ${pump(1, 'a')} o2[f>f<]2 [g>g<]2 ${pump(2, 'c')}`;
const GS_BEAT = 'K16 H16 H16 H16 S16 H16 K16 H16 K16 H16 H16 H16 S16 H16 H16 H16';
const GS_NOISE = `v10 ${rep(GS_BEAT, 7)} S16 S16 S16 S16 S16 S16 S16 S16 C4 S16 S16 S16 S16`;

// ---------------------------------------------------------------- BOOTH: "NOW PLAYING: SIDE B" upbeat pop (F major)
const BO_P1 = `@1 v11 q7
o4 a8 a8 >c8< a8 g4 f8 g8 | o4 g8 g8 >c8< g8 e4 r4 | o4 f8 f8 a8 >d8 c4 <a8 f8 | o4 g4 f8 g8 a4 r4 |
o4 a8 a8 >c8< a8 >f4 e8 c8 | o5 d8 c8 <b-8 a8 g4 r4 | o4 a8 >c8 d8 f8 e4 d8 c8 | o5 d4 c4 <b-8 a8 g8 >c8 |
@2 o5 f4 f8 g8 f8 d8 c8 d8 | o5 e4 e8 f8 e8 c8 <b-8 >c8 | o5 e4 a4 g8 e8 c8 e8 | o5 f2 d4 r4 |
o5 f4 f8 g8 a8 f8 d8 f8 | o5 g4 g8 a8 b-8 a8 g8 e8 | o5 a4. g8 f4 c4 | o5 f2 r2 |`;
const V_F = 'o4[r8 a8 r8 >c8<]2';
const V_C = 'o4[r8 g8 r8 e8]2';
const V_DM = 'o4[r8 f8 r8 a8]2';
const V_BB = 'o4[r8 f8 r8 d8]2';
const BO_P2 = `@0 v6 q4
${V_F} ${V_C} ${V_DM} ${V_BB} ${V_F} ${V_C} ${V_DM} ${V_BB}
@1 v5 q6 l16 ${arp(4, 'dfb-f')} ${arp(4, 'egb-g')} ${arp(4, 'ceae')} ${arp(4, 'dfaf')}
${arp(4, 'dfb-f')} ${arp(4, 'egb-g')} ${arp(4, 'cfaf')} ${arp(4, 'cfaf')}`;
const PB = (oct: number, n: string): string => `o${oct}[${n}8 ${n}8 >${n}8< ${n}8]2`;
const BO_TRI = `q6
${PB(2, 'f')} ${PB(2, 'c')} ${PB(2, 'd')} ${PB(1, 'b-')} ${PB(2, 'f')} ${PB(2, 'c')} ${PB(2, 'd')} ${PB(1, 'b-')}
${PB(1, 'b-')} ${PB(2, 'c')} ${PB(1, 'a')} ${PB(2, 'd')} ${PB(1, 'b-')} ${PB(2, 'c')} ${PB(2, 'f')} ${PB(2, 'f')}`;
const POP = 'K8 O8 S8 O8 K8 K8 S8 O8';
const POP_C = 'C8 O8 S8 O8 K8 K8 S8 O8';
const BO_NOISE = `v11 ${rep(ROCK, 7)} ${ROCK_FILL} ${POP_C} ${rep(POP, 6)} ${ROCK_FILL}`;

// ---------------------------------------------------------------- tables

export const SONGS: Record<TrackId, SongDef> = {
  title: { name: 'Mall Action (Title)', bpm: 150, volume: 0.85, loop: true, channels: [`@1 v11 q7 ${TITLE_MELODY}`, TITLE_P2, TITLE_TRI, TITLE_NOISE] },
  mall: { name: 'Concourse', bpm: 66, volume: 0.38, loop: true, channels: [MALL_P1, MALL_P2, MALL_TRI, MALL_NOISE] },
  alarm: { name: 'Code Red', bpm: 168, volume: 0.85, loop: true, channels: [ALARM_P1, ALARM_P2, ALARM_TRI, ALARM_NOISE] },
  elevator: { name: 'Going Up (Muzak)', bpm: 96, volume: 0.62, loop: true, channels: [ELEV_P1, ELEV_P2, ELEV_TRI, ELEV_NOISE] },
  store_f12: { name: 'F12 Strut', bpm: 118, volume: 0.8, loop: true, channels: [F12_P1, F12_P2, F12_TRI, F12_NOISE] },
  store_radioshock: { name: 'RadioShock Bleeps', bpm: 140, volume: 0.72, loop: true, channels: [RS_P1, RS_P2, RS_TRI, RS_NOISE] },
  store_kgb: { name: 'KGB Music Box', bpm: 132, volume: 0.75, loop: true, channels: [KGB_P1, KGB_P2, KGB_TRI, KGB_NOISE] },
  store_hotspy: { name: 'Hot Spy Polka', bpm: 138, volume: 0.8, loop: true, channels: [HS_P1, HS_P2, HS_TRI, HS_NOISE] },
  store_footlock: { name: 'Foot Lock March', bpm: 120, volume: 0.8, loop: true, channels: [FL_P1, FL_P2, FL_TRI, FL_NOISE] },
  store_sambaddy: { name: 'Sam Baddy Riff', bpm: 140, volume: 0.85, loop: true, channels: [SB_P1, SB_P2, SB_TRI, SB_NOISE] },
  store_crookstone: { name: 'Crookstone Lounge', bpm: 128, volume: 0.7, loop: true, channels: [CS_P1, CS_P2, CS_TRI, CS_NOISE] },
  store_sharper: { name: 'Sharper Dreams', bpm: 76, volume: 0.66, loop: true, channels: [SH_P1, SH_P2, SH_TRI, SH_NOISE] },
  store_spenders: { name: 'Spenders Surf', bpm: 168, volume: 0.85, loop: true, channels: [SP_P1, SP_P2, SP_TRI, SP_NOISE] },
  store_gamestonk: { name: 'GameStonk Menu', bpm: 176, volume: 0.8, loop: true, channels: [GS_P1, GS_P2, GS_TRI, GS_NOISE] },
  booth: { name: 'Now Playing: Side B', bpm: 124, volume: 0.8, loop: true, channels: [BO_P1, BO_P2, BO_TRI, BO_NOISE] },
};

export const JINGLES: Record<JingleId, SongDef> = {
  levelclear: {
    name: 'Level Clear', bpm: 132, volume: 0.9, loop: false,
    channels: [
      '@1 v12 q8 o5 c12 e12 g12 >c4 <a8 b8 >c8 d8 y8 e2. r4',
      '@2 v8 q8 o4 e12 g12 >c12 e4 f8 g8 a8 b8 y8 g2. r4',
      'q8 o3 c4 c4 f4 g4 c2. r4',
      'v10 S12 S12 S12 S4 S8 S8 S8 S8 C2. r4',
    ],
  },
  gameover: {
    name: 'Game Over', bpm: 84, volume: 0.9, loop: false,
    channels: [
      '@2 v10 q8 w20 o5 e8 d8 c8 <b8 a4 g+4 y6 a2',
      '@1 v6 q8 o4 c4 <a4 f4 e4 y6 >c2',
      'q8 o2 a4 f4 d4 e4 a2',
      'v4 r1 C2',
    ],
  },
  itemget: {
    name: 'Item Get', bpm: 132, volume: 0.9, loop: false,
    channels: [
      '@1 v12 q8 o5 d16 g16 b16 >d16 c8 <a8 y6 b2',
      '@2 v8 q8 o4 b16 >d16 g16 b16 a8 f+8 y6 g2',
      'q7 o3 g4 d4 g2',
      'v9 S16 S16 S16 S16 S8 S8 C2',
    ],
  },
  flickersoft: {
    name: 'FLICKERSOFT', bpm: 160, volume: 0.9, loop: false,
    channels: [
      '@0 v11 q8 o5 [e32 >e32<]4 g+16 b16 >e16 g+16 y6 b2',
      '@1 v7 q8 o4 [b32 >b32<]4 o5 e16 g+16 b16 o6 e16 y6 d+2',
      'q8 o3 r4 e8 b8 o2 e2',
      'v5 [M32]8 r4 C2',
    ],
  },
};

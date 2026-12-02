/**
 * MALL ACTION audio: NES-style chiptune music, jingles and SFX synthesised with the Web Audio API.
 *
 * Usage (game side):
 *   const audio = new AudioEngine();
 *   on first key/pad input:  audio.unlock();
 *   every animation frame:   audio.update();
 *   audio.playMusic('mall'); audio.playSfx('shot'); audio.playJingle('levelclear');
 *   audio.setMuted(saved.soundOff); audio.setMusicDuck(paused ? 0.3 : 1); audio.setHum(ridingElevator);
 */

export type { TrackId, JingleId, SfxId } from './ids';
export { TRACK_IDS, JINGLE_IDS, SFX_IDS } from './ids';
export { AudioEngine } from './engine';
export { SONGS, JINGLES } from './songs';
export { SFX } from './sfx';

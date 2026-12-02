/** Identifiers for every piece of audio the game can request. Pure data, safe in Node. */

export type TrackId =
  | 'title' | 'mall' | 'alarm' | 'elevator'
  | 'store_f12' | 'store_radioshock' | 'store_kgb' | 'store_hotspy' | 'store_footlock'
  | 'store_sambaddy' | 'store_crookstone' | 'store_sharper' | 'store_spenders' | 'store_gamestonk'
  | 'booth';

export type JingleId = 'levelclear' | 'gameover' | 'itemget' | 'flickersoft';

export type SfxId =
  | 'shot' | 'enemyShot' | 'jump' | 'kick' | 'ding' | 'crush' | 'lampFall' | 'glass' | 'searchTick'
  | 'fanfare' | 'powerup' | 'oneup' | 'hurt' | 'death' | 'door' | 'blip' | 'whistle' | 'ping' | 'coin'
  | 'slide' | 'zip' | 'thud' | 'camera' | 'chime' | 'smoke' | 'shriek' | 'buzzer' | 'pause' | 'beep' | 'alarm' | 'trap';

export const TRACK_IDS: readonly TrackId[] = [
  'title', 'mall', 'alarm', 'elevator',
  'store_f12', 'store_radioshock', 'store_kgb', 'store_hotspy', 'store_footlock',
  'store_sambaddy', 'store_crookstone', 'store_sharper', 'store_spenders', 'store_gamestonk',
  'booth',
];

export const JINGLE_IDS: readonly JingleId[] = ['levelclear', 'gameover', 'itemget', 'flickersoft'];

export const SFX_IDS: readonly SfxId[] = [
  'shot', 'enemyShot', 'jump', 'kick', 'ding', 'crush', 'lampFall', 'glass', 'searchTick',
  'fanfare', 'powerup', 'oneup', 'hurt', 'death', 'door', 'blip', 'whistle', 'ping', 'coin',
  'slide', 'zip', 'thud', 'camera', 'chime', 'smoke', 'shriek', 'buzzer', 'pause', 'beep', 'alarm', 'trap',
];

/** One-shot things the rules want the outside world to react to. */
export type SfxName =
  | 'shot' | 'enemyShot' | 'jump' | 'ding' | 'crush' | 'lampFall' | 'glass' | 'tick'
  | 'fanfare' | 'powerup' | 'hurt' | 'death' | 'door' | 'blip' | 'whistle' | 'ping'
  | 'coins' | 'slide' | 'zip' | 'chime' | 'smoke' | 'shriek' | 'buzzer' | 'pause'
  | 'beep' | 'itemget' | 'thud' | 'flash' | 'oneup' | 'secret' | 'jingle';

export type GameEvent = { type: 'sfx'; name: SfxName } | { type: 'splashJingle' };

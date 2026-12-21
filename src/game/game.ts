import { BTN, type Pad } from '../core/input';
import { Rng } from '../core/rng';
import { COMPLETE_POSTS, HEADLINES, PA_LINES, T, LIMITS } from './copy';
import { wrapText } from './text';
import { difficulty } from './difficulty';
import { KonamiDetector } from './konami';
import type { OpenStoreId } from './layout';
import { Mall } from './mall';
import { losePowers, newPowers, tickPowers } from './powerups';
import { PA_EVERY, POINTS, START_LIVES, addScore, banner, newRun, sfx, timeBonus, type Ctx, type GameEvent, type Run } from './run';
import { Store } from './store';
import { setupStores } from './storeSetup';

export type Scene = 'title' | 'mall' | 'store' | 'clear' | 'continue' | 'gameover';
export type Overlay = 'none' | 'map' | 'pause';
export type MusicId = 'title' | 'mall' | 'alarm' | 'elevator' | 'booth' | 'clear' | 'gameover' | 'none' | OpenStoreId;
export const FADE_T = 16;
export const CLEAR_PHASES = { drive: 220, tally: 280, news: 260, post: 260 } as const;
export type ClearPhase = keyof typeof CLEAR_PHASES;
const PHASE_ORDER: readonly ClearPhase[] = ['drive', 'tally', 'news', 'post'];
export const COUNT_FROM = 9;
export const GAMEOVER = { type: 30, shutter: 170, card: 400, end: 900 } as const;

export interface Clear { phase: ClearPhase; t: number; bonus: number; seconds: number; headline: number; post: number }

/** The scene machine. Pure: feed it one pad state per frame, read its fields to draw. */
export class Game {
  readonly rng: Rng;
  readonly ctx: Ctx;
  events: GameEvent[] = [];
  scene: Scene = 'title';
  overlay: Overlay = 'none';
  mall: Mall;
  store: Store | null = null;
  clear: Clear | null = null;
  /** Frames in the current scene. */
  t = 0;
  /** 0 clear, FADE_T fully dark. */
  fade = 0;
  blackFriday = false;
  countdown = 0;
  private fadeDir: -1 | 0 | 1 = 0;
  private onDark: (() => void) | null = null;
  private konami = new KonamiDetector();
  private lastPost = -1;
  private lastHeadline = -1;

  constructor(seed: number) {
    this.rng = new Rng(seed);
    this.ctx = { rng: this.rng, run: newRun(false, 0), events: this.events };
    this.mall = new Mall(this.ctx);
    this.events.length = 0;
  }
  get run(): Run {
    return this.ctx.run;
  }
  get busy(): boolean {
    return this.fadeDir !== 0;
  }

  /** Runs one 60 Hz frame and returns what happened during it. */
  step(pad: Pad): GameEvent[] {
    this.events = [];
    this.ctx.events = this.events;
    if (this.fadeDir) {
      this.fade += this.fadeDir;
      if (this.fade >= FADE_T) {
        this.fadeDir = -1;
        const f = this.onDark;
        this.onDark = null;
        f?.();
      } else if (this.fade <= 0) this.fadeDir = 0;
      return this.events;
    }
    if (this.overlay !== 'none') {
      this.stepOverlay(pad);
      return this.events;
    }
    this.t++;
    switch (this.scene) {
      case 'title': this.stepTitle(pad); break;
      case 'mall': this.stepMall(pad); break;
      case 'store': this.stepStore(pad); break;
      case 'clear': this.stepClear(pad); break;
      case 'continue': this.stepContinue(pad); break;
      case 'gameover': this.stepGameOver(pad); break;
    }
    return this.events;
  }
  private go(scene: Scene): void {
    this.scene = scene;
    this.t = 0;
  }
  private transition(atDark: () => void): void {
    this.fadeDir = 1;
    this.onDark = atDark;
  }

  // ----------------------------------------------------------------- title
  private stepTitle(pad: Pad): void {
    if (this.konami.feed(pad.pressed)) {
      this.blackFriday = true;
      sfx(this.ctx, 'secret');
    }
    if (pad.pressed & BTN.START) {
      sfx(this.ctx, 'start');
      this.transition(() => this.newGame());
    }
  }
  newGame(): void {
    this.ctx.run = newRun(this.blackFriday, this.run.high);
    this.blackFriday = false;
    this.startLevel();
  }
  startLevel(): void {
    const { run } = this;
    run.packages = 0;
    run.levelT = 0;
    run.alarm = false;
    run.banner = null;
    run.paT = PA_EVERY;
    run.power.radar = false;
    run.stores = setupStores(this.rng, run.blackFriday);
    this.store = null;
    this.clear = null;
    this.mall = new Mall(this.ctx);
    this.go('mall');
  }

  // --------------------------------------------------------------- playing
  /** Timers that run in the mall and in stores alike. */
  private tickRun(): void {
    const { run } = this;
    tickPowers(run.power);
    if (run.shake > 0) run.shake--;
    if (run.banner && ++run.banner.t >= run.banner.dur) run.banner = null;
    const playing = this.scene === 'store' || !['zip', 'land', 'selfie'].includes(this.mall.p.mode);
    if (!playing) return;
    run.levelT++;
    if (!run.alarm && run.levelT >= difficulty(run.loop).alarmAt) {
      run.alarm = true;
      banner(this.ctx, T.alarm, 'alarm', 200);
      sfx(this.ctx, 'alarm');
    }
    if (--run.paT <= 0) {
      const i = this.rng.pickOther(PA_LINES.length, run.lastPa);
      if (run.banner) run.paT = 60;
      else {
        run.paT = PA_EVERY;
        run.lastPa = i;
        banner(this.ctx, wrapText(PA_LINES[i]!, LIMITS.paLine), 'pa', 280);
        sfx(this.ctx, 'chime');
      }
    }
  }
  private openOverlay(pad: Pad): boolean {
    if (!(pad.pressed & (BTN.START | BTN.SELECT))) return false;
    this.overlay = pad.pressed & BTN.START ? 'pause' : 'map';
    sfx(this.ctx, 'pause');
    return true;
  }
  private stepOverlay(pad: Pad): void {
    const close = this.overlay === 'pause' ? BTN.START : BTN.SELECT | BTN.START | BTN.B;
    if (!(pad.pressed & close)) return;
    this.overlay = 'none';
    sfx(this.ctx, 'pause');
  }
  private stepMall(pad: Pad): void {
    const m = this.mall;
    const arriving = m.p.mode === 'zip' || m.p.mode === 'land' || m.p.mode === 'selfie';
    if (!arriving && m.p.mode !== 'dying' && this.openOverlay(pad)) return;
    this.tickRun();
    m.step(pad);
    if (m.cleared) return this.levelClear();
    if (m.died) return this.lifeLost();
    if (m.enterStore) {
      const id = m.enterStore;
      this.transition(() => {
        m.enterStore = null;
        this.store = new Store(this.ctx, id);
        this.go('store');
      });
    }
  }
  private stepStore(pad: Pad): void {
    const s = this.store!;
    if (!s.a.dying && this.openOverlay(pad)) return;
    this.tickRun();
    s.step(pad);
    if (s.died) return this.lifeLost();
    if (s.exit) {
      sfx(this.ctx, 'door');
      this.transition(() => {
        this.store = null;
        this.mall.returnFromStore();
        this.go('mall');
      });
    }
  }
  private lifeLost(): void {
    const { run } = this;
    run.lives--;
    this.events.push({ t: 'died' });
    if (run.lives > 0) {
      losePowers(run.power);
      return this.resume();
    }
    if (run.continues > 0) {
      this.countdown = COUNT_FROM * 60 + 59;
      sfx(this.ctx, 'countdown');
      this.go('continue');
    } else this.gameOver();
  }
  private resume(): void {
    if (this.store) {
      this.store.respawn();
      this.go('store');
    } else {
      this.mall.respawn();
      this.go('mall');
    }
  }
  private stepContinue(pad: Pad): void {
    const { run } = this;
    if (pad.pressed & BTN.START) {
      run.continues--;
      run.lives = START_LIVES;
      run.power = newPowers();
      run.shake = 0;
      sfx(this.ctx, 'start');
      return this.resume();
    }
    const before = Math.floor(this.countdown / 60);
    this.countdown--;
    if (this.countdown < 0) return this.gameOver();
    if (Math.floor(this.countdown / 60) !== before) sfx(this.ctx, 'countdown');
  }
  private gameOver(): void {
    this.run.banner = null;
    this.run.shake = 0;
    sfx(this.ctx, 'chime');
    this.go('gameover');
  }
  private stepGameOver(pad: Pad): void {
    const text = T.shoppers.length + T.nowClosed.length;
    if (this.t > GAMEOVER.type && this.t < GAMEOVER.type + text * 3 && this.t % 3 === 0) sfx(this.ctx, 'blip');
    if (this.t === GAMEOVER.shutter) sfx(this.ctx, 'shutter');
    if (this.t >= GAMEOVER.end || (this.t > 40 && pad.pressed & BTN.START)) {
      if (this.t < GAMEOVER.card) this.t = GAMEOVER.card;
      else this.transition(() => {
        this.store = null;
        this.go('title');
      });
    }
  }
  private levelClear(): void {
    const { run } = this;
    const bonus = timeBonus(run.levelT);
    addScore(this.ctx, POINTS.clear);
    addScore(this.ctx, bonus);
    this.lastHeadline = this.rng.pickOther(HEADLINES.length, this.lastHeadline);
    this.lastPost = this.rng.pickOther(COMPLETE_POSTS.length, this.lastPost);
    this.clear = { phase: 'drive', t: 0, bonus, seconds: Math.floor(run.levelT / 60), headline: this.lastHeadline, post: this.lastPost };
    run.banner = null;
    this.go('clear');
  }
  private stepClear(pad: Pad): void {
    const c = this.clear!;
    c.t++;
    if (c.phase === 'post' && c.t === 1) sfx(this.ctx, 'camera');
    if (c.phase === 'tally' && [30, 60, 90].includes(c.t)) sfx(this.ctx, 'coin');
    if (c.t < CLEAR_PHASES[c.phase] && !(c.t > 10 && pad.pressed & BTN.START)) return;
    const next = PHASE_ORDER[PHASE_ORDER.indexOf(c.phase) + 1];
    if (next) {
      c.phase = next;
      c.t = 0;
      return;
    }
    this.transition(() => {
      this.run.loop++;
      this.startLevel();
    });
  }

  /** What should be playing right now. */
  get music(): MusicId {
    switch (this.scene) {
      case 'title': return 'title';
      case 'clear': return 'clear';
      case 'gameover': return 'gameover';
      case 'continue': return 'none';
      case 'store': return this.store?.inBooth ? 'booth' : ((this.store?.def.id as OpenStoreId | undefined) ?? 'none');
      case 'mall': return this.mall.riding !== 'no' ? 'elevator' : this.run.alarm ? 'alarm' : 'mall';
    }
  }
  get hum(): boolean {
    return this.scene === 'mall' && this.overlay === 'none' && this.mall.riding === 'moving';
  }
}

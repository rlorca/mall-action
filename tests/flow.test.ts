import { describe, expect, it } from 'vitest';
import { TARGET_STORES } from '../src/data/mall';
import { musicFor } from '../src/rules/music';
import { DYING_FRAMES, floorY, secs } from '../src/core/constants';
import { Sim, place, playing, carFor } from './helpers';

const allPackages = (sim: Sim): void => {
  for (const id of TARGET_STORES) sim.game.stores[id].cleared = true;
};

const die = (sim: Sim): void => {
  sim.game.mall.agent.mode = 'dying';
  sim.game.mall.agent.timer = 0;
  sim.step(DYING_FRAMES + 2);
};

describe('arrival', () => {
  it('zips down, lands, takes a selfie and hands over control', () => {
    const sim = new Sim(4).tap('start', 0);
    const modes: string[] = [];
    for (let i = 0; i < 600; i++) {
      sim.step();
      const m = sim.game.mall.agent.mode;
      if (modes[modes.length - 1] !== m) modes.push(m);
    }
    expect(modes).toEqual(['zip', 'drop', 'land', 'selfie', 'normal']);
    expect(sim.game.mall.agent.y).toBe(floorY(5));
    expect(sim.count('zip')).toBe(1);
    expect(sim.count('thud')).toBe(1);
  });

  it('any button skips the selfie', () => {
    const sim = new Sim(4).tap('start', 0);
    sim.until((g) => g.mall.agent.mode === 'selfie', [], 500);
    sim.step(12).tap('a');
    expect(sim.game.mall.agent.mode).toBe('normal');
    expect(sim.game.selfie).toBeNull();
  });
});

describe('the exit', () => {
  const atCar = () => {
    const sim = playing();
    place(sim, 0, 8);
    return sim;
  };

  it('is blocked while packages are missing', () => {
    const sim = atCar();
    sim.game.stores.radio.cleared = true;
    sim.tap('up');
    expect(sim.game.screen).toBe('play');
    expect(sim.game.banner?.lines[0]).toBe('PACKAGES LEFT: 5');
    expect(sim.count('buzzer')).toBe(1);
  });

  it('clears the level exactly once with all six', () => {
    const sim = atCar();
    allPackages(sim);
    sim.tap('up', 5).tap('down', 5).tap('up', 5);
    expect(sim.game.screen).toBe('levelclear');
    expect(sim.events.filter((e) => e.type === 'levelClear')).toHaveLength(1);
    expect(sim.game.clear!.tally.clearBonus).toBe(1000);
    expect(sim.game.player.score).toBe(1000 + sim.game.clear!.tally.timeBonus);
  });

  it('runs tally, headline and post, then a harder loop 2', () => {
    const sim = atCar();
    allPackages(sim);
    sim.tap('up');
    const phases = new Set<string>();
    sim.until((g) => {
      if (g.clear) phases.add(g.clear.phase);
      return g.screen === 'play';
    }, [], secs(25));
    expect([...phases]).toEqual(['drive', 'tally', 'paper', 'post']);
    expect(sim.game.loop).toBe(2);
    expect(Object.values(sim.game.stores).some((s) => s.cleared)).toBe(false);
    expect(sim.game.mall.agent.mode).toBe('zip');
    expect(sim.game.player.score).toBeGreaterThan(0);
  });

  it('start skips ahead one screen at a time', () => {
    const sim = atCar();
    allPackages(sim);
    sim.tap('up');
    for (const phase of ['tally', 'paper', 'post']) {
      sim.step(25).tap('start');
      expect(sim.game.clear?.phase).toBe(phase);
    }
    sim.step(25).tap('start');
    expect(sim.game.screen).toBe('play');
  });
});

describe('continues and game over', () => {
  const lastLife = () => {
    const sim = playing();
    sim.game.player.lives = 1;
    sim.game.player.score = 4200;
    sim.game.stores.radio.cleared = true;
    sim.game.loop = 2;
    sim.game.player.powers.radar = true;
    place(sim, 3, 20);
    die(sim);
    return sim;
  };

  it('counts down from 9 with a beep a second', () => {
    const sim = lastLife();
    expect(sim.game.screen).toBe('continue');
    sim.events.length = 0;
    sim.step(secs(5));
    expect(sim.count('beep')).toBeGreaterThanOrEqual(4);
    expect(sim.count('beep')).toBeLessThanOrEqual(6);
  });

  it('start gives three lives where you fell, keeping progress', () => {
    const sim = lastLife();
    sim.step(30).tap('start');
    expect(sim.game.screen).toBe('play');
    expect(sim.game.player).toMatchObject({ lives: 3, continues: 2, score: 4200 });
    expect(sim.game.stores.radio.cleared).toBe(true);
    expect(sim.game.loop).toBe(2);
    expect(sim.game.player.powers.radar).toBe(false);
    expect(sim.game.mall.agent.y).toBe(floorY(3));
    expect(sim.game.mall.agent.x).toBe(20);
  });

  it('allows three continues per game, then it is over', () => {
    const sim = lastLife();
    for (let i = 0; i < 3; i++) {
      sim.step(30).tap('start');
      sim.game.player.lives = 1;
      die(sim);
    }
    expect(sim.game.screen).toBe('gameover');
    expect(sim.game.player.continues).toBe(0);
  });

  it('ends the game when the countdown runs out, then returns to the title', () => {
    const sim = lastLife();
    sim.step(secs(10.5));
    expect(sim.game.screen).toBe('gameover');
    expect(sim.count('chime')).toBe(1);
    sim.step(secs(14));
    expect(sim.game.screen).toBe('title');
    expect(sim.game.highScore).toBe(4200);
    sim.tap('start');
    expect(sim.game.player).toMatchObject({ score: 0, lives: 3, continues: 3 });
    expect(sim.game.highScore).toBe(4200);
  });
});

describe('pause, map and music', () => {
  it('freezes the world', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.tap('start');
    expect(sim.game.overlay).toBe('pause');
    const car = carFor(sim, 'C');
    car.wait = 1;
    sim.step(100, ['right']);
    expect(sim.game.mall.agent.x).toBe(20);
    expect(car.moving).toBe(false);
    sim.tap('start');
    expect(sim.game.overlay).toBeNull();
    sim.tap('select');
    expect(sim.game.overlay).toBe('map');
    sim.tap('select');
    expect(sim.game.overlay).toBeNull();
  });

  it('picks the right music', () => {
    const sim = playing();
    expect(musicFor(sim.game)).toBe('mall');
    sim.game.alarm = true;
    expect(musicFor(sim.game)).toBe('alarm');
    sim.game.mall.agent.inCar = 'A';
    expect(musicFor(sim.game)).toBe('elevator');
    sim.game.screen = 'title';
    expect(musicFor(sim.game)).toBe('title');
  });
});

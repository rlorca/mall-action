import { describe, expect, it } from 'vitest';
import { addSpy, disarmGuards, enterStore, newGame, place, run, tap } from './helpers';
import { afterDeath, applyPower, DURATION, noPowers, tickPowers, walkSpeed } from '../src/game/powerups';

describe('power-up slots', () => {
  it('holds one weapon at a time, stacking armour, speed and radar', () => {
    const p = noPowers();
    applyPower(p, 'rapid');
    applyPower(p, 'spread');
    expect(p.weapon?.kind).toBe('spread');
    applyPower(p, 'armor');
    applyPower(p, 'sneakers');
    applyPower(p, 'radar');
    expect([p.weapon?.kind, p.armor, p.speed?.kind, p.radar]).toEqual(['spread', true, 'sneakers', true]);
    applyPower(p, 'juice');
    expect(p.speed?.kind).toBe('juice');
    expect(walkSpeed(p)).toBe(1.5);
  });

  it('lasts as long as the brief says', () => {
    expect(DURATION).toEqual({ rapid: 1200, spread: 1200, sneakers: 1200, cinnabomb: 360, juice: 720 });
    const p = noPowers();
    applyPower(p, 'cinnabomb');
    for (let i = 0; i < 359; i++) tickPowers(p);
    expect(p.star).toBe(1);
    tickPowers(p);
    expect(p.star).toBe(0);
  });

  it('gives armour for a pretzel and a life for a 1-up', () => {
    const p = noPowers();
    expect(applyPower(p, 'pretzel')).toBe(false);
    expect(p.armor).toBe(true);
    expect(applyPower(p, 'oneup')).toBe(true);
  });

  it('keeps only the radar through death', () => {
    const p = noPowers();
    applyPower(p, 'radar');
    applyPower(p, 'rapid');
    applyPower(p, 'armor');
    expect(afterDeath(p)).toEqual({ ...noPowers(), radar: true });
  });
});

describe('power-ups in play', () => {
  it('limits bullets: 2 normally, 4 with rapid fire, a 3-way spread', () => {
    const g = newGame();
    const L = g.level!;
    place(g, 100, 4);
    for (let i = 0; i < 6; i++) {
      run(g, 1, ['a']);
      run(g, 14);
      expect(L.bullets.length).toBeLessThanOrEqual(2);
    }
    g.run!.powers.weapon = { kind: 'rapid', t: 1000 };
    L.bullets = [];
    let most = 0;
    for (let i = 0; i < 40; i++) {
      run(g, 1, ['a']);
      most = Math.max(most, L.bullets.length);
    }
    expect(most).toBeGreaterThan(2);
    expect(most).toBeLessThanOrEqual(4);
    g.run!.powers.weapon = { kind: 'spread', t: 1000 };
    L.bullets = [];
    L.player.cooldown = 0;
    run(g, 1, ['a']);
    expect(L.bullets).toHaveLength(3);
    expect(new Set(L.bullets.map((b) => b.vy)).size).toBe(3);
  });

  it('absorbs one enemy bullet with the vest', () => {
    const g = newGame();
    const L = g.level!;
    place(g, 300, 1);
    g.run!.powers.armor = true;
    const bullet = () => L.bullets.push({ x: 292, y: L.player.y - 13, vx: 2, vy: 0, owner: 'spy', volley: 0 });
    bullet();
    run(g, 8);
    expect(L.player.state).toBe('ground');
    expect(g.run!.powers.armor).toBe(false);
    run(g, 60);
    bullet();
    run(g, 8);
    expect(L.player.state).toBe('dying');
  });

  it('kills spies on touch while a Cinnabomb is active', () => {
    const g = newGame();
    place(g, 300, 1);
    g.run!.powers.star = 300;
    const spy = addSpy(g, 303, 1);
    run(g, 2);
    expect(spy.state).toBe('die');
    expect(g.level!.player.state).toBe('ground');
  });

  it('dies on touching a spy without one', () => {
    const g = newGame();
    place(g, 300, 1);
    addSpy(g, 303, 1);
    run(g, 2);
    expect(g.level!.player.deathCause).toBe('touch');
  });

  it('keeps counting down inside stores but not on the map or pause screens', () => {
    const g = newGame();
    enterStore(g, 'radioshock');
    disarmGuards(g);
    g.run!.powers.weapon = { kind: 'rapid', t: 500 };
    run(g, 100);
    expect(g.run!.powers.weapon!.t).toBe(400);
    tap(g, 'select');
    expect(g.overlay).toBe('map');
    run(g, 100);
    expect(g.run!.powers.weapon!.t).toBeGreaterThanOrEqual(398);
    tap(g, 'select');
    expect(g.overlay).toBeNull();
    tap(g, 'start');
    const t = g.run!.powers.weapon!.t;
    const levelT = g.level!.t;
    run(g, 100);
    expect(g.run!.powers.weapon!.t).toBe(t);
    expect(g.level!.t).toBe(levelT);
  });
});

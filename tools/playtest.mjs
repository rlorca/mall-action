// Real-time browser playtest of the production build, served from a sub-path with the CRT effect on.
//   npm run build && npm run playtest [-- outDir]      needs Google Chrome; downloads nothing
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from 'vite';

const out = resolve(process.argv[2] ?? 'shots/playtest');
mkdirSync(out, { recursive: true });
const botDir = mkdtempSync(join(tmpdir(), 'mall-bot-'));
await build({ configFile: false, logLevel: 'error', build: { outDir: botDir, lib: { entry: resolve('tools/bot-entry.ts'), formats: ['iife'], name: 'Bot', fileName: () => 'bot.js' } } });

const BASE = '/some/sub-path/mall-action/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  try {
    if (!path.startsWith(BASE)) throw new Error('outside the sub-path');
    const file = path.slice(BASE.length) || 'index.html';
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(join('dist', file)));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = 'http://127.0.0.1:' + server.address().port + BASE;

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
const problems = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.type() + ': ' + m.text()));
page.on('pageerror', (e) => problems.push('exception: ' + e.message));
page.on('requestfailed', (r) => problems.push('request failed: ' + r.url()));
page.on('response', (r) => r.status() >= 400 && problems.push(r.status() + ' ' + r.url()));

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures++;
  console.log((ok ? 'ok    ' : 'FAIL  ') + name + (extra === '' ? '' : '  (' + extra + ')'));
};
const wait = (ms) => page.waitForTimeout(ms);
const shot = (name) => page.screenshot({ path: join(out, name + '.png') });
const tap = async (key, ms = 60) => {
  await page.keyboard.down(key);
  await wait(ms);
  await page.keyboard.up(key);
  await wait(40);
};
/** Share of lit pixels in each quarter of the canvas: finds black or half-covered screens. */
const lit = () => page.evaluate(() => {
  const c = document.querySelector('canvas');
  const t = document.createElement('canvas');
  [t.width, t.height] = [64, 60];
  const x = t.getContext('2d');
  x.drawImage(c, 0, 0, 64, 60);
  const q = [0, 0, 0, 0];
  const d = x.getImageData(0, 0, 64, 60).data;
  for (let i = 0; i < 64 * 60; i++) if (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] > 60) q[(i % 64 > 31 ? 1 : 0) + (i > 64 * 30 ? 2 : 0)] += 1 / 960;
  return q.map((v) => Math.round(v * 100) / 100);
});
const state = () => page.evaluate(() => {
  const g = window.mall.game;
  const { p } = g.mall;
  return { scene: g.scene, overlay: g.overlay, x: p.x, y: p.y, mode: p.mode, floor: g.mall.pFloor, riding: g.mall.riding, music: g.music, run: { score: g.run.score, lives: g.run.lives, packages: g.run.packages, loop: g.run.loop, continues: g.run.continues } };
});
const until = async (fn, ms, arg) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

// ---- 1. As a player sees it: splash, title, arrival.
await page.goto(url + '?seed=5');
await wait(500);
await shot('01-splash-flicker');
await wait(1300);
await shot('02-splash-solid');
await wait(2200);
await shot('03-title');
check('title is lit in every quarter', (await lit()).every((v) => v > 0.25), await lit());
await tap('c');
await shot('04-crt-off');
const off = await page.evaluate(() => localStorage.getItem('mall-action.crt'));
await tap('c');
check('C toggles and remembers the CRT', off === '0' && (await page.evaluate(() => localStorage.getItem('mall-action.crt'))) === '1');
await tap('m');
await shot('05-sound-off');
await tap('m');
await tap('Enter');
await wait(1300);
await shot('06-zipline');
await wait(1900);
await shot('07-selfie');
check('arrival is lit', (await lit()).every((v) => v > 0.2), await lit());

// ---- 2. Scenes, with real keys in real time. Debug mode only sets the stage.
await page.goto(url + '?seed=5&debug=1');
await wait(300);
const place = (x, floor) => page.evaluate(([px, f]) => {
  const m = window.mall.game.mall;
  const y = 96 + 48 * f;
  Object.assign(m.p, { x: px, y, footing: y, mode: 'play', air: false, vx: 0, vy: 0, inv: 0, safeX: px, safeFloor: f, ground: 'floor', shaft: -1 });
  m.spies = [];
  m.bullets = [];
  m.spawnT = 1e9;
  m.cop.floor = 0;
  m.cop.x = m.cop.x0 = m.cop.x1 = 740;
}, [x, floor]);
const fresh = () => page.evaluate(() => { window.mall.game.newGame(); window.mall.game.mall.p.mode = 'play'; });
await tap('Enter');
await wait(700);
await fresh();
await place(140, 0);
await page.keyboard.down('ArrowRight');
await until(() => window.mall.game.mall.p.x >= 174, 3000);
await page.keyboard.up('ArrowRight');
await page.keyboard.down('ArrowDown');
await wait(350);
await shot('08-elevator-moving');
check('riding plays the muzak', (await state()).music === 'elevator' && (await state()).riding === 'moving');
await page.keyboard.up('ArrowDown');
await wait(900);
let s = await state();
check('the car glides to 4F', s.floor === 1 && s.riding === 'stopped', JSON.stringify(s));
await shot('09-elevator-4f');
await place(232, 2);
await tap('ArrowUp');
await wait(500);
await shot('10-escalator');
await wait(1100);
s = await state();
check('the escalator reaches 4F', s.floor === 1 && s.y === 144);
await place(340, 2);
await page.evaluate(() => { const q = window.mall.game.mall.addSpy(400, 2, -1); q.state = 'walk'; q.volley = 1e9; q.cd = 1e9; window.mall.game.mall.p.face = 1; });
await tap('z');
await wait(180);
await shot('11-spy-shot');
await wait(400);
check('a spy goes down for 100', (await state()).run.score === 100, (await state()).run.score);
await place(280, 2);
await tap('z');
await wait(620);
await shot('12-lamp');
check('the lamp is gone and the floor dark', await page.evaluate(() => window.mall.game.mall.dark.length === 1));
await place(248, 1);
await page.keyboard.down('ArrowUp');
await wait(80);
await page.keyboard.up('ArrowUp');
await until(() => window.mall.game.scene === 'store' && !window.mall.game.busy, 3000);
await wait(500);
await shot('13-store');
check('the store is lit', (await lit()).slice(0, 2).every((v) => v > 0.3), await lit());
await page.evaluate(() => {
  const st = window.mall.game.store;
  st.guards = [];
  const i = st.state.contents.indexOf('package');
  const f = st.room.fixtures[i];
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!st.solidAt(f.tx + dx, f.ty + dy)) { st.a.x = (f.tx + dx) * 16 + 8; st.a.y = (f.ty + dy) * 16 + 8; break; }
  st.a.dir = 'up';
  // Leave only the package closed, so the tap below can mean nothing else.
  st.state.opened = st.state.opened.map((_, k) => k !== i);
});
await tap('x');
await wait(300);
await shot('14-searching');
await wait(700);
await shot('15-package');
check('one tap finds the package', (await state()).run.packages === 1);
await wait(1500);
await page.evaluate(() => { const st = window.mall.game.store; st.a.x = st.room.doorX; st.a.y = 140; });
await page.keyboard.down('ArrowDown');
check('walking out returns to the mall', await until(() => window.mall.game.scene === 'mall' && !window.mall.game.busy, 4000));
await page.keyboard.up('ArrowDown');
await shot('16-cleared-store');
await tap('Shift');
await wait(200);
await shot('17-map');
check('Shift opens the map', (await state()).overlay === 'map');
await tap('Shift');
await tap('Enter');
await wait(500);
await shot('18-pause');
check('Enter pauses', (await state()).overlay === 'pause');
await tap('Enter');
check('and resumes', (await state()).overlay === 'none');
await page.setViewportSize({ width: 620, height: 500 });
await wait(200);
await shot('19-small-window');
const size = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
check('resizing keeps a whole-number scale', size.join() === '54,10,512,480', size.join());
await page.setViewportSize({ width: 1100, height: 760 });
await place(120, 5);
await tap('ArrowUp');
await wait(100);
await shot('20-packages-left');
check('the wagon refuses with packages missing', (await state()).scene === 'mall');
await page.evaluate(() => { window.mall.game.run.packages = 6; });
await tap('ArrowUp');
await wait(1800);
await shot('21-level-clear');
check('level clear', (await state()).scene === 'clear');
await tap('Enter');
await wait(2600);
await shot('22-tally');
await tap('Enter');
await wait(900);
await shot('23-daily-mall');
await tap('Enter');
await wait(2200);
await shot('24-spygram');
await tap('Enter');
check('loop 2 begins', await until(() => window.mall.game.run.loop === 2 && window.mall.game.scene === 'mall', 4000));
await wait(600);
await page.evaluate(() => { window.mall.game.mall.p.mode = 'play'; });
await place(300, 2);
await page.evaluate(() => { window.mall.game.run.lives = 1; window.mall.game.mall.hurt(); });
await wait(700);
await shot('25-dying');
check('continue screen', await until(() => window.mall.game.scene === 'continue', 4000));
await wait(2500);
await shot('26-continue');
await tap('Enter');
s = await state();
check('continue gives three fresh lives in place', s.scene === 'mall' && s.run.lives === 3 && s.run.continues === 2 && Math.round(s.x) === 300, JSON.stringify(s));
await page.evaluate(() => { const g = window.mall.game; g.run.lives = 1; g.run.continues = 0; g.mall.p.inv = 0; g.mall.hurt(); });
await until(() => window.mall.game.scene === 'gameover', 4000);
await wait(2000);
await shot('27-closing');
await wait(2200);
await shot('28-shutters');
await wait(3200);
await shot('29-game-over');
await tap('Enter');
check('back to the title', await until(() => window.mall.game.scene === 'title' && !window.mall.game.busy, 9000));
for (const k of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'x', 'z']) await tap(k, 25);
await wait(200);
await shot('30-black-friday');
check('Konami code', await page.evaluate(() => window.mall.game.blackFriday));

// ---- Sound: tap the output and measure every tune.
const levels = await page.evaluate(async () => {
  const { audio } = window.mall;
  const { ctx, master } = audio;
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  master.connect(an);
  const buf = new Float32Array(2048);
  // Take over from the frame loop, which would ask for the title tune.
  const update = audio.update.bind(audio);
  audio.update = () => undefined;
  const result = { state: ctx.state, rms: {}, peak: 0 };
  for (const id of ['title', 'mall', 'alarm', 'elevator', 'forever12', 'radioshock', 'kgb', 'hotspy', 'lockpicker', 'sambaddy', 'crookstone', 'imagine', 'spenders', 'gamestonk', 'booth', 'clear']) {
    update(id, false, false);
    await new Promise((ok) => setTimeout(ok, 350));
    let sum = 0;
    let n = 0;
    for (const end = performance.now() + 1500; performance.now() < end; ) {
      an.getFloatTimeDomainData(buf);
      for (const v of buf) { sum += v * v; n++; result.peak = Math.max(result.peak, Math.abs(v)); }
      await new Promise((ok) => setTimeout(ok, 40));
    }
    result.rms[id] = Math.round(Math.sqrt(sum / n) * 1000) / 1000;
  }
  delete audio.update;
  return result;
});
console.log('      levels', JSON.stringify(levels));
check('audio runs and every tune is audible', levels.state === 'running' && Object.values(levels.rms).every((v) => v > 0.002));
check('nothing clips', levels.peak < 1, levels.peak.toFixed(2));
check('the mall is the quietest place to be', Object.entries(levels.rms).every(([k, v]) => k === 'mall' || v > levels.rms.mall * 1.3));

// ---- 3. A whole loop in real time, played by the bot through key events.
await page.goto(url + '?seed=8&debug=1');
await page.addScriptTag({ path: join(botDir, 'bot.js') });
await page.evaluate(() => { window.stopBot = window.attachBot(window.mall.game); window.t0 = performance.now(); window.frames = 0; const f = () => { window.frames++; requestAnimationFrame(f); }; f(); });
let dark = 0;
const seen = new Set();
const started = Date.now();
for (let i = 0; Date.now() - started < 6 * 60_000; i++) {
  await wait(1000);
  s = await state();
  seen.add(s.scene);
  // In a store the bottom strip is black by design; look at the top half there. A fade lasts half a second,
  // so only a screen that is still dark a second later counts.
  const gloomy = async () => ['mall', 'store'].includes((await state()).scene) && (await lit()).slice(0, (await state()).scene === 'store' ? 2 : 4).some((v) => v < 0.08);
  if (await gloomy()) {
    await wait(1000);
    if (await gloomy()) { dark++; await shot('dark-' + i); }
  }
  if (i % 25 === 10) await shot('bot-' + String(i).padStart(3, '0'));
  if (s.run.loop > 1 || (s.scene === 'title' && i > 5)) break;
}
const fps = await page.evaluate(() => Math.round((window.frames * 1000) / (performance.now() - window.t0)));
check('the bot finishes loop 1 in real time', s.run.loop === 2, JSON.stringify(s) + ' in ' + Math.round((Date.now() - started) / 1000) + ' s at ' + fps + ' fps');
check('no black or partly covered screens', dark === 0, dark);
await page.evaluate(() => window.stopBot());
await wait(200);
// Skip whatever arrival is under way, then see whether the agent stands still with no key held.
const drift = await page.evaluate(async () => {
  const m = window.mall.game.mall;
  Object.assign(m.p, { mode: 'play', x: 300, y: 192, footing: 192, air: false });
  await new Promise((ok) => setTimeout(ok, 300));
  return m.p.x - 300;
});
check('no key stays stuck', drift === 0, drift);

const bare = await browser.newPage();
await bare.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
await bare.goto(url);
check('no WebGL gives a clear message', (await bare.textContent('body')).includes('NEEDS WEBGL'));
await bare.close();
await page.goto(url + '?gallery=1');
await wait(300);
await shot('31-gallery');
check('console is clean', problems.length === 0, problems.join(' | '));
await browser.close();
server.close();
console.log(failures ? failures + ' problem(s)' : 'all good', '- screenshots in', out);
process.exit(failures ? 1 : 0);

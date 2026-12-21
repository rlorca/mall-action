# AGENTS.md

Mall Action: a pure TypeScript game simulation, an indexed-colour software renderer, and a thin browser shell.
Read this before changing anything.

## Architecture

```
src/core/      engine: rng, fixed loop, virtual pad, palette, Surface (framebuffer), sprites, fonts
src/game/      ALL the rules. No DOM, no Web Audio, no Date, no Math.random
src/art/       sprites as text and painter calls -> registry.ts (the gallery and tests read it)
src/render/    draws a Game onto a Surface; reads state, never writes it
src/audio/     songs.ts (music as data), audio.ts (synth, effects)
src/platform/  WebGL presentation and the CRT shader
src/flickersoft-splash/   reusable studio ident: no imports from the rest of the game
src/main.ts    glue: input events, loop, toasts, debug hooks
tools/         headless screenshots, autopilot, browser playtest
```

`Game.step(pad)` advances one frame and returns events. `render(surface, game, clock)` draws the current state.
Scenes: title, mall, store, clear, continue, gameover; overlays: map, pause. `Run` holds what outlives a scene;
`Mall` and `Store` hold the rest.

## Rules that must hold

- **Rules never import from render, audio, platform or art.** They report through `ctx.events` and plain state.
- **Rendering never changes the game.** A test plays two games, draws only one, and compares.
- **All game randomness goes through `ctx.rng`.** For cosmetic noise in the renderer use `hash()`.
- **Time is in frames at 60 Hz**, never in ms.
- **Sprites have at most 3 colours** plus transparent, from the 64-entry palette. Mall people 16x24, store people 16x16.
- **All copy lives in `src/game/copy.ts`**, and `test/copy.test.ts` enforces the length limits and font coverage.
- Asset URLs stay relative (`base: './'`): the build is served from a sub-path.

## Conventions

- Positions: `x` is the centre of a body; in the mall `y` is the feet, in stores the centre. `floorY(i)`: 0 = R ... 5 = P.
- Prefer a new field on an existing state object to a new class. Keep constants next to the code that uses them, exported for tests.
- A new store needs: `layout.ts`, a room in `rooms.ts`, a look and windows in `storefronts.ts`, a song, and maybe lines in `copy.ts`.

## Verifying a change

1. `npm test`: rules, copy, sprites, songs, and a bot that must finish loop 1 on 30 seeds.
2. `npm run build`: type-checks everything, tests included.
3. `npm run shots`: PNG sheets of every scene in `shots/`, no browser. **Look at them.**
4. `npm run playtest` after a build: real-time Chrome run with the CRT on, real key events, screenshots, sound levels, console check.

In the browser, `?debug=1&seed=5` exposes `mall`: `mall.step(60, ['RIGHT'])` freezes real time and steps, `mall.resume()` hands it
back, `mall.game` is the live state.

## Decisions worth knowing

- **Shaft C** is timer-driven, yet the brief also says it never leaves with someone inside. So with the player aboard the timer
  waits and Up/Down drives it like any other car.
- **The running jump** moves at 1.5 px per frame, so it clears an open shaft. Walking is 1.
- **Escalators** only answer to the player. Spies change floors by elevator.
- **Up** opens doors, kiosks, the booth and the wagon. Down is ducking, riding down, or calling a car.

## Gotchas

- `groundBelow()` treats a car's roof one floor down as nearly level (4 px lower). `STEP_UP` lets people walk off it. If you change
  `CEIL` or the slab height, re-check `SAFE_DROP`: a roof two floors down is 52 px below and must kill.
- A called car passes *through* the player waiting for it: see `awaiting()`. Without it, being picked up means being crushed.
- Fixtures count as touched up to `REACH` = 6 px. At 4 px the bot got stuck next to fixtures it appeared to touch.
- `VirtualPad` hands out at most one edge per button per step. That is what keeps fast taps; do not read raw key state.
- macOS swallows keyups while Cmd is held, so any modifier releases every key.
- The overlay freezes `game.t`; anything that must keep blinking there uses the `clock` passed to `render()`.
- The room's fixture index is its order in the template. Contents, opened flags and radar all rely on it.
- The CRT warp must leave the middle of each edge in place, otherwise it crops the picture.

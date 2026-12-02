# AGENTS.md — MALL ACTION (isometric, three.js)

Guide for coding agents working on this implementation. (The repo-level protocol for the benchmark lives in
`AGENTS.md` on `main`; this file replaces it on this branch.)

## Architecture

```
input (keyboard/gamepad) -> VirtualPad.step() -> stepGame(state, pad)   [60 Hz fixed step, pure]
                                                     |  state + events
                       audio <- events / musicFor(state) / humOn(state)
                       renderer.render(state)  [every animation frame, reads state only]
```

- `src/game/` holds **all rules** and is pure TypeScript: no DOM, no three.js, no `Math.random`, no clocks.
  - `layout.ts` mall geometry (floors, shafts, escalators, stores, props); `rooms.ts` store templates.
  - `mall.ts` mall rules (bodies & surfaces, elevators, crushing, spies, NPCs, lamps, coins, exit, arrival).
  - `room.ts` store rules (movement + corner assist, searching, guards, fitting room, toys, booth, cave).
  - `rules.ts` difficulty, scoring, power-ups, fx helpers; `setup.ts` new game/level & store contents.
  - `game.ts` the state machine (splash, title, play, map/pause, fades, level clear, continue, game over),
    plus `musicFor`/`humOn`.
  - `copy.ts` every line of text.
- `src/render/` draws the state with three.js: a 256x240 render target, an orthographic 2:1 isometric
  camera (`iso.ts`), the mall diorama (`mallView.ts`), store rooms (`roomView.ts`), a 2D canvas overlay for
  HUD/text (`overlay.ts`) and a final composite + CRT shader (`renderer.ts`).
- `src/art/` pixel art as data: `required.ts` is the sprite contract (name/size/frames), `chars.ts`,
  `props.ts`, `tiles.ts`, `font.ts`. `pixel.ts` is the indexed-bitmap pipeline.
- `src/audio/` NES-like synth (MML song data in `songs.ts`, SFX data in `sfx.ts`, Web Audio in `engine.ts`).
- `src/splash/` the self-contained FLICKERSOFT splash (keep it free of game imports).

## Rules that must hold

1. **Rules separate from rendering.** Nothing in `src/game`, `src/core`, `src/art`, `src/splash/flickersoft.ts`
   timing or audio data may import three.js or touch the DOM. Renderers only read state; sound only comes from
   `state.events` and `musicFor`.
2. **Seeded randomness.** All randomness goes through `state.rng` (`core/rng.ts`). Same seed + same input = same game.
3. **Frame units.** All durations/speeds are in 60 Hz frames and game pixels. Never use wall-clock time in rules.
4. **Coordinates.** Mall: `x` along the corridor (0..768), `y` grows downward, an actor's `y` is its feet;
   floor `i` is at `floorY(i)`. Stores: pixel coordinates inside the tile grid (16 px tiles).
   The isometric depth and the 1.25x vertical render scale exist only in `render/`.
5. **Palette.** Every colour comes from `core/palette.ts`. Sprites use <= 3 colours + transparent; 3D faces are
   "shaded" by stepping palette entries one NES row darker (`gfx.darker`), never by blending.
6. **Copy fits.** Add text only in `copy.ts`; keep `tests/copy.test.ts` passing.
7. **Sprite contract.** New sprites must be added to `art/required.ts`; `tests/art.test.ts` checks them.

## Conventions

- TypeScript strict, ES modules, no runtime dependencies besides three.js.
- Keep functions in `src/game` deterministic and side-effect free except for mutating the passed state.
- Tests in `tests/*.test.ts` (Vitest, node environment). `tests/helpers.ts` has `playing(seed)`,
  `placePlayer`, `run`, `press`, `hold`, `eventsOf`.

## How to verify a change

```bash
npm test                 # all rule/art/copy/audio tests
npm run build            # tsc --noEmit + vite build
npx tsx scripts/contact-sheet.ts /tmp/sheet.png [filter] [scale]   # look at sprites/tiles
npm run dev              # then open /?debug=1&seed=1 and drive it with mallDebug.step(n, ['Right'])
```

Always look at the game in a real browser with the CRT on after visual changes (`?gallery=1` for sprites).

## Gotchas we hit

- **The balcony above hides storefronts.** In 2:1 isometry a walkway of depth D hides D px (not D/2) of the
  wall behind it, because the occluding edge sits D units further along x. That is why floors are drawn 60 px
  apart (`K = 1.25` in `mallView.ts`) with a 22-unit walkway, and why store signs are painted into the facade.
- **Window displays** are billboards *behind* a facade with transparent window holes, so the upright sprite
  is clipped by the slanted window frame instead of overflowing it.
- **Billboards** are snapped to whole screen pixels (`SpritePool.draw`) and pushed toward the camera along
  the view direction for depth bias; with an orthographic camera that changes depth but not screen position.
- Colour management is disabled (`THREE.ColorManagement.enabled = false`, linear output) so palette colours
  reach the screen unchanged.
- An elevator released (or abandoned) between floors must glide to the next floor, or it strands the player.
- Spies must not step onto a car that is passing through a floor, or they ride off into the sky.
- A descending car must crush on any head overlap, before the contact check runs, or the rider dies instead.
- Store guards' grace period starts only after the first-visit dialogue / cave scene, and they don't kill on
  contact during it.
- Skipping the selfie with X does not jump (the press is consumed by the arrival), but an X press after it
  ends does — keep that in mind in scripted playtests.

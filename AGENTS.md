# AGENTS.md - working on MALL ACTION

Branch `sonnet-5-6` of `mall-action`. The brief is `one-shot-prompt.md` on
`main` (read-only). Pushing this branch tests, builds and publishes to
`gh-pages/sonnet-5.6/`.

## Architecture

```
keyboard/gamepad -> InputState -> Pad per step
                                     |
                             stepGame(game, pad)  -> GameEvent[] (sounds)
                                     |                    |
                          render(gfx, game)          AudioEngine
                                     |
                      256x240 canvas -> WebGL presenter (scale + CRT)
```

- `src/game/game.ts` is the scene machine (splash, title, mall, store, clear,
  continue, gameover, plus map/pause overlays and fades).
- `src/game/mall/mall.ts` and `src/game/store/store.ts` are one frame of each view.
- `src/game/mall/layout.ts` is the floor plan. `src/game/store/rooms.ts` holds the
  room layouts and `validateRoom`.
- `src/game/music.ts` decides which tune should play from state alone.
- `src/render/` only reads state. Screen feedback with timers (banners, bubbles,
  popups, shake) is owned by the rules in `src/game/fx.ts`.

## Rules that must hold

1. **Rules are separate from rendering.** Nothing in `src/game`, `src/core` or
   `src/art` may touch the DOM, audio, storage or the clock, or import from
   `src/render` or `src/audio`.
2. **Seeded randomness only.** Use `game.rng` with `src/core/rng.ts`. Never
   `Math.random` or `Date` in the rules.
3. **All timings are frames at 60 Hz.** (Music uses seconds, in the audio layer.)
4. **Palette only.** Colours are indices into `src/art/palette.ts`. Sprites use at
   most three plus transparent. No alpha: dim with `Gfx.dither`.
5. **All text lives in `src/game/copy.ts`** and must fit; tests enforce limits and
   that every character has a glyph.
6. **No asset files.** (`docs/screenshots` is documentation only.)

## Conventions

- TypeScript strict, ES modules, no runtime dependencies.
- World coordinates: y grows downward; an agent's `y` is the feet. Floors are
  indexed from the roof: 0=R, 1=4F, 2=3F, 3=2F, 4=1F, 5=P.
- In stores, positions are the centre of a 12x12 footprint.
- Sprites are ASCII rows or painted with `Bitmap`; row widths are checked at
  import, so a typo throws on load.
- Comments explain why, not what.

## Verifying a change

1. `npm test` - includes an autopilot that completes a whole loop using only
   button presses, a first-life fairness check and a random-input soak test.
2. `npm run build` (type-checks first).
3. `npm run build && npm run playtest` - real Chrome, served from a sub-path,
   fails on console errors.
4. **Look at the screenshots** in `playtest-output/`. Readability problems
   (black on black, text over signs, CRT moire) do not fail any test.
5. `?gallery=1` for art; `?debug=1` and `__mall.step` for precise repros.

## Gotchas already hit

- A rider's car reaches a spy's head a few frames before it crushes the spy:
  contacts must be ignored while the car is moving, or driving down kills you.
- `stop()` clears `car.calledTo` before the crush check runs, so the check takes
  the value captured at the start of the step.
- Standing still auto-calls a lift. A crush test must start the car one floor up.
- The camera updates at the end of a step and bullets outside it are culled.
  Tests that teleport the player must move the camera too (`place()` does).
- Spies duck 10% of straight shots. Tests that must hit should shoot low.
- The mall cop patrols a random beat and soaks up test bullets; `calm()` parks him.
- A death respawns after 90 frames and clears `deathCause`: assert before that.
- Guards hold still during first-visit lines (`store.intro`), including a
  fitting-room spy.
- Black suits vanish on black floors and black roofs. Keep floors mid-toned.
- A 50% black dither reads as static through the CRT; use 75% for darkness.
- Keys are tracked by `event.code` so release matches press. macOS drops `keyup`
  while Command is held, hence the release-all on Meta.

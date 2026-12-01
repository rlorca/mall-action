# AGENTS.md - MALL ACTION (Three.js)

Guidance for coding agents working on this branch. The brief it was built from is `one_shot_prompt_3d.md`: treat it as
read-only.

## Architecture

```
keyboard/gamepad -> InputQueue -> Pad -+
                                       v
                       rules: stepGame(game, pad)   (60 Hz, pure, seeded)
                                       |  state + game.events
            +--------------------------+---------------------------+
            v                          v                           v
   render/ (Three.js views)   ui/ (2D canvas layer)   audio/ (musicFor + events)
            +-------------> render/screen.ts: composite + CRT <----+
```

| Folder | Role | May import |
|---|---|---|
| `core/`, `data/` | constants, RNG, loop, input, layouts, copy | each other |
| `rules/` | the game: mall, stores, flow, scoring | `core`, `data` |
| `render/` | models and views; reads state, never writes it | `core`, `data`, `rules`, `ui/font` |
| `ui/` | HUD and screens in logical 480x360 pixels | all of the above |
| `audio/` | synth, songs, effects | `rules` (types, `music.ts`) |
| `app/` | browser shell | everything |
| `splash/` | reusable studio splash | **nothing outside its folder** |

Key files: `rules/game.ts` (state machine), `rules/mall/mall.ts` (order of one mall frame), `rules/mall/elevators.ts`,
`rules/mall/world.ts` (`openingState`: what a shaft opening is right now), `rules/store/store.ts`, `rules/level.ts`
(exit, clear, continue, game over), `data/mall.ts` (the whole layout), `data/stores.ts` (rooms as ASCII).

## Rules that must hold

1. **Rules stay pure.** Nothing in `core/`, `data/` or `rules/` touches the DOM, Three.js, wall-clock time or
   `Math.random` (`tests/view.test.ts` enforces it). The renderer reads state and reacts to `game.events`.
2. **Seeded randomness.** All game randomness comes from `game.rng`. Cosmetic randomness (particles) uses its own.
3. **Frame units.** Time is counted in 60 Hz frames, distance in world units. Put tuning values in
   `core/constants.ts` (use `secs()`).
4. **The camera never decides anything.** Hits, searches and AI use world coordinates only.
5. **What you see is what blocks you.** Store collision and the 3D room come from the same template; every fixture model
   stays inside its one-unit cell (`tests/models.test.ts`).
6. **All copy lives in `data/copy.ts`** and must pass `tests/copy.test.ts`.
7. **No external assets.** Models, textures, glyphs, music and effects are all code.
8. **Exactly one ding per stop**, and Level Clear fires exactly once.

## Conventions

- Strict TypeScript; `npm run build` type-checks first.
- World axes: Y up, X along the mall, Z towards the camera. Floors are 3 apart: P=0 ... R=5.
- Mall actors share the lane at z=0; scenery sits behind it. Store logic uses (x, z) with the door on the near wall.
- Models face +Z with their feet at the origin. Poses are set from scratch each frame by `applyPose`.
- Static scenery is merged with `bake()`; anything that changes must be added outside the baked group.
- A new store: add it to `STOREFRONTS`, a layout to `STORE_ROOMS`, two window displays, a song, a map short name.

## How to verify a change

```bash
npm test                      # includes an automated player that clears whole levels
npm run build
npm run playtest              # real-time Chromium run at two window sizes; must end with all checks passed
node tools/shots.mjs out      # screenshots of many states; add names to limit, e.g. 'store-*' kiosk
node tools/soak.mjs 30        # rendered random play: no errors, geometry/texture counts must level off
```

Look at the screenshots: tests cannot see a hidden agent or a clipped sign. `?gallery=1` shows every model.
Test helpers are in `tests/helpers.ts` (`playing()`, `place()`, `setCar()`, `inStore()`) and `tests/bot.ts`.

## Decisions where the brief left room

- **Automatic lift.** "Never leaves while anyone is inside" is taken literally: it will not set off on its timer or
  a summons. So that it is still usable, a rider sends it one floor per tap of Up/Down. Spies inside hold it too.
- **Spy aim range** is 7 units (sight is 10), so a spy telegraphing a shot is always in frame.
- **Summoned cars** collect the agent wherever they meet them, because only the agent can summon.
- **Shot heights** are 1.1 (standing) and 0.45 (ducking) units. A duck is 0.9 tall, so high shots pass over.
- **Death in a store** restarts at its door: spy guards and bullets are cleared, security bots return to their posts.
- **Armour** stops bullets, contact and bots, not crushing, lamps or falls. **Cinnabomb** protects against everything,
  including being crushed (the car picks you up) and long falls.
- **Roof riders** can step up to the next floor from a parked car, so falling onto a roof is never a trap.
- A closed or already-cleared door shows a message and does nothing.

## Gotchas we hit

- Crossing detection with `Math.ceil` yields `-0` at the parking floor; normalise it.
- Walking into a pit with full momentum carried the agent sideways into the floor below. Horizontal speed is damped on
  stepping off, and a falling body may only leave a shaft where it fits the corridor.
- A summoned car clears its call on the frame it arrives; the crush check must also look at `CarStop.answered`.
- The jump-kick flag must survive until the wet-floor check on the landing frame.
- Guards stand on tile centres but the agent does not: they lean up to 0.45 units to line up a shot.
- The pitched camera makes a floor slab hide things behind the lane. Escalator riders are drawn forward (and lifted to
  match), and signs must sit below the slab's front edge (`tests/view.test.ts`).
- Dim overlays go behind doors and signs (z -1.145) so role colours survive.
- Rummaged-fixture litter overflowed cells; `tuck()` nudges pieces back.
- `THREE.ColorManagement` is off and output is linear, so palette colours appear as authored; light intensities are
  correspondingly high.
- `DataTexture` row 0 is the bottom of the image.
- The input queue releases one new press per step, in order: fast automation (and the Konami code) depends on it.
- Playwright's bundled browser must match the package version (`npx playwright install chromium`).
- Debug `teleport` clears invulnerability, otherwise the agent may be mid-blink in a screenshot.

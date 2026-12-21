# MALL ACTION

**A shopping mall espionage.** Spies have hidden six packages in the biggest mall of 198X. Zip-line onto the roof, ride the
elevators, rummage through the stores, shoot a few lamps, and get to the wood-panelled station wagon on P.

An original 8-bit homage to *Elevator Action* by the fictional studio FLICKERSOFT. Every sprite, letter, song and sound is
generated from the source code.

### [Play in your browser](https://rlorca.github.io/mall-action/opus-5.6/)

| | |
|---|---|
| ![Title screen](docs/title.png) | ![The mall](docs/mall.png) |
| ![Inside a store](docs/store.png) | ![Level clear](docs/clear.png) |

## Features

- A three-screen, six-floor mall with three elevator shafts, escalators, and 13 storefronts whose windows tell you what they sell.
- Ten stores to search, each a top-down room with its own layout, theme and song.
- Spies who duck, ambush, ride elevators and make small talk. Lamps and disco balls to drop on them.
- A janitor, two power-walkers, a mall cop on a Segway, a photo booth, and a PA system with opinions.
- Nine power-ups, three of them edible. Endless loops, each a little harder.
- An arcade-monitor effect you can switch off, and a secret for those who remember their codes.

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | Arrows, WASD | D-pad, left stick |
| A: shoot | Z, J | A |
| B: jump (mall), search (store) | X, K, Space | B |
| Select: map | Shift, Tab | Select |
| Start: pause, confirm | Enter | Start |
| CRT on/off | C | |
| Mute | M | |

**Up** enters stores and uses kiosks, the photo booth and the car. **Up / Down** drive elevators and board escalators.

## Tips

- Blinking red doors hide packages. Blue doors have power-ups.
- No elevator? Stand at the shaft for half a second, or press Up. A car you called will not crush you. Others will.
- Duck under high shots, jump over low ones. Spies show which is coming.
- Only shaft B goes down to P.
- One tap of the search button is enough. Moving another way cancels it.
- Do not shoot in front of the mall cop.

## Run, test, build

Needs Node 22 or later.

```sh
npm install
npm run dev        # dev server
npm test           # the whole suite
npm run build      # static files in dist/, ready for any sub-path
npm run preview    # serve the build
npm run shots      # render every scene to PNG, no browser needed
npm run playtest   # after a build: real-time run in your installed Chrome
```

A push to the deploy branch runs the tests and the build, then publishes to GitHub Pages. A failing test blocks the deploy.

### URL options

| Option | Effect |
|---|---|
| `?seed=N` | Fixes the random seed |
| `?debug=1` | Skips the splash and exposes `mall` in the console, e.g. `mall.step(60, ['RIGHT'])` and `mall.resume()` |
| `?gallery=1` | Every sprite, animated. Left and Right turn pages |

## Project layout

| Path | Contents |
|---|---|
| `src/game/` | The rules: pure, seeded, testable without a browser |
| `src/render/`, `src/art/` | Drawing and pixel art |
| `src/audio/` | Songs as data, and the synthesiser |
| `src/core/`, `src/platform/` | Engine parts, WebGL and the CRT effect |
| `src/flickersoft-splash/` | The studio ident, reusable on its own |
| `test/`, `tools/` | Tests, autopilot, screenshots, browser playtest |

**Adding jokes:** every line in the game is in [`src/game/copy.ts`](src/game/copy.ts). Add yours to a list and run `npm test`, which
checks that it fits. More for contributors in [AGENTS.md](AGENTS.md).

## Benchmark notes

| | |
|---|---|
| Model | Claude Opus 5.6 (`claude-opus-5-6`) |
| Date | 2026-12-21 |
| Harness | Claude Code, auto mode |
| Effort setting | high |
| Time | about 45 minutes, including three full real-time playtests |
| Interventions | none on the design; the prompt asked not to read other files or branches |

## Disclaimer

A FLICKERSOFT fan homage and parody. Not affiliated with, endorsed by or connected to Taito or any of the brands it pokes fun at.
All names are puns, and all art and music are original.

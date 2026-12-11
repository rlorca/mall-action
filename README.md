# MALL ACTION

[Play in your browser](https://rlorca.github.io/mall-action/gpt-6.3-astra-medium/) · [Try seed 818](https://rlorca.github.io/mall-action/gpt-6.3-astra-medium/?seed=818)

Six missing packages. Four shopping floors. One wood-panelled getaway wagon. Ride the lifts, dodge double agents and search the shops before security gets suspicious. Each successful escape starts a faster loop.

![Mall Action title screen](title.png)

| Rooftop arrival | Inside the mall |
| --- | --- |
| ![Zip line](arrival.png) | ![Elevator A](mall.png) |
| ![Forever 12](store.png) | ![Mall directory](map.png) |

## Play

| Action | Keyboard | Gamepad |
| --- | --- | --- |
| Walk, duck, use a door or drive a lift | Arrows or WASD | D-pad or left stick |
| Fire | Z or J | A |
| Jump, kick while moving, search in a shop | X, K or Space | B |
| Directory | Tab or Shift | Select |
| Start, pause or confirm | Enter | Start |
| CRT, mute | C, M | |

Approach the first lift on the right. Hold Down until it moves, release, then walk left at 4F. Stand at Forever 12's red door and press Up. Inside, touch a display and tap X once. On seed 818 the first package is in the display just above the entrance. Walk down through the striped gap to leave.

* Red doors hold packages. Blue doors offer supplies. Try the photo booth on 3F and the listening station at Sam Baddy.
* Stop next to an empty shaft to call a lift. Lift B in the middle is the only route to parking. The car is to its right.
* Jump while running to kick. A standing shot can drop a light on a spy. Beware of the disco balls.
* For Black Friday, enter Up Up Down Down Left Right Left Right B A on the title screen. On the keyboard the final two keys are X Z.

## Run and verify

Open `index.html` directly, or use Node 22+ and Python 3 for local development.

```sh
npm ci
npm test
npm run build
npm run dev
```

Visit [the local build](http://127.0.0.1:8076/dist/) or [the source](http://127.0.0.1:8076/). All shipped paths are relative. The game has no runtime dependencies, downloaded artwork, fonts or samples. The first input unlocks audio.

* `?seed=818` fixes the simulation seed.
* `?gallery=1` displays the sprite atlas.
* `?debug=1&seed=818` skips the splash. In the console set `gameContext.stop = true` to suspend live updates. Call `step(1, "T")` to start and `step(270)` to finish arrival. Buttons are U D L R A B S T. Pass an empty frame between separate taps.
* With Playwright and Chromium available, run `node play.cjs` against the dev server. Optional PLAYWRIGHT and CHROME environment variables select the module and executable. This refreshes the screenshots. The browser test uses real keys and selected debug placements. The Node suite also completes a full loop using only button input.

## Source

The 60 Hz rules live in `engine.js`, `mall.js` and `room.js`. Add jokes in `copy.js`. Indexed sprites and bitmap glyphs live in `art.js`, scenes in `draw.js`, original synth patterns in `audio.js` and platform handling in `main.js`. See [the reusable splash](splash/README.md) and [contributor notes](AGENTS.md).

## Benchmark notes

* Run label supplied by the user — GPT-6.3-Astra medium. Branch ID `gpt-6-3-astra-medium`. The harness identifies the model family as GPT-6 and did not independently expose a more specific model ID or effort setting.
* 11 December 2026, Codex environment with codex-cli 0.177.1 installed. Roughly 15 minutes through local verification.
* Started in an empty orphan worktree using the shared brief. The user specified the run name during development. No design direction or gameplay assistance. Used the repository's branch-specific CI template and local browser tooling.
* CI tests and builds pushes to this implementation branch and publishes only its folder plus an initial unscored landing link. The benchmark keeps game code and workflows off main.

A FLICKERSOFT fan homage. Not affiliated with Taito or any parodied brand.

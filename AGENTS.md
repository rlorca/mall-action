# Working on Mall Action

This branch is independent. Keep the benchmark commit intact and make follow-up changes in new commits. Never merge another implementation. The shared prompt lives on main.

* Classic scripts load in index.html order to support file URLs. The Node test harness evaluates that same list in a fresh VM. Keep DOM and audio startup in main.js.
* tick(state, held, pressed) advances one 60 Hz frame. All rule state belongs to the supplied game. Only rand(state) and pick(state, choices) may advance the seed. Emit effects through events. Drawing must never advance simulation state.
* Mall coordinates use feet, roof y=0, increasing by 48 per floor. Room coordinates use actor centres. Store tiles are 16 px. Layout strings use a hexadecimal column followed by a decimal row. Keep room fixtures alive across visits. Transition swaps scenes at the fade midpoint.
* A car's destination persists after releasing the button. Emit one ding when it arrives. Called cars pick up waiting players. Keep the fall origin fixed until a landing and allow door interaction while sliding. Both cases caused bugs in early playtests.
* A held control and a queued tap are different. Keep keyup tied to the physical code captured at keydown. Pause and map must bypass timers.
* Art uses indexed transparent pixels plus three inks. Check the 256 by 240 buffer at integer scale with CRT active. Edit content in copy.js and check the font and line limits.
* Run npm ci, npm test, npm run build. Run npm run dev plus node play.cjs with Playwright available. Inspect screenshots and console output. The seed 818 route exercises both mall and room navigation. If changing random consumption, deliberately verify its package locations.
* GitHub Pages uses the shared pages-publish group. Keep paths relative, and leave other build directories and existing scores alone.

// Register an unscored run once. Leave subsequent leaderboard reviews untouched.
const fs = require("node:fs");
const file = "site/index.html";
const html = fs.readFileSync(file, "utf8");
if (
  !html.includes('href="gpt-6.3-astra-medium/"') &&
  html.includes("<footer>")
) {
  const card = `<section class="card" data-implementation="gpt-6-3-astra-medium" aria-labelledby="gpt-6-3-astra-medium-title">
    <h2 id="gpt-6-3-astra-medium-title">GPT-6.3-Astra medium (not yet assessed)</h2>
    <p class="technology">JavaScript, Canvas 2D and Web Audio. Branch <code>gpt-6-3-astra-medium</code>.</p>
    <p class="written">Written <time datetime="2026-12-11">11 Dec 2026</time></p>
    <div class="actions">
      <a class="btn play" href="gpt-6.3-astra-medium/">Play</a>
      <a class="btn" href="https://github.com/rlorca/mall-action/tree/gpt-6-3-astra-medium">Source code</a>
    </div>
  </section>
  `;
  fs.writeFileSync(file, html.replace("<footer>", card + "<footer>"));
}

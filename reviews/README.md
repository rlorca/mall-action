# Landing-page assessments

`scores.json` is the review source. It records the date each implementation was written (`written`,
from the branch README benchmark notes or else its first commit), five category scores, a note of
at most 140 Unicode characters, rationale, verification, and exact source commits.
Overall is calculated rather than entered separately.

Set `variant: true` for a separate brief. These entries receive all five scores
and appear after the ranking in data order. An optional `brief` object with
`path` and `label` links the card to the instructions at the assessed commit.

An entry may set `playable: false` when no deployed build is available. Its card
then shows "Build unavailable" in place of a broken Play link; the assessment
records the reason. Remove that flag after a working build is published.

Generate the landing page and assessment page from this directory's data:

```sh
node reviews/build.mjs
```

Run this from the publishing branch/worktree. The generator validates the data,
calculates the equally weighted mean, and sorts by overall, completeness, then
game design. Do not hand-edit either generated HTML file.

`enhance.mjs` restores review metadata and ordering when implementation CI replaces
its own landing card. Static HTML already includes all scores, so the page also
works without JavaScript. New implementations need a data entry and regeneration
to receive an assessment; unreviewed cards added by CI stay after reviewed cards.

These ratings cover the recorded current branch snapshots, including later
fixes. They do not rate the original one-shot commits or model capability.

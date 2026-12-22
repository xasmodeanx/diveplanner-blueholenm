# Blue Hole · Browser checks

Start with the [local replay](blue-hole/QA_PLAN.md#stage-and-run) for Adventure, Explore, Plan, the focused map and the portable file. Use [synthetic planner regressions](blue-hole/QA_PLAN.md#planner-regressions) for changed invitations, comparison and briefing. The [hosted checks](blue-hole/QA_PLAN.md#publication) have a narrower scope. Keep [visitor observations](../../docs/engineering/VERIFICATION.md#validation-cases) separate from scripted results.

## Shared code

Changes to shared scripts can affect the older entry point in the same checkout. Exercise both sites separately. The following sequence checks shared behavior, comparison output and the [two-page print fixture](explore/shore.html). It stages the **comparison site**. Use [the Blue Hole recipe](../../README.md#run-blue-hole-locally) for the spring.

Run from the repository root with Node.js 24, Python 3, Playwright for Node and Chromium. Set `CHROME_PATH` for an installed browser. Keep fixtures, captures and temporary profiles outside the checkout. The [original selection](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/3615369c693ff86e1e0f6f9c809baed99450e48e/docs/engineering/VERIFICATION.md#browser-replay) excludes retired flows that use obsolete controls. The additional print case checks the relocated fixture.

```sh
set -eu
out=$(mktemp -d)
node --test tests/*.test.cjs
node --test tests/qa-browser/critical.cjs
node tools/compare.cjs > "$out/compare.html"
cmp "$out/compare.html" compare.html
python3 tools/stage.py "$out/build"
python3 tools/stage.py "$out/build" --check
export STAGE="$out/build/site"
mkdir "$out/outing"
CAPTURES="$out/outing" node --test --test-name-pattern='^Plan 4 |^JB-060 |^V17 interrupted core|^V17 V20 scripts off|^V51 guest and facilitator print' tests/qa-browser/outing.cjs
for suite in delivery workshop compare research
do
  mkdir "$out/$suite"
  CAPTURES="$out/$suite" node "tests/qa-browser/$suite.cjs"
done
```

If a comparison change is intentional, edit [the source template](../../tools/compare.html). Generate a fresh file and check the command succeeded before replacing the tracked copy.

```sh
set -eu
out=$(mktemp -d)
node tools/compare.cjs > "$out/compare.html"
test -s "$out/compare.html"
cp "$out/compare.html" compare.html
git diff -- compare.html
```

Review the diff and repeat the checks above. Never include personal traces or a private plan in either build.

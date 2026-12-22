# Working on Blue Hole

The [Blue Hole planner](blue-hole.html) and [focused viewer](explore.html) share one 3D spring in Santa Rosa, New Mexico. Use the [Blue Hole build](README.md#run-blue-hole-locally). The checkout’s root `index.html` belongs to an inherited comparison site.

## Engineering workflow

On every project turn, start with `docs/engineering/index.md`. Follow the links for this task to the governing decisions, checks and open findings. Before replying, compare the result with the request and check whether the affected records still agree. Update them within your authority. If the index is missing, use the README and existing project guidance. Flag gaps that affect the task and continue independent work.

Read the [user journeys](docs/engineering/CONOPS.md), [operating constraints](docs/engineering/CONSTRAINTS.md), [requirements](docs/engineering/REQUIREMENTS.md) and [architecture](docs/engineering/ARCHITECTURE.md) first. For experience changes trace [who encounters the result](docs/engineering/AUDIENCE.md) and [how to present it](docs/engineering/VOICE.md) through the same scenarios. Pair each requirement with its individual [check and result](docs/engineering/VERIFICATION.md). Keep superseded decisions historical.

- Work on a branch and review the PR against `main`. [Pages](docs/RELEASE.md#blue-hole-review) serves the reviewed build from `gh-pages`. Keep production promotion separate.
- Preserve one metric model across all views. Keep recorded surfaces distinct from estimates. Inspect both sides of a change with the cut and estimates on and off. Check the [terrain exchange](docs/BLUE-HOLE-TERRAIN.md#pending-underwater-work) first.
- Use disposable output directories, isolated profiles and synthetic invitations. Keep personal data, footage, logs, profiles and captures out of Git and both public builds.
- Support invitations from the current writer. A guest must never inherit another visitor’s edits, briefing state or clipboard actions. Exercise a received plan, a changed meeting, malformed input, interrupted copy and missing graphics.
- Update affected scenarios, limits, promises, checks, dependencies and release records together. Keep regression cases for original faults. Review units and limits before changing an example. Record remaining uncertainties and keep field acceptance separate from automated checks.

## Try a change locally

From a clean checkout use Node.js 24, Python 3 and a POSIX shell. No package install is required for these commands.

```sh
set -eu
node --test tests/*.test.cjs
out=$(mktemp -d)
python3 tools/stage-explore.py "$out/site" --pages
python3 tools/stage-explore.py "$out/site" --pages --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out/site"
```

Open [the planner](http://127.0.0.1:8000/) and [the model](http://127.0.0.1:8000/terrain/). Choose **Spring guide → Explore the grounds**, then **Pool**. In the planner, try a [practice outing](docs/BLUE-HOLE.md#if-you-are-preparing-a-practice-outing) with a shop meeting. Open the copied invitation in a second profile. Check the meeting, directions to the spring and absence of private equipment.

Use [the browser plan](tests/qa-browser/blue-hole/QA_PLAN.md) for WebGL, mobile layouts and recovery. For shared code also run [the shared regression checks](tests/qa-browser/README.md#shared-code). Edit the [comparison template](tools/compare.html) and use the documented [rebuild command](tests/qa-browser/README.md#shared-code) to update its generated page.

See [maintenance](docs/SUSTAINMENT.md) and the [roadmap](docs/engineering/ROADMAP.md) before changing scope.

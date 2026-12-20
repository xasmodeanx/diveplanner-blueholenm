# Blue Hole · One model from surface to floor

Use a fresh directory outside the checkout. Python 3, Node.js 24, Playwright for Node and Chromium are required. Make Playwright resolvable from the test script. Set `CHROME_PATH` for an installed browser, or use the Playwright browser. The page requires WebGL and a secure context such as HTTPS or localhost.

## Stage and run

```sh
set -eu
out=$(mktemp -d)
node --test tests/blue-hole*.test.cjs
python3 tools/stage-explore.py "$out/diveplanner-blueholenm" > "$out/hashes"
python3 tools/stage-explore.py "$out/diveplanner-blueholenm" --check | cmp - "$out/hashes"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out" &
server=$!
trap 'kill "$server"' EXIT
CAPTURES="$out/shots" node tests/qa-browser/blue-hole/preview.cjs http://127.0.0.1:8000/diveplanner-blueholenm/
```

To test the actual previous HTML, also export `PREVIOUS_HTML` pointing to a temporary file containing `git show c50d9f4:index.html` from the earlier Pages history. Run the [geometry rebuild](../../../docs/BLUE-HOLE-TERRAIN.md#rebuild-the-published-glb) before changing a source. Node tests verify coordinates, proportional scaling, cross sections, array identity for all four approved exports, input corruption and the entry recess.

## Exercise the shared scene

- **BH-010.** Start at 390 × 844. Turn, tilt, drag, pinch, pan with two fingers and operate the same controls with keys. Shift + arrows pan. Test 320 × 568, 640 × 360, 844 × 390 and desktop. Open About, scroll, close and check focus returns. Try reduced motion, a stalled model, blocked graphics, missing and damaged bytes, reload and an earlier bookmark. No normal request may leave the site. Missing rock must never leave the illustrative estimate on its own.
- **BH-011.** Observe the actual renderer during the visit. One model download, one mesh and one camera must survive movement, rotation and cuts. Go to Floor, zoom and pan, toggle twice, turn through 180° and repeat. Compare pixels away from touch controls and the focus ring. The same entry half must return and the camera pose must stay fixed. Test both ends of the slider. Reset during movement must cancel it.
- **BH-004 and BH-005.** Inspect solid rock, stripes, depth marks and the gold segment at the actual cut. The dashed profile can depart from the observations. Check sections and contacts against the [model evidence](../../../docs/BLUE-HOLE-TERRAIN.md). Screenshot and transfer checks cannot validate physical dimensions.

## Earlier studies

For local regression only, stage a second directory with `python3 tools/stage-explore.py "$out/studies" --studies`. Check with the same command plus `--check`. Serve it under the temporary root. Run `node tests/qa-browser/blue-hole/studies.cjs http://127.0.0.1:8000/studies/`. The original picker, per-part loading, cross-dive comparison, old size illustration and recovery tests remain available there. Never copy this fixture to Pages.

## Publication

Verify all 14 files in the default stage, including `.nojekyll`, against the Pages tree. Compare all 13 served files with staging and check the deployment revision. Run `node tests/qa-browser/blue-hole/preview.cjs https://xasmodeanx.github.io/diveplanner-blueholenm/` with a fresh profile. The real 30-second stall and constrained WebGL tests run on loopback only. Manual phone and participant trials remain separate. Keep screenshots and personal data out of Git.

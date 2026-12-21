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

To test the actual previous HTML, also export `PREVIOUS_HTML` pointing to a temporary file containing `git show c50d9f4:index.html` from the earlier Pages history. Set `PRIOR_EDITION` to a second temporary file containing `git show 1bbe83a:index.html` to exercise an Edition 9 reload. Run the [geometry rebuild](../../../docs/BLUE-HOLE-TERRAIN.md#rebuild-the-published-glb) before changing a source. Node tests verify coordinates, proportional scaling, cross sections, array identity for the seventeen terrain inputs and the separate grate export, input corruption and the entry recess.

## Exercise the shared scene

- **BH-010.** Start at 390 × 844. Turn, tilt, drag, pinch, pan with two fingers and operate the same controls with keys. Start a drag on a place label. Dragging rotates, while a tap goes to the stop. Shift + arrows pan. Test 320 × 568, 640 × 360, 844 × 390 and desktop. Open About, scroll, close and check focus returns. Visit all ten Spring guide stops. Check the title, detail and camera view at each. Try reduced motion, a stalled model, blocked graphics, missing and damaged bytes, reload and an earlier bookmark. No normal request may leave the site. Missing rock must never leave the illustrative estimate on its own. While the Spring guide is open, lose the graphics context. The guide must close and the keyboard must reach Reload. Repeat with About open. Its text must stay readable. Use the keyboard to reload and check for one working scene. If the startup script fails, open the static notes and reload. If only the buddy artwork or its script is missing, About should say so and the field notes should still work.
- **BH-011.** Observe the actual renderer during the visit. One model download, one mesh and one camera must survive movement, rotation and cuts. Go to Floor, zoom and pan, toggle twice, turn through 180° and repeat. Compare pixels away from touch controls and the focus ring after the renderer finishes. The replay waits for graphics work and uses full repaints. Chromium occasionally changed part of a gradient by up to two levels in a channel for a single capture. The next capture was identical to the original. Require two consecutive identical crops within five captures of each state, then compare settled images byte for byte. Never choose a sample by its match to the starting state. The same entry half must return and the camera pose must stay fixed. Check 0 m at Surface and about 27 m at Floor. At Grate, hide labels and fill. Project the faces adjoining the lowest recorded rock vertex. A ray to at least one face center must hit that face first in the visible canvas. When comparing the scene, take the same crop before and after. In landscape the toolbar overlays the canvas. Pressing a button changes its bounds and Escape can leave a focus ring. Check visible focus separately. Reset during movement must cancel it.
- **BH-009.** Select Above at 320 and 640 pixels. Check 20 ft under the red floats and 25 ft under the white floats. Switch units and check 6.1 m and 7.6 m without changing the view. Find both open square frames and four floats above each. Return to the central cut. The frame under the red floats should be partially visible with two open edges at the cut. The other frame and its white floats should disappear. Check the fine lines at both zoom levels. No equipment should acquire gold edges or affect the deepest focus. Compare against the [position evidence](../../../docs/BLUE-HOLE-TERRAIN.md#training-frames). The visual checks leave physical acceptance open.
- **BH-004 and BH-005.** Inspect solid rock, stripes, depth marks and the gold segment at the actual cut. The dashed profile can depart from the observations. Check sections and contacts against the [model evidence](../../../docs/BLUE-HOLE-TERRAIN.md). Screenshot and transfer checks cannot validate physical dimensions.
- **BH-018.** Hide Estimated fill, toggle Cutaway twice and restore fill. Check the same pose, visible rock and restored pixels. Run `node tools/floor-gaps.cjs` for the groups of floor rubble. Run `node tools/wall-coverage.cjs` and compare with the [sampling bands](../../../docs/BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings). Do not infer physical wall area from these counts.

- **BH-019.** From the Spring guide open Stair landing. Follow the last step down to the pale concrete. Read the field note and go to the V. Verify the deeper point sits out in front. Check both views. Use [entry checks](../../blue-hole-entry.test.cjs) for the stair joins, the drawn wall and the V.
- **BH-020.** Look for East entry above the water in the gap in the stone wall. Open the note, close it, turn the scene and look from below. Check both sides of the cut and switch Estimated fill off and on. The slab and its label disappear together. Neither entry view confers permission or indicates clearance.

- **BH-021.** Select Descent line and distinguish the single red buoy from both platform groups. Inspect three bars and triangular supports. Rotate a phone on this stop. Check that the buoy clears the note and that a manual turn and pan survive a round trip. Turning the cut on removes the buoy and top bar in the model. Lower hardware stays separate from the rock. See the [position estimates](../../../docs/BLUE-HOLE-TERRAIN.md#descent-line).

- **BH-022 and BH-007.** Tap the dashed Show grate locator in the opening section. On a 390-pixel phone, nearer rock blocks a direct view there. Open the same stop through Spring guide. Turn right ten times with the arrow keys to put the raised piece in front of the strip. The solid pin must disappear. Check the dot against the projection and ray intersection with the strip in the live mesh at each width. Turn the phone, switch units, toggle the cut, turn off fill and hide labels. Check the closure is still legible. The opaque backing and overlap must stay distinct from filmed rock. The back of the grate must lose its label. Repeat the check in grayscale. The closure still needs to be readable with the note collapsed. Use the previous and next controls to distinguish the floor stop from the metal. Check the [limits of the fit](../../../docs/BLUE-HOLE-TERRAIN.md#closed-grate) separately.

## Earlier studies

For local regression only, stage a second directory with `python3 tools/stage-explore.py "$out/studies" --studies`. Check with the same command plus `--check`. Serve it under the temporary root. Run `node tests/qa-browser/blue-hole/studies.cjs http://127.0.0.1:8000/studies/`. The original picker, per-part loading, cross-dive comparison, old size illustration and recovery tests remain available there. Never copy this fixture to Pages.

## Publication

Verify all 20 files in the default stage, including `.nojekyll`, against the Pages tree. Compare all 19 served files with staging and check the deployment revision. Run `node tests/qa-browser/blue-hole/preview.cjs https://xasmodeanx.github.io/diveplanner-blueholenm/` with a fresh profile. The real 30-second stall and constrained WebGL tests run on loopback only. Manual phone and participant trials remain separate. Keep screenshots and personal data out of Git.

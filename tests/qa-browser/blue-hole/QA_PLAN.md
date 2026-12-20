# Review the Blue Hole terrain preview

BH-010 covers phone inspection of individual fragments and trial placements. Run Node.js 24 with Playwright available to Node and a local Chrome executable. From the checkout root run the following in a POSIX shell, then use a second shell for the browser replay. The staging folder must be new. Keep captures outside Git.

```sh
node --test tests/blue-hole.test.cjs
out=$(mktemp -d)
python3 tools/stage-explore.py "$out/diveplanner-blueholenm"
python3 tools/stage-explore.py "$out/diveplanner-blueholenm" --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out"
```

```sh
CHROME_PATH=/usr/bin/google-chrome node tests/qa-browser/blue-hole/preview.cjs http://127.0.0.1:8000/diveplanner-blueholenm/
```

Start at Floor + wall. Check the three numerical inputs and 85,110 points. Look for the rising rock on the right. Compare the 30 m estimate for all the visible patches along the cut direction with the 20 m estimate for the original floor. Neither is a basin width. In Slice, check both endpoints and the midpoint. A gold edge follows the same plane through the layers. At the midpoint the morning patch lies entirely on the discarded side. Move back toward the start to reveal it. Confirm labels return on reset. Block each member separately, corrupt a response and leave for Dive floor while the wall is still loading. No partial assembly may appear. Confirm the old floor and Morning wall links still work on their own.

Choose Rim overview, then Entry and Outcrop. The estimated horizontal span belongs only to the overview. Entry shows labeled stonework and five fitted stair rises. The gap must stay visible. Pan, rotate, zoom, turn the phone and reset to the overview. Compare against individual views. The three geometry requests must succeed together. Try one corrupt and two blocked files separately. Check that reloading after recovery restores the rim. Leave for the Stairs view with stonework still loading. A late completion must leave Stairs unchanged.

Repeat on the deployed Pages URL. Compare the manifest from staging to the served bytes. On a phone, drag to turn and pinch to zoom. Try an arrow key with the canvas focused, the visible controls and reset. Inspect each terrain view from several angles. On Bottom points, inspect the two labels and use Rocks to compare the approximate placement. Check a failed mesh followed by retry. Switch to Slice during loading and verify the late response cannot restore the overlay. Move the slider. Empty intervals need an explanation. Check for 2,021 points. Choose Dive floor, pan with two fingers, zoom and turn the phone. Use Shift and the arrow keys to pan with a keyboard. Reset should recover the full view. Check the 13 edge-connected floor patches with the [rebuild procedure](../../../docs/BLUE-HOLE-TERRAIN.md#dive-floor). Use Next, the grouped picker and back/forward. Check that only the chosen data loads, including two additional files on demand for Rocks, and that its date and units travel with the view. Verify 2016 land contours end at gaps, the key rotates with the terrain and the individual Stairs view shows no measured dimensions. Try a prior page with a new script and follow the recovery link. Switch from Rock to Mesh to Slice and move the slider. A highlighted band marks an artificial cut. Return to the first mode and confirm all faces return. Check that gaps cannot be read as passages. Size shows a separate historical diagram. Check 320 CSS px and landscape for reachable controls, missing files for recovery and the network log for outside requests. Inspect the raster output as well as event handling. Keep human and field acceptance separate.

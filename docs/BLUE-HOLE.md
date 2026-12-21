# Blue Hole · Phone review

[Start at the welcome card](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) · [Open just the 3D model](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map)

On a clear day a diver at Santa Rosa could see both training platforms, the other divers and the bottom from the surface. Start with **Adventure with Bubbles** and look down between the two buddies. Take your time. You control when the story moves on.

**Explore → Spring guide → Explore the grounds** opens a north-up overview. Tap a label or choose a view in the menu. Compare the three small blue roofs with the long open pavilion to their south. Look out from the cliff, then from the stairs. **Pool** returns north up. Buildings, parking and paths are illustrated and may have changed.

On the way back, look up from just above the floor. Find the same two squares against the light. In Explore, switch **Estimated fill** off for a clearer look at the pieces of recorded rock. Switch it back on to see how the artist has joined them. Water, sky, plants and shade structures illustrate the setting.

From the landing, look for the yellow rail and the short flight of steps across the water. Turn back to see three metal rails at the main stair. Find the separate slab that projects over the water on the east side. In Explore, use **Cutaway** and compare the [illustrated shoreline](BLUE-HOLE-TERRAIN.md#above-the-water) with **Estimated fill** off and on. A simpler bank and entries remain available if the extra detail fails to load.

## Look around

1. Choose **Explore**. The red and white floats mark the two training frames. From above, find the single buoy away from them. Choose **Side view** and use **Cutaway** to see the shape beneath the opening. The cut hides part of the spring. Toggle it to compare the same view.
2. Open **Spring guide** and choose **Stair landing**. Follow the last step. Look for room to stand on each side and for the change from concrete to rock below the front edge. Close the note to see more of the model.
3. Choose **The V**. Look for the upper ledge at roughly 12 ft (3.7 m), then the lower point of rock under the pin. Turn sideways and look up from below it. **East entry** is a different slab above water. **The overhang** is on the opposite rim.
4. In **View options**, under **Water**, turn off **Estimated fill**. The stripes and the illustrated connections disappear. Turn it back on before following the wall down. Look for the exterior grate. **The cave is closed to entry.**
5. Try **Measure** on two patches of solid terrain. The striped drawing is outside the measurement. **Free swim** is a simulation. Use **Return to overview** to recover your bearings in Explore.

## Guide and guest

Open **Plan** to read the example. Switch units near the proposed dive. Where a conversion is approximate, the original limit is beside it. The example is a discussion aid. A qualified local reviewer still needs to check the planning assumptions and procedures.

For a practice outing, choose **Enable Pro Mode** in Settings. Enter a fictional meeting and dive, check the time and depth profile, and compare equipment and pressures. Read **Guest view** before sharing. In the replay the moving cursor shows elapsed time on a depth plot. The small map locates landmarks. It gives no underwater track.

Use the hosted page to create an invitation. Open the guest link in a separate browser profile. Check the meeting place, date, Mountain Time, proposed limits and the separate directions to Blue Hole. Reopen the plan after changing the meeting. Each link holds its own snapshot. A new link does not update an old one.

The host’s equipment and working notes stay in the editor. Check exactly which names, messages and optional buddy details the guest sees. Anyone with the link can read, change or forward the shared information. Use invented data for review. A copy already handed to the browser can still finish after the visitor changes. Verify the current link before passing it along.

## What the numbers mean

- One model unit represents one metre vertically and horizontally. Measurements retain scale within the illustration. Separate recordings disagree at the landing, the water reference is approximate and the positions of distant features can differ by metres.
- The nominal training depths are 20 and 25 ft in fresh water. The reported 12 ft near the V comes from the exercise. Neither the camera nor a wrist computer measures the height of a whole ledge.
- In the focused viewer, **View focus** is the depth of the point you are looking at. A marker can be nearer, deeper or off to one side. The lowest mapped rock, the grate marker and the illustrated floor are separate references.
- The color can continue across a gap. Stripes identify estimated rock even when the color comes from video. Turning off estimates retains equipment and the illustrated closure at the grate. Never use this reconstruction to establish safe clearance, current access or a dive route.

See the [evidence and limitations](BLUE-HOLE-TERRAIN.md#the-landing-and-the-v) and [open questions](engineering/VERIFICATION.md#findings-and-gaps).

## Local review

Use Node.js 24 and Python 3 from the repository root in a POSIX shell. Normal staging uses the checked assets and standard libraries. No imagery service or source recording is required.

```sh
set -eu
out=$(mktemp -d)
node --test tests/*.test.cjs
python3 tools/stage-explore.py "$out/viewer"
python3 tools/stage-explore.py "$out/viewer" --check
python3 tools/stage-explore.py "$out/review" --planner
python3 tools/stage-explore.py "$out/review" --planner --check
python3 tools/pack-blue-hole.py "$out/blue-hole.html"
python3 tools/pack-blue-hole.py "$out/blue-hole.html" --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out"
```

Open [the review](http://127.0.0.1:8000/review/) or [the focused viewer](http://127.0.0.1:8000/viewer/). The self-contained HTML in the temporary folder can open without the server or a network. It offers a local guest summary. Hosted invitations and following external references require connectivity. Do not use a cached page as proof that the file works offline.

Use the [browser checks](../tests/qa-browser/blue-hole/QA_PLAN.md) for recovery, stale links, mobile layouts and guest isolation. See [delivery](RELEASE.md#blue-hole-review) for the two independent static inventories and rollback. Keep [Juniper](juniper-4a/index.md) in its own stage.

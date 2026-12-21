# Blue Hole · Santa Rosa, New Mexico

[**Try Adventure, Explore and Plan**](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=18-plan) · [3D model only](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=18-map) · [Local review](docs/BLUE-HOLE.md#local-review)

Start with Bubbles on a clear day. Look across to the yellow rail and the ledges reflected in the water. Follow the red and white floats, meet Wink and look down. In **Explore**, open the **Spring guide** and choose **Stair landing**. Follow the three handrails to the submerged steps. The concrete landing extends both ways along the wall. Turn to **The V** and follow the concrete face down to the ledges. The diver’s 12 ft reference is near the upper ledge. The pin is on the lower tip.

Choose **Plan** to read the example or enable Pro Mode to try a practice outing. Use fictional data for review. See [guide and guest](docs/BLUE-HOLE.md#guide-and-guest) before sharing. This preview needs local and field review.

## Focused viewer

One 3D model takes you from the surface to the rock near the bottom. Drag to turn, use two fingers to pan or pinch, and move the focus between **Surface** and **Floor**. Toggle **Cutaway** to see the other half of the site without moving the camera. The two squares beneath the red and white floats show estimated training platforms. The cut hides the deeper one. **Reset** returns to the starting section.

In the **Spring guide**, choose **Far wall**. You’ll face rock the camera saw across the pool while the diver explored the other side. Turn and zoom to follow the rock. The wall carries colors from both 360° recordings. The stripes carry colors from nearby rock. Their shape is an estimate even where the color looks continuous. Turn off **Estimated fill** to see where the rock data ends. The central cut hides that whole wall.

Tap **Show grate** on the opening section to see the bars from the open water side. A dashed line locates them even when rock gets in the way. The solid dot in the closer view is on the metal. The depth slider shows the camera’s focus. **The cave is closed to entry.**

Choose **Above** for both frames. Their nominal depths in fresh water are 20 ft under the red floats and 25 ft under the white floats. **Spring guide** takes you from the waist-deep landing to the V and the dry east entry through the stone wall. Choose **Descent line** to see one red buoy and three bars. We drew the line taut. The bars swung between passes. Go to **Rock by the line** to look down at the slab and rubble beside the bend. Switch **Estimated fill** off to see how much of the floor is still missing. The fastening is out of sight. Tap a place name to read a note from Bubbles or Wink. The **ft** button switches to metres.

The [shared model](docs/BLUE-HOLE-TERRAIN.md#one-model-in-metres) combines two dives from June 2026 with historical ground elevations. One unit represents one metre in all directions. Turn off **Estimated fill** to find the remaining gaps. The [grate](docs/BLUE-HOLE-TERRAIN.md#closed-grate) retains its illustrated backing. The [second pass through both recordings](docs/BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings) added rock below the entry, around the overhang and on the floor. The rock and equipment may be several metres out of place. Use the model for visual exploration only.

Start with the [engineering guide](docs/engineering/index.md), [first visit](docs/engineering/CONOPS.md#scenarios) and [open evidence questions](docs/engineering/VERIFICATION.md#findings-and-gaps). The [Blue Hole review](blue-hole.html) and [focused viewer](explore.html) use the same terrain and controls.

## Inherited application · Juniper Breaks, Lake Pueblo

The repository root, links and local setup below belong to Juniper Breaks Plan 4a. Use the review links above for Blue Hole.

[**Open Juniper Breaks**](https://xasmodeanx.github.io/diveplanner/) · [Start the adventure](https://xasmodeanx.github.io/diveplanner/#adventure) · [Read the guide](docs/GUIDE.md)

Look for **Plan 4a** on the welcome screen. See the [release decisions](docs/juniper-4a/ROADMAP.md) and [Plan 4 checks](docs/juniper-4a/VERIFICATION.md#owner-acceptance).

Meet Bubbles and Wink at the pullout, follow those red and white fins into the cove, then take the controls and look around for yourself. Sharing the cove with an Open Water class? Send everyone the same site address. Plan shows an example. For a particular outing, open the link your guide sent to review the details they included.

| Where to go | What to try |
| --- | --- |
| Adventure | Join as the third diver. Exit to the whole map and resume at the same moment. |
| Explore | Start with the whole map. Open the Cove guide, measure a route or swim alongside Bubbles and Wink. In Free swim the computer follows you. |
| Plan | Pack for the dive, check park entry and parking, then review the meeting and dive. Open MySSI QR codes on return and Emergency Information at the end. |
| Settings → Enable Pro Mode | Create one complete dive in this tab, proofread the guest Plan and copy its link. Rehearse with Briefing and use Tools for calculations. |

Use the public address above for classes and outings. Reserve the [beta site](https://xasmodeanx.github.io/diveplanner-beta/) for testing. The model illustrates the site and sample dives. See [operating constraints](docs/juniper-4a/CONSTRAINTS.md) for the scope of the calculations and field observations.

## Before you share

An invitation is a snapshot. Anyone who receives the link can read it, make a changed copy or forward it. Use invented names and contact details for tests. For changed arrangements, create a fresh link and send it directly. Tell the group about cancellations yourself. Opening an older message still shows its own copy. Keep the original message to reopen it. Reloading clears private work.

[Guest and guide instructions](docs/GUIDE.md) · [Release notes](CHANGELOG.md) · [Release decisions](docs/juniper-4a/ROADMAP.md)

## Run a local copy

Use a clean checkout with Node.js 24 and Python 3. The site has no package install or runtime server dependency. From the repository root on Linux or macOS, run

```sh
set -eu
node --test tests/*.test.cjs
out=$(mktemp -d)
python3 tools/stage.py "$out/build"
python3 tools/stage.py "$out/build" --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out/build/site"
```

Open [the staged site](http://127.0.0.1:8000/). Keep the server bound to loopback. Serve the staged folder so the browser can load the scene without exposing your checkout. For beta use the [preview procedure](docs/RELEASE.md). Browser tests additionally require Playwright and Chrome.

## Engineering guide

[Start with the engineering index](docs/juniper-4a/index.md) · [Follow the first scenario](docs/juniper-4a/CONOPS.md#scenarios) · [Review open findings](docs/juniper-4a/VERIFICATION.md#findings-and-gaps)

**Guide checks.** Plan 4a keeps the diver number beside each result and distinguishes close limits. Open a pasted invitation before sending. [Qualified and field review](docs/juniper-4a/CONSTRAINTS.md#constraints) remains outstanding.

| Question | Start here |
| --- | --- |
| Who uses it, and where? | [Concept of operations](docs/juniper-4a/CONOPS.md) · [Operating constraints](docs/juniper-4a/CONSTRAINTS.md) · [Audience](docs/juniper-4a/AUDIENCE.md) |
| What must keep working? | [Current requirements](docs/juniper-4a/REQUIREMENTS.md) · [Individual checks](docs/juniper-4a/VERIFICATION.md#verification-matrix) |
| Where does a change belong? | [Architecture and contracts](docs/juniper-4a/ARCHITECTURE.md) · [Historical decisions](docs/DESIGN.md) · [Maintenance](docs/SUSTAINMENT.md) |
| What shapes the experience? | [Adventure](docs/ADVENTURE.md) · [Voice](docs/juniper-4a/VOICE.md) · [Terrain and data sources](docs/TERRAIN.md) |
| What evidence is required? | [Verification](docs/juniper-4a/VERIFICATION.md) · [Browser plans](tests/qa-browser/README.md) · [Field trial sequence](docs/juniper-4a/VERIFICATION.md#participant-procedure) |
| How do we ship or recover? | [Release and rollback](docs/RELEASE.md) · [Contribution guide](AGENTS.md) |

The hosted page loads optional graphics with native JavaScript imports. A developer can open local project files using the classic scripts. Guests need a connection to open an invitation. The site provides no downloadable offline guide. See [survey attribution and model limits](docs/TERRAIN.md). The included Three.js r128 and matching OrbitControls are the same bytes as the checkpoint's integrity-pinned scripts. See [Three.js license](vendor/three-LICENSE.txt). Selected Lucide 1.8.0 paths are bundled with their [license](vendor/lucide-LICENSE.txt). The QR encoder is [qrcode-generator 1.4.4](vendor/qrcode-LICENSE.txt) with line endings and trailing whitespace normalized. The local QR reader uses [jsQR 1.4.0](vendor/jsQR-LICENSE.txt). The lake artwork is an original illustration. See [project license](LICENSE).

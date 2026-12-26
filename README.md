# Blue Hole · Santa Rosa, New Mexico

[**Open Blue Hole · Edition 19**](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) · [3D model only](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map) · [Phone guide](docs/BLUE-HOLE.md) · [Run locally](#run-blue-hole-locally)

Look down between the divers’ fins and find the two training platforms. Then follow Bubbles and Wink to the floor and look back up. The tour, the map and the cutaway use one 3D reconstruction of the spring.

**For review and practice.** The guide treats the cave as closed. Parts of the rock, equipment and grounds are illustrated. The model and example plan cannot establish current conditions, clearance or a safe route. See [what the numbers mean](docs/BLUE-HOLE.md#what-the-numbers-mean).

## Try it on a phone

- **Adventure with Bubbles** follows the divers through clear water. At **The floor**, choose **Look up**. Can you find the same two squares against the light?
- **Explore on my own** opens the map. Choose **Spring guide → Explore the grounds**. Try **Street and parking**, **Under the pavilion** and **From the cliff**. Use the menu when a label is hard to reach. Choose **Pool** to return with north up.
- **Read the example plan** opens a practice outing. Choose **Settings → Enable Pro Mode** to try creating one with invented details. The [guide and guest instructions](docs/BLUE-HOLE.md#guide-and-guest) cover invitations, comparison, briefing and [MySSI codes](docs/BLUE-HOLE.md#after-the-visit).

An invitation is a snapshot. Keep the latest original message and check **Meet** with the sender. Send changes or cancellations directly. Two [open planner issues](docs/engineering/VERIFICATION.md#planner-review) affect the warning after a damaged invitation and resuming a briefing after changing units and rotating the screen.

**Going offline?** [Prepare the portable planner](docs/BLUE-HOLE.md#before-you-lose-service) and test it on your device before leaving. The review site has no download button. Use the hosted planner for invitations.

## Inspect the spring

Open the [focused viewer](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map). Turn **Cutaway** off to see the intact basin from the same angle. Choose **Above** to see both platforms. **Reset** restores the opening section.

In **Spring guide**, follow the three rails to **Stair landing**. Look for the standing area on both sides. The reported 12 ft depth refers to the upper ledge of **The V**. The pin marks its lower tip. At **Descent line**, look for one red buoy and three bars. The visible line ends at a bend. The reported concrete anchor [still awaits illustration](docs/BLUE-HOLE-TERRAIN.md#pending-underwater-work). **Round lid** marks a separate object.

One model unit represents one metre. Turn off **Estimated fill** to inspect gaps in the reconstruction. Color can continue over an estimated shape. The [terrain record](docs/BLUE-HOLE-TERRAIN.md#one-model-in-metres) explains which surfaces came from observations and how the missing areas were drawn.

## Run Blue Hole locally

**In this checkout** the [interior repair](docs/BLUE-HOLE-TERRAIN.md#connected-interior) joins the walls and floor into one surface. Turn quickly below the V, reverse and stop. Check the same spot with **Estimated fill** off to see the original patches. The hosted links above still point to Edition 19.

Use Python 3 from the repository root in a POSIX shell. The checkout’s `index.html` and `tools/stage.py` still open the inherited lake planner. The commands below build Blue Hole with local assets and serve only the staged files.

```sh
set -eu
out=$(mktemp -d)
python3 tools/stage-explore.py "$out/site" --pages
python3 tools/stage-explore.py "$out/site" --pages --check
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$out/site"
```

Open [Adventure, Explore and Plan](http://127.0.0.1:8000/) or the [focused viewer](http://127.0.0.1:8000/terrain/). The older [review address](http://127.0.0.1:8000/review/) forwards to the planner. For separate builds, the portable file and tests with Node.js 24, follow [local review](docs/BLUE-HOLE.md#local-review).

## Project records

[Engineering guide](docs/engineering/index.md) · [First visit and other scenarios](docs/engineering/CONOPS.md#scenarios) · [Browser checks](tests/qa-browser/blue-hole/QA_PLAN.md) · [Open findings](docs/engineering/VERIFICATION.md#findings-and-gaps) · [Change history](CHANGELOG.md) · [Delivery and recovery](docs/RELEASE.md#blue-hole-review) · [Contributing](AGENTS.md)

The project uses the [GNU GPL v3](LICENSE). Bundled components have their own licenses for [Three.js and OrbitControls](vendor/three-LICENSE.txt), [Lucide](vendor/lucide-LICENSE.txt), [QR Code Generator](vendor/qrcode-LICENSE.txt) and [jsQR](vendor/jsQR-LICENSE.txt).

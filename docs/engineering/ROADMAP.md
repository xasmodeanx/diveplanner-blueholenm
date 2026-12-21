# Blue Hole · Roadmap

- **Scope** Santa Rosa, New Mexico · One site model and a full planner for review.
- **Status** current
- **Basis** Owner's decisions on 2026-12-20 and the [first evidence review](CONSTRAINTS.md#what-the-public-evidence-supports).
- **Format** 1

## Where we are

| Goal | Phase | Exit check | Evidence | Next action |
| --- | --- | --- | --- | --- |
| Reconstruct Blue Hole at 1:1 scale | One mobile scene · BH-005, BH-010 and BH-011 | Verify shared scale, continuity, section position and independent physical accuracy separately. | [Model build](../BLUE-HOLE-TERRAIN.md#one-model-in-metres) and [checks](VERIFICATION.md#assurance-by-obligation) | Improve upper-wall coverage and the fixed connection to the rim. Check orientation, scale and water datum with independent controls. |

## Open work

| Priority | Item | Backlog link | Impact | Status | Owner | Next check |
| --- | --- | --- | --- | --- | --- | --- |
| Now | Inspect one continuous 3D site | [BH-010, BH-011 and BH-024](VERIFICATION.md#verification-cases) | One camera from rim to floor | [Edition 15](../../README.md) combines both dives, fitted entry, historic land and two estimated training frames. [Hatched returns](../BLUE-HOLE-TERRAIN.md#closing-the-visible-gaps) connect much of the filmed surface to the estimate. Compare with fill hidden. Dimensions remain provisional. | Maintainer | Check the joins during turns from above and below. Compare every published byte with staging. Exercise the same linked model on a physical phone. |
| Now | Identify the entries and separate buoy | [BH-019, BH-020 and BH-021](VERIFICATION.md#verification-cases) | Distinguish two concrete surfaces and a natural point | [Entry fits](../BLUE-HOLE-TERRAIN.md#entry-landmarks) and a [taut line](../BLUE-HOLE-TERRAIN.md#descent-line) share the viewer. | Site reviewer | Check the [revised stair profile](../BLUE-HOLE-TERRAIN.md#the-landing-and-the-v) against the physical site. Resolve the two different concrete fits. Check the masonry and waterline independently. |
| Now | Establish shape and geology | [BH-F1](VERIFICATION.md#findings-and-gaps) | Controls the accuracy of both views | [Floor and wall](../BLUE-HOLE-TERRAIN.md#floor-and-wall), [2016 ground](../BLUE-HOLE-TERRAIN.md) in metres, [trial rim scale](../BLUE-HOLE-TERRAIN.md#rim-overview), [bottom trial](../BLUE-HOLE-TERRAIN.md#bottom-alignment-trial) links two areas with height order unresolved | Site reviewer | Check [camera position relative to a depth reference](CONSTRAINTS.md#camera-position) against independent measurements. Check sensitivity to timing, seek inspection material and reserve independent measurements to test the reconstruction. |
| Now | Review the first look and restricted boundary | [BH-F2 and BH-F4](VERIFICATION.md#findings-and-gaps) | The visitor needs depth cues without suggesting access. | [Bubbles and Wink](../BLUE-HOLE.md) accompany the visitor through the opening. The [two training frames](../BLUE-HOLE-TERRAIN.md#training-frames) have estimated positions. Illustrated divers and a visible cut cue. A [separate stop](../BLUE-HOLE-TERRAIN.md#closed-grate) locates the grate in the same terrain. | Experience reviewer | Validate the positions against independent evidence. Check recognition of the two squares, the closed grate and the effect of the cut with a visitor on a phone. |
| Next | Confirm the field workflow | [Inheritance](ARCHITECTURE.md#inheritance) | Decide which planning assumptions apply | [Example, Pro Mode and invitations](../BLUE-HOLE.md#guide-and-guest) available for review | Guide | Trace a real arrival, invitation, dive and return. Review pressures and limits separately. |
| Next | Identify locally distributable resources | [BH-F3](VERIFICATION.md#findings-and-gaps) | Stale or unavailable imagery can mislead | [Two local stages and one offline file](../BLUE-HOLE.md#local-review) | Maintainer | Verify acquisition dates, permissions and package dependencies. |
| Later | Validate the experience | [Participant tasks](VERIFICATION.md#validation-cases) | A correct drawing may still leave a visitor disoriented | Ready for participant review | Reviewer | Observe independent visitors and reconcile qualified field evidence. |

### Decision record

On 2026-12-21 the owner corrected the stair profile. Divers can stand to the left and right of the last step. The concrete has a visible face. The top of the V was reported near 12 ft (about 3.66 m) during an exercise. Follow the first 15 ft and the lower overhang from both sides. Compare the two recordings and surface views before estimating missing shapes. Keep the filmed lower point distinct until its relation to the top is resolved.

The owner also identified rock faces that look suspended in open water. Use illustration to connect gaps on the inside of the basin. Keep the hatching and the comparison with estimates hidden. Bring Adventure, Explore and Plan together for phone review. Keep the Juniper baseline and production promotion separate. The owner requested the full site at the Blue Hole Pages root. Serve the focused map under `terrain/`. The earlier `review/` address points to the full site. An older cached terrain page can open the new welcome card. Share the terrain, guide stops and camera behavior across them.

On 2026-12-20 the owner selected the clear-water cenote experience for Blue Hole while retaining Juniper's creative language, characters, reusable functionality and engineering discipline. On a clear day, looking down from the surface, the owner saw the bottom, training platforms and divers below and felt as if flying.

The site needs an accurate shape and geology, a full 3D view and an explanatory cut through the middle. Prioritize the owner's 2026 footage as primary visual evidence alongside the search for bathymetry. Distinguish appearance from measured geometry. The previous viewer used imagery the owner identified as too old. The planner must run independently of third-party data services.

[Juniper Plan 4a](../juniper-4a/ROADMAP.md) remains the software baseline. On 2026-12-20 the owner requested reconstruction using both recordings and a public mobile Explore preview on the Blue Hole repository’s Pages site. Only reviewed terrain, rock colors and public presentation assets belong on Pages. Keep unregistered samples and the historical size comparison available for local checks only. The requested destination is a full Blue Hole counterpart to Juniper Breaks. Carry forward the buddies and planning workflow. Basin coverage, site-specific policy and field acceptance remain open.

On 2026-12-20 the owner clarified that the next public update should present one persistent 1:1 model from the bottom to the top. Keep the separate studies available for local checks. The viewer should let people stay in the same place while they inspect the section or the intact site. The two estimated training frames help visitors recognize that location. Keep a common scale and reveal uncertainty in the model notes.

On 2026-12-20 the owner confirmed a 1:1 target using both dives and the depth records. Test repeated landmarks and independent physical controls before placing video fragments together. A historical land survey gives local grid distances and elevations. It cannot resolve current bathymetry.

On 2026-12-20 the owner asked for the same UI and capabilities as Juniper’s main branch and another pass through both 360° recordings. Treat Juniper main at 3615369 (<https://github.com/xasmodeanx/diveplanner/tree/3615369c693ff86e1e0f6f9c809baed99450e48e>) as the comparison for the guest and guide journeys. Keep one metre scale, the central section, and a way to identify estimated surfaces. Record additional support separately from visual continuity. The public preview and main-branch promotion are separate decisions.

On 2026-12-20 the owner identified a waist-deep concrete landing all along the stair wall where divers finish gearing up and check each other. The natural V lies below and in front of the stairs. The owner also described a separate dry concrete entry on the east side used for giant strides and back rolls. The drawings describe these observations. Ask about current access at the site.

The owner supplied rescue footage and photographs, reported that the training platforms have stayed in place since 2025 and supplied nominal depths of 20 and 25 feet of fresh water. Use both 360° recordings, the additional angles and public reference material from 2025 onward to test the fit. Keep the public application independent of external imagery and players.

On 2026-12-20 the diver also identified a separate single buoy and the same line on descent and ascent. [Three bars](../BLUE-HOLE-TERRAIN.md#descent-line) appear at different heights. Keep the single buoy separate from the two groups of platform floats. The [slab and rubble](../BLUE-HOLE-TERRAIN.md#rock-by-the-line) give the bend context. The exact turns, motion and fastening remain open.

On 2026-12-20 the owner spotted a bend in the drawing and asked whether camera motion affected the rock. A line through positions observed at different moments misrepresents the moving gear. Show the line under tension between the two estimated ends. Keep the depth observations and the original fits in the record. Check motion relative to the diver separately from the camera fit against fixed rock. This changes the illustration and the check for BH-021. It does not establish the actual attachment, the waterline or the scale.

On 2026-12-20 the owner proposed comparing the entire view on descent and ascent at metre intervals, then unrolling the basin wall by direction and depth. Use both passes to recover appearance where possible. A plausible texture on an estimated surface must still read as an estimate and disappear with that surface. The comparison remains private. BH-023 covers detail registered to the surface. BH-018 covers the uncertainty of its shape. Keep the [color projection](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall) separate from the geometry checks.

On 2026-12-21 the model gained [two wall groups and more rubble](../BLUE-HOLE-TERRAIN.md#both-walls-and-the-bed). Retain the earlier coordinate frame. Color near the line comes from the [plan view](../BLUE-HOLE-TERRAIN.md#colors-across-the-gaps) where projecting around a vertical cylinder would distort the bottom. Keep testing the same surface during changes to the cut and viewing angle. The position of the fastening and the remaining gaps are open.

On 2026-12-20 the owner asked for the grate to be modeled and marked, identifying it as the deepest point in the basin. BH-022 covers this specific landmark. Keep BH-007 for closure and BH-005 for independent accuracy. Neither the lowest rock sample nor camera depth locates the grate. Keep the cave interior out of the model.

On 2026-12-20 the owner asked whether stabilizing a whole sphere could expose new features across the basin, and whether known sun angles could constrain a recess. Compare fixed distance hypotheses using motion and both lenses. Reconcile with existing geometry before adding any observations. [Far-wall comparison](../BLUE-HOLE-TERRAIN.md#the-far-wall) and [lighting trials](../BLUE-HOLE-TERRAIN.md#light-as-a-check) support BH-005 and BH-018. Keep disputed geometry unresolved and the public viewer independent of source media.

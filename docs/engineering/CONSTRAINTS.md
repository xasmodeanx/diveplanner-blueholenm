# Blue Hole · Operating limits and evidence

- **Scope** Santa Rosa basin, source material, invited outings and standalone delivery.
- **Status** current
- **Basis** [Decisions](ROADMAP.md#decision-record), firsthand observations and the dated sources below.
- **Format** 1

## Constraints

| ID | Limit and applicability | Basis | Affected work | Recheck |
| --- | --- | --- | --- | --- |
| BH-C1 | The clear-day sightline is an example. No guarantee, minimum visibility or current conditions are established. | Owner's firsthand observation | S1 · BH-001 | Before attaching a number or condition to the scene |
| BH-C2 | Establish site date, units, orientation, waterline and evidence quality before accepting distances or shapes. Separate observed, measured, inferred and unknown features. | Historical dimensions and site change below | S1–S3, S5 · BH-004, BH-005, BH-006, BH-009, BH-011, BH-023, BH-026 | New survey, footage, imagery, wall change or moved platform |
| BH-C3 | The cave is out of bounds. Show only the exterior barrier and its surroundings. Keep the opening out of swims, plans and measurement targets. An illustration of the basin cannot define a dive limit or authorize a route. Preserve qualified review for calculations and briefings. | Owner’s boundary and [local planning limits](#planner-assumptions) | S2, S3 and S5 · BH-007 and BH-022 | Before representing access or enabling any planning policy |
| BH-C4 | Distribute the data and assets needed by the planner with the site. Do not depend on external providers at runtime. | Owner's standalone requirement and report of stale Esri imagery | S4 / S5 · BH-008, BH-023 | Any new asset or service, including maps, fonts, libraries and fallbacks |
| BH-C5 | Keep source recordings, private links, identities and personal dive logs out of the repository and site. Check provenance, date and redistribution rights for every proposed public derivative. | [Project guidance](../../AGENTS.md) and [audiences](AUDIENCE.md) | S3–S5 · BH-005, BH-006, BH-008, BH-009, BH-023 | Before importing material or distributing derived assets |
| BH-C6 | Match Juniper’s guest and guide journeys. Site destinations, invitation identity, hazards, pressure inputs and personal defaults require a separate source. Distinguish [exercise inputs](#planner-assumptions) from current conditions. | [Sister-site decision](ROADMAP.md#decision-record) | S6–S8 · BH-012–BH-017 | Workflow change, new policy, invitation version or site transfer |
| BH-C7 | Count newly supported geometry only once, excluding the interpolated walls and estimated hardware. A repeated view of the same feature does not independently validate its position. | [Terrain record](../BLUE-HOLE-TERRAIN.md) | S2 / S3 / S5 / S6 · BH-005, BH-018, BH-023, BH-024, BH-026 | Every terrain addition |
| BH-C8 | Distinguish the waist-deep landing on both sides of the stairs, its concrete face, the deeper natural V and the dry concrete east entry. The reported 12 ft (about 3.66 m) near the top of the V is a depth reference with uncertain position relative to the rock. It cannot fix the elevation of every point on the ledge. Preserve the reported relationships even where the absolute dimensions remain uncertain. Describe previous use without inferring clearance today. | [Owner observations](ROADMAP.md#decision-record) and [entry evidence](../BLUE-HOLE-TERRAIN.md#entry-landmarks) | S2 / S3 / S5 / S6 · BH-019, BH-020 | Every placement, label and close view |
| BH-C9 | Treat the grounds, vegetation, lighting and inferred anchorage as an illustrated setting. Keep original samples, elevations and measurements recoverable. A photograph can support a silhouette without establishing the current use, dimensions, access or date of each feature. | [Scene decisions](ROADMAP.md#decision-record) | S1 / S3 / S5 · BH-001, BH-021, BH-024, BH-025, BH-026 | Every reconstruction and review |

### Interior comparisons

For [BH-026 and BH-027](REQUIREMENTS.md), compare the connected illustration and the separate source patches in the same metric frame. Some observations conflict. The fit cannot reproduce every surface at once. Keep the original model, existing exclusions and hardware independently inspectable. Use the same angles, assets, browser, renderer, viewport and display scale when comparing turn response. Record real phone behavior separately.

### Planner assumptions

BH-C6 applies to the example, workshop, invitation and spoken briefing. For Edition 19 the [site profile](../../explore/spring.js), [proposal checks](../../src/clearance.js) and [replay](../../explore/replay.js) are evidence of software behavior. The following values describe the example only.

- The displayed 4,600 ft elevation is a rounded historical ground reference. The 0.85 bar absolute surface pressure is a chosen input. The application does not measure pressure or adjust it from a live elevation reading.
- The exercise assumes fresh water, one dive, initial air equilibrium, an 85% gradient factor and maximum vertical rates of 10 m/min in both directions. The proposal check has a 60 ft (18.288 m) ceiling. The separate timed workshop can explore other profiles. Passing one tool cannot validate an outing in the other.
- The [guest guide](../../explore/guide.js) and [briefing](../../explore/presenter.js) present site, permit, wall distance, entry, travel and emergency information. Recheck the dated authority for each statement and the destination of each link before field use. Confirm suitability of the numerical assumptions separately with a qualified reviewer. Keep service status, site access, field conditions and personal limits outside software acceptance.

The owner’s review links and the guest writer have different purposes. An invitation can reveal identifiers to anyone who receives or retains it. Use only synthetic data during review, check consent after any change and keep personal information out of the repository, screenshots and defect reports. See [sharing and recovery](../BLUE-HOLE.md#guide-and-guest).

### What the public evidence supports

- New Mexico Environment Department, June 1999 survey, page 22 (<https://www.env.nm.gov/wp-content/uploads/sites/25/2019/10/LakeWaterQualityAssessments2001.pdf#page=22>) reports approximate diameters of 80 ft at the surface and 130 ft at the bottom, and a maximum depth of 81 ft. These historical figures constrain the general scale. They do not fix a profile, symmetry, platform positions or present-day bottom.
- New Mexico Bureau of Geology and Mineral Resources (<https://geoinfo.nmt.edu/hazards/sinkholes/home.html>) identifies a limestone-karst cenote. Its 200 ft description leaves the endpoint unclear. Keep that discrepancy open. Do not assign it to the basin floor or infer local bedding from a general description.
- Stafford and colleagues (2009, <https://facultyshowcase.sfasu.edu/ws/portalfiles/portal/39869045/The%20Pecos%20River%20Hypogene%20Speleogenetic%20Province_%20a%20Basin-Scale%20Ka.pdf#page=5>) describe the Blue Hole opening in Santa Rosa Sandstone. Cavities formed as water dissolved older carbonate rock below. Collapse progressed upward through the overlying material. Their Figure 4 shows the much wider Santa Rosa depression. It cannot place a contact or identify an individual slab in the diving basin.
- Reporting on the 2024 closure (<https://www.route66news.com/2024/08/22/blue-hole-in-santa-rosa-to-reopen-on-aug-30-for-scuba-and-free-diving/>) describes a west-wall collapse and inspection. Check for a dated inspection record. Separate observations before and after that change.
- Santa Rosa visitor information (<https://visitsantarosanm.com/things-do/water-sports-activities/>) distinguishes two underwater training platforms and a boat simulator. The earlier visualization labels three platforms. The two squares in the June 2026 recordings support the two estimated frames described below. No third platform or boat is drawn.

### The 2026 recording

Two original 360° recordings from June 2026 cover the surface, entry wall, stairs, training frames, overhang, floor and restricted boundary from different positions. Screen each candidate for usable overlap, motion, color and consistency with the site. Keep the source footage and detailed timing analysis private.

### Reading the full sphere

Review each instant in all directions, including overhead, below and behind the camera. Features cut by an edge can continue on another face. Count a feature spanning a seam only once. Look for overlap from other camera positions before inferring depth. Turning the view within one frame supplies no new baseline for triangulation.

The reviewed stream packs six 1088 × 1088 faces into a 3264 × 2176 frame. Comparing image intensity along adjacent edges in two separate sets of nine samples recovered the same 12 edge pairings, including reversed edges. That supports the layout for inspection. It does not establish the angular projection within a face, compass north, scale or underwater optical accuracy. Retain the whole sphere when reviewing any apparent gap, occlusion or landmark count.

Keep moving divers, bubbles, reflections, suspended equipment and travelling bands of light out of the fixed rock controls. Match wall texture to the visible face. Keep projected texture on estimated walls and the floor distinct and exclude it from geometry coverage. A turn around a vertical axis compresses the bottom into the middle. Check the plan view separately. Swatches carry color across gaps without identifying features in them. Keep the grate area independent. A whole turn from an offset camera does not place the diver on the basin axis. Test the visible face and alternative depths. Check the entire [distributed color file](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall), including masked pixels and surfaces hidden by the cut. Compare an accumulated view with source images and check depth with separate camera positions. See [what the far wall supports](../BLUE-HOLE-TERRAIN.md#the-far-wall).

Check the light direction against the location, capture clock, north alignment, obstructions and refraction before using a shadow. Separate the edge that casts it from the surface receiving it. Keep competing fits when a change of exposure, camera fit, water angle or occluding feature could also explain the image. The [light comparison](../BLUE-HOLE-TERRAIN.md#light-as-a-check) provides no surveyed depths.

### Camera position

A moving camera can be above or below a separate depth sensor. The direction and separation vary, especially at reaching movements. A constant vertical correction would distort the geometry. Use a moving reference on the diver when the pole and hands are visible. Estimate the grip angle relative to level in each usable frame. Treat a transfer between hands or a tucked pole separately. The depth sensor can move independently of the grip. Check the camera fit against stationary rock on the same intervals. Keep the depth comparison as a scale sensitivity test. Reserve independent, fixed features for absolute registration.

### Checking timing

Treat the device clocks as independent. Compare a series of motion changes rather than matching two maxima. Repeat over plausible offsets and allow for sensor separation. Check the beginning and end for drift. Use a separate fit for each recording. Preserve the uncertainty even when the time series agree well.

### Other timing checks

Averaging the views from two lenses or fitting the same camera path twice cannot supply independent control. Separate local fitting, repeated sightings and field checks in the evidence record. Use the [numeric transfer and registration evidence](../BLUE-HOLE-TERRAIN.md#placement-and-controls) for the static drawing.

### Terrain preview limits

The [shared placement](../BLUE-HOLE-TERRAIN.md#one-model-in-metres) combines video derivatives and historical ground in metres. Separate the estimated waterline and heading from the 2016 grid and height datum. A level cluster over the pool carries a ground label. Mask low returns and long edges in the survey. The old opening includes dry ground. The illustrated outline uses historical aerial context and entry controls. The opposite projection and its setback at the waterline are drawn separately. Five old ground triangles conflict with the recorded rim or the stair opening. Keep them in the source and outside the display. The [detailed bank](../BLUE-HOLE-TERRAIN.md#the-cliff-and-entry) suppresses an additional 2,105 historical faces only while active. The [outer grounds](../BLUE-HOLE-TERRAIN.md#grounds-and-buildings) are illustrated. A matching seam cannot establish a current shoreline after a reported wall change.

The [rim fit](../BLUE-HOLE-TERRAIN.md#rim-overview) uses 2.4 m per opening. The fitted half flight uses equal rises. The opposite half, upper stairs, rail, edges and returns into the bank are illustrated. The [lower rock](../BLUE-HOLE-TERRAIN.md#floor-and-wall) uses 2 m per local unit. Keep the motion and profile checks separate. Both use the visual trajectory. Morning and afternoon motion results differ by about a tenth. A different upper ledge uses its own motion scale and formerly shared [two provisional rock landmarks](../BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings) with the lower fit. The [current fit](../BLUE-HOLE-TERRAIN.md#the-landing-and-the-v) uses a shared camera path and repeated rock features. The estimated heading and translation can shift rock by several metres. Never reinterpret a rendering coordinate or tick as a surveyed dive depth.

Additional surface bearings and separate underwater passes support [two approximate training frames](../BLUE-HOLE-TERRAIN.md#training-frames) in the same scene. The estimated connection to the lower rock uses the same landmarks. The checks assume equal sides, level frames, approximate vertical suspension and a camera projection. The 2024 white float group differs by about four metres from the 2026 estimate. Neither the early fit nor the aerial image controls the current positions. The diver reports stable platform positions since 2025 and nominal depths of 20 and 25 feet of fresh water. Use the red-shallower order from the recordings. The two depths constrain the frame centerlines by convention. The surfaces a diver would stand on are uncertain. The separate [descent line](../BLUE-HOLE-TERRAIN.md#descent-line) can swing. Keep its three bars, intervening cords and lower end distinct from terrain for BH-021. No independent measurement fixes equipment coordinates or the water datum. Keep BH-005 and BH-009 open. A [separate bottom trial](../BLUE-HOLE-TERRAIN.md#bottom-alignment-trial) has conflicting relative heights. The earlier size diagram and this trial remain local. No historical diameter sets the shape of a wall.

Use owner photographs and video from the rescue exercise to cross-check landmarks. Treat time of capture, release date and current conditions separately. The owner welcomes public images and recordings of this site from 2025 onward as references. Verify capture year and orientation before using them for registration. A public link supplies no automatic permission to redistribute the media. The two 2026 passes can each reproduce their own concrete edge and still miss one another by about 0.24 m over a short stretch. Leave the registration provisional. A wrist depth, camera depth, standing surface and the pointed rock at the front are four different references.

Color samples come from screened surfaces. Keep footage, people, private filenames and personal logs outside the site. The 2024 grate installation account (<https://vikingdives.com/the-great-grate-installation-project/>) describes the replacement barrier and gives an approximate entrance depth. The lowest vertex has no verified identity as the grate. Keep the cave closed to entry. The public model omits the interior and offers no route or clearance.

### What remains to establish

The initial search on 2026-12-20 found no current controlled bathymetric surface. Verify the projection and stitching before interpreting directions. Test the [time alignment](#checking-timing), camera position, overlap, orientation, housing and independent scale references separately. Underwater camera calibration research (<https://pmc.ncbi.nlm.nih.gov/articles/PMC4721751/>) explains why measurements need optical checks. Use observations independent of fitting to test any reconstruction.

The earlier viewer generated a bell shape and used online imagery. A plausible curve and an old image cannot establish the site. Use source dates and recognizable features to check any replacement. Whether the final site uses aerial photography remains open.

# Blue Hole · Terrain evidence

[Open Explore](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=10-map). Turn off Cutaway to restore the other half of the site. The same rock stays in place. Earlier individual studies are retained as [local fixtures](../tests/qa-browser/blue-hole/QA_PLAN.md).

## One model in metres

The [model](../explore/blue-hole.glb) contains one glTF primitive with **180,644 vertices and 286,331 triangles**. One unit represents one metre horizontally and vertically. Distinct patches retain their original edges, gaps, overhangs, colors and relative sizes within each reconstruction. Source coordinates are physically scaled estimates. Position can be wrong by several metres. No current survey establishes 1:1 accuracy, a maximum dive depth or safe navigation.

| Input in published order | Vertices | Triangles | Basis |
| --- | ---: | ---: | --- |
| [Floor and two wall patches](#floor-and-wall) | 85,110 | 135,678 | Shared visual reconstruction from both dives |
| [Upper wall](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/2b7d60c4f1378e6da6703a34c68be33d551a1a72/upper-wall-v1.json) | 8,555 | 14,404 | Morning extension with 45 edge-connected groups, earlier poses fixed |
| [Entry, opposite outcrop, steps](#rim-overview) | 3,453 | 5,847 | Two recordings and fitted stair edges |
| [Historical ground](#rebuild-the-historical-land-study) | 3,304 | 6,246 | Filtered USGS 2016 returns |
| [High rock face](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/9acacc3cc61d0aeeb0bee48a28637c0b3bbb2581/high-rock-v1.json) | 4,792 | 7,553 | Further morning extension with 59 groups |
| [Shallow ledge](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/23b8ad0fb43c79f373f229d4a29393959893c9b5/ledge-v1.json) | 18,867 | 30,540 | Independent afternoon fit with 182 groups and a provisional location |
| [Entry-side rock and floor additions](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/db4eb3b625b0c7167d38b74143513ea54d58fd9d/patches-v1.json) | 6,513 | 10,322 | Further morning and afternoon observations in the shared frame, 75 groups |
| [walls-v1](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5/walls-v1.json) | 3,570 | 5,237 | Layered wall at depth and upper entry rock |
| [walls-v2](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5/walls-v2.json) | 1,710 | 2,418 | Two sides of the overhang and deeper rock |
| [walls-v3](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5/walls-v3.json) | 2,424 | 3,302 | Afternoon shelf face and upper edge, tied to the ledge |
| [walls-v4](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5/walls-v4.json) | 10,825 | 15,961 | Morning pass under the entry and outer wall |
| [walls-v5](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5/walls-v5.json) | 2,565 | 3,607 | Submerged morning views to 2.21 m below the estimated waterline |
| [returns-v1](#second-pass-through-both-recordings) | 3,723 | 5,837 | Afternoon descent, deep rock and return to the shelf |
| [walls-v6](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/110eeabc642130165a62b405a096c823ae82cf8b/walls-v6.json) | 11,078 | 18,325 | Separate morning rock below the entry and a deeper afternoon face |
| [walls-v7](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/11fbc9165642602889590463d6efaa322fcbfa21/walls-v7.json) | 88 | 112 | Morning patch below the east bank from both lenses |
| [Rock beside the grate](#closed-grate) | 422 | 472 | One lens, verified in multiple views |
| [Floor rubble](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/floor-rubble-v1.json) | 10,798 | 16,062 | 33 groups, 1.852 m² at provisional scale |
| [Entry wall](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/wall-entry-v1.json) | 1,005 | 1,357 | 7 groups, 0.619 m² at provisional scale |
| [Middle overhang](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/wall-overhang-v1.json) | 905 | 1,298 | 3 groups, 0.640 m² at provisional scale |
| [Lower stratum](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/wall-stratum-v1.json) | 54 | 67 | 1 group, 0.090 m² at provisional scale |
| [Estimated training frames and floats](#training-frames) | 784 | 1,536 | Two square outlines, eight floats, recorded order and reported depths |
| [Visible grate and illustrative closure](#closed-grate) | 99 | 150 | Fitted strips, opaque backing and overlapping piece |

The [initial combined export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/43617fa748c07060474ed2541366318ec574844b/unified-v1.json) includes the first four rows. The next three arrive in that same metric frame. Add 100,422, 105,214 and 124,081 respectively to their triangle indices. Use 32-bit indices. The three added rock patches contain no unused vertices. The longest edge in each is under 0.238 m, 0.135 m and 0.135 m respectively. Their minimum group sizes are 40 faces. Those checks describe the exported topology.

### Placement and controls

The GLB is right-handed. X goes across the entry opening toward the right corner as seen from the water, Y goes up, Z points into the pool. X and Z are approximately west and north, with a rotation of roughly 9° against the projected grid. The plan origin is the upper left entry corner. Y = 0 is the estimated waterline. The 2016 reference height is 1401.564 m NAVD88. It does not establish the 2026 level.

- **Ground.** Let E and N be the NAD83(2011) UTM 13N offsets in metres from (529836.33, 3866482.01). Then X = −0.98811789 E + 0.15369789 N and Z = 0.15369789 E + 0.98811789 N. Subtract 1401.564 from orthometric height for Y.
- **Entry and outcrop.** Apply the [rim transforms](#how-the-pieces-fit), scale BHSHORE1 uniformly by 2.4 and add 1.2 m to Y. The top corner height is provisional. The old ground elevations and camera fit do not coincide exactly.
- **Floor and adjoining walls.** Scale BHFLOOR by 2.0, yaw −150° around positive Y, then add (2.2, −22.4, 14.4) m. The joint fit uses camera motion, approximate depth-profile alignment and two possible hanging square correspondences. The two plan residuals of about 0.65 and 0.70 m are fitting residuals. A heading from the pair alone is near −157°. Inertial estimates disagree by tens of degrees. The height comparisons disagree. Treat the translation as provisional. Independent control is needed to validate north.
- **Shallow ledge.** The 118-view reconstruction estimates 0.372 m per local unit from acceleration, with gravity and gyro orientation. Its translation depends on a square assumed 2.1 m across and a pressure comparison with uncertain camera height. The first translation lacked a direct rock tie. The [second pass](#second-pass-through-both-recordings) adds two shared rock landmarks. Separately triangulating 354 tracks repeated across two passes gave about 0.035 m median and 0.119 m 90th percentile separation with shared poses. This checks local repeatability only.

Four full-sphere playback samples during ascent show two bright quadrilaterals. An independent horizontal-plane fit using the cube faces gives about 5.0–5.1 side lengths of horizontal separation. The native lens estimates also put the separation near five lengths. Varying crop padding and assumed level changes the fitted depth difference, especially across seams. Neither equal sides nor exact dimensions are confirmed. An attempted submerged stair tie disagrees with the provisional fit by several metres. That early comparison alone did not support adding platforms. The additional checks below support two approximate outlines. Additional apparent matches around the missing mid-wall were mainly moving divers, suspended lines and signage. Retain gaps wherever these observations provide no rock detail. The 2024 [grate installer](https://vikingdives.com/the-great-grate-installation-project/) described an entrance around 87 ft. The lowest rock in Edition 9 was near Y = −26.47 m. That agreement alone could not identify the entrance. [Edition 10](#closed-grate) uses the visible metalwork.

### Second pass through both recordings

We revisited both June dives. The first five additional exports use native lens images. Their linked records above identify the intervals, local fits, withheld comparisons and screening. We used submerged views to fit submerged rock. The fifth export added 34 registered morning views. Separate triangulations of 131 tracks disagreed by 0.14 m at the median and 0.40 m at the 90th percentile. Those tracks share a lens model and pose estimates. Dark areas on the opposite wall lacked nearby support. Through-water reflections, moving divers, gear and signs were excluded from the new surfaces.

**Shelf registration.** In the unrotated site coordinates, add (−1.90, −0.40, +1.65) m only to `ledge-v1` and `walls-v3`. This rounded translation brings a notch and a splinter on a second break into alignment. It preserves lengths, orientation and all edges. Checks at three other points favor the adjustment, though the silhouette remains ambiguous. These are comparisons between reconstructions that share images and poses. They do not establish the absolute location of either surface.

| Landmark | Original shelf XYZ in m | Lower fit XYZ in m | Difference before → after in m |
| --- | --- | --- | --- |
| B · notch | 10.392, −9.622, 7.093 | 8.448, −9.947, 8.790 | 2.60 → 0.10 |
| C · splinter | 10.325, −10.424, 7.282 | 8.491, −10.841, 8.935 | 2.50 → 0.07 |
| A · block tip | 8.854, −11.242, 7.009 | 7.497, −11.586, 8.167 | 1.82 → 0.73 |
| D · layer edge | 10.035, −8.995, 7.068 | 8.444, −9.475, 8.617 | 2.27 → 0.33 |
| Plate center | 12.274, −13.161, 8.486 | 10.545, −13.350, 10.265 | 2.49 → 0.30 |

**Additional afternoon observations.** The [numeric derivative](../tools/terrain/returns-v1.glb) uses the full sphere of the stitched afternoon recording. A five-second scan guided denser samples. Rectilinear views from the equiangular cube faces link the early descent to the later ascent. One solution registered 237 of 242 views. A deeper group registered 50. Robust fits to 11 shelf and five lower camera centers put the local solutions in the common frame. They depend on the existing scale. The shelf adjustment is already applied to this derivative.

Four local depth sweeps used 7 × 7 image neighborhoods. Require agreement in three disjoint sets of views, at least four correlations above 0.71 per set, candidate depths within three steps and a nearby tracked feature within 0.62 m on the shelf or 0.75 m deeper down. Exclude nearby prior samples and components with fewer than 36 triangles. Inspect the projected masks and soften differences in lighting between views. The shelf, shoulder, face and slab contribute 1,630, 238, 1,456 and 2,513 faces respectively. Their summed area is 5.60 m². The six new inputs sum to **36,362 rock triangles and 34.28 m²** before allowing for possible overlaps. Raw images, private correspondences and dive profiles are excluded. Reproduction here starts at the reviewed numeric exports.

**Edition 9.** A sixth native lens export adds 32 separate groups of triangles. The local patch searches used 2 cm sampling and 101 offsets across a 2 m interval. Check two groups of six frames and a separate image pair. Require more than 7° of parallax in the check pair and green-channel correlation above 0.775. Keep connected groups of at least 55 triangles. The [fit record](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/110eeabc642130165a62b405a096c823ae82cf8b/walls-v6.json) gives source windows, screening and disagreement. The morning additions span estimated depths of 4.84–7.64 m and sum to 0.96 m² of triangles. The afternoon additions span 17.69–20.63 m and sum to 3.10 m². These areas describe patches in the fit. Overlap and perspective affect how much of the wall they describe. The 28,890 directions in Edition 8 gain 138 in that pass. One additional direction comes from a much smaller native lens patch in the same frame. It spans only about 0.022 m² at roughly 4.44–4.66 m depth. Fit two pairs using both lenses. A separate pair helped select the surface. The median difference along the search direction is 0.028 m. Treat this as internal consistency.

**Edition 10.** Four new pieces use stereo matches between different positions of the camera. The floor rubble comes from the recording that also supplied the grate. The other recording contributes rock below the entry at 6.71–8.19 m, a section of overhang at 10.49–12.15 m and a small layer at 14.67–15.02 m. The first wall patch uses both lenses. The latter two rely on the outer lens. The other dive could not independently confirm those two patches.

For each point require support from at least three image pairs, including two pairs with no shared images. Check the match in reverse and compare local image patches. Triangulate adjacent cells only. Median differences between disjoint pairs are 0.016 m on the rubble and 0.030, 0.028 and 0.040 m on the three wall patches in the order above. The smallest patch has the weakest agreement, with a 90th percentile difference of 0.091 m. Extra wall samples helped select the data. The cameras share a calibration. These are fit checks.

On the same angular grid the three wall additions account for 38, 59 and 11 new directions respectively. The new rubble adds 32 deep samples. The rock immediately beside the grate adds another 15. None come from the metal or its backing.

**Which directions gained rock?** Run `node tools/wall-coverage.cjs`. Sample horizontal rays every 0.5° at 0.10 m height intervals, starting half a step in from each boundary, from the vertical centerline at the plan center. Count a ray once wherever it meets any filmed underwater triangle. This includes sloping floor, misses many horizontal ledges and cannot distinguish multiple rocks along the same ray. A ray may hit rock hidden in a particular view. It excludes historical land, training gear, explanatory fill and the fitted steps. Edition 7 as originally published gave 25,946 hits. The alignment alone moves some rays into and others out of the rock. The comparison below holds the corrected shelf placement fixed. Repeating a surface adds nothing. A change in coverage measures additional directions supported by the recordings. It cannot tell us the fraction of physical wall area mapped or the accuracy of the fit.

| Depth band in m | Rays | Earlier rock after alignment | With new rock | Newly supported |
| --- | ---: | ---: | ---: | ---: |
| 0–5 | 36,000 | 789 | 1,123 | 334 |
| 5–10 | 36,000 | 5,727 | 6,876 | 1,149 |
| 10–15 | 36,000 | 2,371 | 3,113 | 742 |
| 15–20 | 36,000 | 8,835 | 9,049 | 214 |
| 20–26 | 43,200 | 8,881 | 8,976 | 95 |
| Original 0–26 m | 187,200 | 26,603 | 29,137 | 2,534 |
| 26–28 | 14,400 | 22 | 69 | 47 |
| Total | 201,600 | 26,625 | 29,206 | 2,581 |

The extra band keeps the original comparison reproducible. The 29,029 hits from Edition 9 remain in the 0–26 m series. The 22 earlier deep hits now have a separate band.

Turn **Estimated fill** off to see the gaps. Both recordings still leave a substantial portion of the opposite wall and much of the waterline unresolved. Sparse evidence cannot distinguish a hole in the data from an opening in the rock. No interpolated point is used for dive planning.

**Additional references.** A separately supplied 2025 photograph supports the east slab’s projection. The rescue exercise helps identify the V. The second estimate of the deeper training frame’s horizontal location from those clips conflicts with the primary recording and was excluded. Public footage identified with [2025](https://www.youtube.com/watch?v=jiogkxUmyV8&t=68s) and [June 2026](https://www.youtube.com/watch?v=EB6SeCJHkEs&t=237s) offers context for ledges and a fixed marker. Its date labels and viewpoints provide no independent position control. No public video, stills, personal log or playback service is part of the site.

### Closed grate

The grate marks the deepest part of the spring described by the diver. The cave is closed to entry. **Spring guide → Grate** looks at the metal from open water. The dashed locator in the opening cut can cross nearer rock. Tap **Show grate** to move the same camera into a position where the solid marker points to a visible strip. **Floor** follows the camera down to nearby rock. Both are in the original basin, on the retained side of the cut. No interior, dive route or clearance is represented.

**What is supported?** Both recordings and both lenses were screened. The outward lens of one recording supported this fit. The 79 registered views share 14 camera centers with the earlier floor reconstruction. The root mean square difference at those centers was 0.0184 m. This is an internal alignment check. The [historic installation account](https://vikingdives.com/the-great-grate-installation-project/) provides context. It does not locate the current metalwork.

- **Metal.** In four approach views, 32 line observations support four roughly parallel runs with a pitch near 0.257 m, tilted about 13° from horizontal. Ten visible segments include a short L and two ties. A gap between segments can be an obstruction or a shadow. Leave unobserved ends unresolved. Apparent widths range from 0.040 to 0.055 m with about 0.015 m uncertainty. The 0.035 m thickness is an illustration.
- **Checks from other angles.** Compare projections at a lens width of 1,000 pixels. For 24 line observations from three return images withheld from fitting, the nearest-line error had a median of 3.55 pixels and a 90th percentile of 6.20. Parallel strips can hide a shift along their length. An additional 18 junctions across five return views gave a median of 4.31 pixels and a worst difference of 11.57. Shifting the model one pitch in either direction across the bars raised the median to 39.4–40.0 pixels. Shifting along the bars gave 37.4–44.0 pixels. All use the same pose and lens calibration. No independent scale or absolute depth follows from these checks.
- **Rock.** The [apron observations](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/ede79a776a1604e32f23f4fcb795806befdd3eda/grate-apron-v1.json) cover 16 separate groups and about 0.64 m² of triangles. Each track has at least six observations and over 10° of parallax. Each face needs three common views and edges shorter than 0.145 m. The smallest distance from these vertices to a fitted strip centerline is 0.089 m. The nearest vertex on the Edition 9 floor was 1.61 m away from this group. These distances cannot establish physical contact. Keep all breaks.
- **Drawing.** A raised piece overlaps the visible strips. Its silhouette, far corner and material are uncertain. Six comparisons at the tip gave a median difference of 7.32 pixels. An opaque striped backing closes the illustration even with **Estimated fill** off. Its perimeter carries a drawing of broken rock. The mottled green and light blue metal and dark ties take their colors from the recording. Keep these drawings out of rock measurements.

**How much of the gap is visible?** The [rubble](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/floor-rubble-v1.json) between the prior floor and the rock beside the grate contributes 33 groups of triangles covering about 1.85 m² at model scale. The largest gap in the closest chain of groups is 0.118 m. To reproduce it, run `node tools/floor-gaps.cjs`. Group rubble faces by shared edges. Treat the older floor as one endpoint and the earlier apron as the other. Use the closest pair of vertices between each pair of groups. Add those distances in ascending order until the endpoints connect. This measures sampling gaps inside a single fit. No edge is drawn between groups. A 12 cm gap in the chain says nothing about survey accuracy, the width of a passage or coverage elsewhere on the floor.

**One coordinate system.** Append the rock once at its supplied position. The [hardware export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/a67bb131223e3b9f0c578ae4353427951abb50d2/grate-v1.glb) includes an identical fourth mesh. Check its arrays and omit the duplicate. The first 166,577 terrain vertices retain their Edition 9 positions. The first 179,761 vertices and 284,645 faces in this build are terrain. Next come the earlier training frames and floats, followed by the strips, backing and raised piece. Display coordinates use (Z, Y, −X). The marker interpolates the top of a strip in the same mesh as the floor.

The fitted metal at the marker lies about 27.3 m below the provisional waterline. The deepest observed rock in this model is near Y = −27.25 m. The slider ends on a representative sample near Y = −26.89 m. Its readout is the focus of the view. These numbers cannot establish the depth of a dive. The lined surface near the grate uses the exterior rock and 130 sparse control points. It is a conservative envelope in a plane perpendicular to the line from the center of the basin to the grate. Reject a whole group of controls only when even its furthest point at the nearest possible distance cannot change the result. The checked positions and triangles match an exhaustive point search. Sample 11 points along each visible segment to check that the illustration stays behind the metal as seen from the exterior. Neither the control points nor this drawing add triangles to the rock coverage.

### Entry landmarks

The [Spring guide](../explore/places.js) uses the same 3D frame for three nearby features. The stair landing is a shallow concrete strip. The V is natural rock below and in front of the stairs. The east entry is a separate dry slab. The diver describes standing on the shallow strip to finish gearing up and check a buddy, and using the dry slab for giant strides and back rolls. These observations describe past use. Ask the site about present access. Hiding **Estimated fill** removes both illustrated concrete surfaces and the drawn connecting wall.

**Steps and shallow landing.** The diver reports water about waist deep. Two views near the waterline show the edge. Extrapolate the last fitted riser once, by (−0.005, −0.178, −0.003) m in site axes. The result varies from about −1.24 to −1.27 m Y across the landing. On that plane the two edge fits are Z = 1.472 − 0.036 X and Z = 1.460 − 0.011 X. The drawing uses their mean between roughly X −4 and +1 m. Width varies with the stair recess and bank. Expect a few tenths of a metre of uncertainty nearby and more toward the unverified far end. The thickness and connection beneath the stairs are illustrative.

**The V.** A rescue exercise shows the rock in relation to the entry. A separate solution registered 1,129 of 1,311 tracks from 154 views using common rock details and a scale of about 0.445 m per local unit. A comparison away from the contact area found a median distance of 0.049 m and a 90th percentile of 0.097 m to existing vertices over 691 tracks. Varying the fit can move these points by roughly 0.2 m. The comparisons share controls. Select rock observed at least five times, with two or more masked sightings, parallax at least 6°, mean reprojection error at most 1.15 pixels and alternate solutions within 0.035 m. Millimetre rounding and removal of duplicates leave 97 additional points. They guide the hatched backing only.

The V view targets existing vertex 115,822. A local projection along display vector (1, 0.61, −0.43) keeps the backing behind the overhanging edge. Subdivide shared edges once on both sides of a split. At the phone viewpoint the median gap behind 1,144 vertices within 1 m of the target fell from 0.61 m to about 0.12 m. The [checks](../tests/blue-hole-entry.test.cjs) test this view, surface continuity and stair intersections. They cannot validate the global placement.

**East entry.** Both June 2026 recordings show a clear break in the masonry and projecting slab. A 2025 side view also shows the projection. A single level rectangle fits 52 observations from 12 morning and eight afternoon views. Median reprojection residual was 0.30°, with 90th percentile 0.52°. A separate morning comparison of 15 rays gave a median of 1.46°. The front edge runs from (−5.75, +0.77, 6.57) to (−5.37, +0.77, 5.47) m in site coordinates. Use approximately 1.16 m across, 1.28 m front to back and 0.14 m thick. A separate stitched-video estimate puts the front center about 0.6 m away. Allow several tenths of a metre of local plan uncertainty and roughly 0.2 m vertically. The rear edges are less certain.

Nine upper features, ten points on the exposed lower face and a weak rear pick by the slab inform the curve from the stairs. Fit the drawn wall to these sightings. Do not interpret the low points as the height of a toe or standing surface. The cap thickness, wall behind the slab and relationship to the historical ground are estimates. A patch of 2016 relief projects as much as 0.47 m through the illustration near the lower face. One stone or rock sighting sits close to that patch and about 0.25 m from the drawn curve. Retain the older observation pending a direct check. The weak rear point says little about the water-facing edge. [Assembly checks](../tests/blue-hole-entry.test.cjs) keep the free edge above water, the rear embedded in the illustrated bank and the whole slab on the retained side of the cut.

**Other wall controls.** Additional native lens checks produced 14 isolated rock tracks. Five to 103 distinct times per track give 8.8° to 24.3° of parallax. Mean fit errors span 0.44 to 0.83 pixels. A comparison in another view uses a patch on the green channel. Shared camera poses limit the independence of that comparison. Six well-registered tracks constrain unfilled angular cells beside the entry and deeper on the opposite side. The influence fades within two grid intervals. Each radius changes by at most 0.8 m. Leave five tracks in cells already constrained by filmed rock and three on weaker registrations out of the correction. Two of the five lie more than 2 m behind clusters of recorded rock within 10 cm of the test rays. One ray passes between triangles. A bright rectangle on the far side also gives six checks of known open water in front of it. It supplies no rock or outer limit. None of these constraints changes the triangle counts or directional results above.

### Training frames

The two hanging squares give a sense of how much water lies above the floor. The [local visitor guide](https://visitsantarosanm.com/things-do/water-sports-activities/) identifies two training platforms and a separate boat simulator. The [model builder](../tools/build-model.py) draws the two square outlines seen in June 2026, with four floats above each. It leaves out any deck, boat, anchors and people. Fine lines in Explore illustrate the likely corner associations. They do not establish the path of a suspension line.

**Working depths.** The owner reports stable positions since 2025 and nominal depths of 20 and 25 feet of fresh water. The 2026 observations place the red frame shallower. By convention place the drawn frame centerlines at 6.096 and 7.620 m below the model waterline. These are exact conversions of rounded inputs. The location of a standing surface relative to the frame is unresolved. This change raised the two centerlines by 0.304 and 0.680 m without moving any float or changing horizontal coordinates.

| Group | Center X, Y, Z in model metres | Side | Edge direction from +Z toward +X | Central cut |
| --- | --- | --- | --- | --- |
| Red floats | −1.19, −6.096, 11.05 | 2 m | 42° | Cuts two edges and retains three corner centers |
| White floats | 5.68, −7.620, 18.71 | 2 m | 18° | Entirely on the removed side |

**What supports the estimates.** In the afternoon recording ten horizontal bearings to each submerged outline from registered surface cameras gave the two plan centers above. With a nominal radial half-field of 102° the median absolute bearing errors were 1.73° and 1.42°. Refraction makes heights from the surface unreliable. A separate seven-bearing fit to the white floats gave X 6.24, Z 18.81 m. Sweeping the assumed half-field from 95° to 104° gave endpoints (6.06, 19.22) and (6.28, 18.70). The float center can differ from the frame center.

Below water, two passes gave center spacings of 5.0–5.1 and 5.21–5.29 side lengths. Dividing the estimated 10.29 m separation by these ratios suggests sides near 2 m. In the later pass the white frame appeared lower by about 0.87–1.03 sides. Estimates from frame corners to surface floats were 3.13–3.21 sides for red and 4.15–4.18 for white. These supported the earlier estimates of 6.4 and 8.3 m if the outlines are level, equal squares with vertical connections. Orientation is representative of the later pass. The frames can turn. The 8 cm tube diameter, 42 cm float diameter and 3.5 cm float center height are drawing choices.

**Check on other observations.** Before comparing the proposed centers with additional footage, set an illustrative allowance of 1.5 m horizontally and vertically. Use at least two matching corners at two or more times per frame. Reject a corner association when the transverse miss reaches a quarter side. These checks assess whether an estimate is useful for scale. They cannot establish survey accuracy.

- From surface views, fit camera position and heading to the two entry corners, a building corner and an upper masonry seam. Intersect bearings to the middle of each float group. With 12 red and 15 white observations this puts the groups near (−1.12, 11.21) and (6.32, 18.91) in X,Z. Three additional early views with an obscured red group move the red fit to (−0.64, 11.92). Varying the projected half-face from 233 to 240 pixels and omitting one observation at a time leaves plan differences up to 1.35 m from the modeled centers. These bearings reuse the scene and reference geometry. They provide no independent grid tie.
- For an underwater check, use different intervals from the earlier timing fit. For each 480-pixel cube face use the tangent of (pixel − 239.5) × π / (4 × 237) on each axis and orient the six rays in one frame. Project the four corners onto a horizontal plane, fit a square by rotation, translation and uniform scale, then match the floats to corners using both lateral error and a common surface height. A nearest-bearing choice alone gave an implausible white depth near 11 m, with incompatible surface heights. Reject one red sample with a transverse miss of 0.42 sides. The remaining eight red and three white estimates gave drops of 6.4–7.1 and 8.2–8.4 m.
- Repeating with half-faces of 233, 237 and 240 pixels and pitch and roll of −2°, 0° and +2° gave median drops across the retained times of 6.15–6.90 and 7.96–8.80 m. Some individual variants miss the corner tolerance. Inferred sides from individual views span 1.65–2.29 m across those assumptions, including the rejected sample. These remain checks of optical consistency only.

Positions from the fitted lower reconstruction differ in height by about 0.9 m between frames, compared with 1.9 m in the earlier video estimate and about 1.5 m in the present drawing. Those positions informed its placement and cannot validate it. Shared assumptions, motion, stitching, unknown camera attitude and the disputed vertical separation leave absolute locations uncertain by metres. In this model one red corner sits just 5 cm inside the section and two float spheres meet the plane. A small change in the fit would change the visible corners. Keep [BH-009](engineering/VERIFICATION.md#verification-cases) open pending independent dated controls.

### Descent line

The diver reports following a line on the way down and back up. A single red buoy appears in both recordings, separate from the two groups above the training frames. Four morning and eight afternoon observations gave site plan fits of (5.77, 11.66) and (5.76, 11.52) m. The drawing uses (5.75, 11.53) m with a diameter of 0.45 m. The two fits share controls. They do not constrain movement over time.

| Position | Bar center X, Y, Z in m | Drawn width | Heading from +X toward +Z | Rise and drop to junctions |
| --- | --- | --- | --- | --- |
| Upper | 5.43, −5.24, 12.01 | 0.93 m | 89° | 0.78 and 0.77 m |
| Middle | 4.91, −11.01, 10.60 | 0.93 m | 128° | 0.77 and 0.78 m |
| Lower | 4.86, −17.04, 10.81 | 0.87 m | 156° | 0.70 and 0.67 m |

Draw two sloping cords above each bar and two below. The bars and line can swing. A second upper-bar solution turned by nearly 90°, and a later shallow position differed by over 2 m. The illustrated rope connects successive sightings with straight segments. Its lower end near (5.04, −22.22, 10.87) m is the midpoint of two apparent contacts with a rock slab. The estimated fill can cover the last few tenths of a metre. Freeboard, cord thickness, precise terminal fittings and connections are unresolved. The drawing supplies no attachment point or route for a dive. The central cut removes the buoy and the upper bar. All three remain in the intact model.

### Section and drawing conventions

The [plan trace](../explore/model.js) approximates the surface opening from 2016 returns, [USDA NAIP aerial context](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip) from 2022-06-04 (tile `m_3410403_se_13_060_20220604_20221012`, [federal imagery service](https://imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP_plus/ImageServer), item 376519) and 2026 entry controls. The trace stores grid offsets from (529840, 3866490) and a fitted recess in site coordinates. No aerial photograph is distributed. The older outline predates a reported 2024 wall change. The area centroid is approximately (X 3.664, Z 11.175) m. Keep that reference centroid fixed to compare sections and directional coverage. The refined bank in the illustrated outline changes the plan centroid to approximately (3.613, 11.171) m. The section is within 5 mm of that second center along Z. Neither centroid establishes a surveyed center.

**A later aerial check.** The 30 cm [USDA NAIP tile of May 8, 2024](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/nm_m_3410403_ne_13_030_20240508) (`m_3410403_ne_13_030_20240508`, EPSG 26913, [item 115696](https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/115696)) also predates the [reported wall change](https://www.route66news.com/2024/08/22/blue-hole-in-santa-rosa-to-reopen-on-aug-30-for-scuba-and-free-diving/). In the same offset convention, crop to E −24 through +10, N −15 through +20 m. For each threshold from 75 through 110 in steps of 5, keep the largest four-connected area with near-infrared values below that threshold and fill its internal holes. Compare with the fixed outline at pixel centers without fitting a translation. Intersection divided by union is 0.908–0.919. Including 60, 65 and 70 lowers the minimum to about 0.82. Shadows and mixed pixels at the steps can change the mask. This checks the general opening shape only.

Apparent red and white groups in that aerial image project to site (X,Z) near (−0.6, 11.4) and (10.1, 18.4) m. The separate 2026 white float fit differs by about 4 m. Registration and feature identification are uncertain. Do not infer when equipment moved or force the current positions to match an older image.

The cut is vertical through Z = 11.175 m, parallel to the entry axis. It retains the entry and lowest observed area. The renderer turns all positions and the opening together by a quarter turn, (X, Y, Z) to (Z, Y, −X). A single plane cuts the land, stairs, water, equipment and rock. The 19.5 m display radius crops land in the section. The intact view extends the illustration with a [local height grid](../explore/ground.js), paths, trees and shade structures. An original drawing uses the 2024 aerial context for approximate layout. It does not depict current facilities or access. Rebuild the optional surrounding relief with `python3 tools/build-context.py tile.laz /fresh/folder/ground.js`, using the 2016 tile and the Python packages for the [historical ground](#rebuild-the-historical-land-study) plus SciPy. Compare with the tracked grid. At 2 m spacing take the median of nine nearby ground heights, rounded to 0.1 m. Leave a gap when the ninth sample is over 9 m away. No images or tiles load at runtime. Gold lines show the 1,368 visible-range intersections before occlusion, including 1,323 underwater triangle segments. The remaining patches are off the section plane. Of the underwater segments, 126 come from the high rock face. The equipment contributes none. The first six additions contribute 45 underwater segments and the latest two faces contribute 94. A cross section in the perpendicular direction intersects fewer underwater triangles. These counts cannot establish continuous coverage.

Hatching marks a guide. Use 96 directions around the center at Y = −9 m and 36 angular intervals between the opening and the downward ray. Estimate a radius from the median in cells with four or more observations. Relax missing values between those anchors, the lip and a central floor estimate. At the opposite overhang, nine stone tracks from 47 observations in 18 above-water views suggest that the wall near the water sits about 3 m farther out than the top edge. Use that observation for the first illustrated row near 26–34° in display X,Z, then taper back over three rows. There is no evidence here for the depth of the recess. Where the ground survey has holes, a separate striped underlay interpolates eight nearby ground heights. The brown cross section is a diagram behind the observed rock. These additions can cross real surfaces. They contribute no vertices to the GLB, depth controls or measurements. They depict neither mapped rock contacts nor known passage shapes.

### Rebuild the published GLB

Use Git, Python 3 with the standard library and Node.js 24. The `returns-v1` input is tracked beside the builder in `tools/terrain`. The [builder](../tools/build-model.py) verifies every input digest and emits one binary with opaque colors. The [tests](../tests/blue-hole-model.test.cjs) compare each joined position, local face and color against registered array digests after applying the documented two-part translation. They also check each of the original eight surfaces against the review transfers. Maximum component differences were below 0.0014 m for quantized video positions and 0.000003 m for the ground. This checks transfer precision only.

```sh
set -eu
out=$(mktemp -d)
git fetch --no-tags origin terrain-exchange
for part in unified-v1 high-rock-v1 ledge-v1 patches-v1 walls-v1 walls-v2 walls-v3 walls-v4 walls-v5 walls-v6 walls-v7
do
  git show "11fbc9165642602889590463d6efaa322fcbfa21:$part.glb" > "$out/$part.glb"
done
git show ede79a776a1604e32f23f4fcb795806befdd3eda:grate-apron-v1.glb > "$out/grate-apron-v1.glb"
git show a67bb131223e3b9f0c578ae4353427951abb50d2:grate-v1.glb > "$out/grate-v1.glb"
for part in floor-rubble-v1 wall-entry-v1 wall-overhang-v1 wall-stratum-v1
do
  git show "92818fc909ba38928f8caa927ffe459cfc59c9ee:$part.glb" > "$out/$part.glb"
done
python3 tools/build-model.py "$out" "$out/blue-hole.glb"
cmp "$out/blue-hole.glb" explore/blue-hole.glb
git show 2b7d60c4f1378e6da6703a34c68be33d551a1a72:upper-wall-v1.zlib.b64 > "$out/upper"
python3 tools/build-floor.py --layer upper "$out/upper" "$out/upper-wall.json"
cmp "$out/upper-wall.json" explore/upper-wall.json
node --test tests/blue-hole*.test.cjs
```

Expected output is 6,327,500 bytes, SHA-256 `a7d35bfda139b30da3f329aaab1aa376e714ed7e10b203600ce33dfde48db955`. Verify the static package with the [browser replay](../tests/qa-browser/blue-hole/QA_PLAN.md). Keep the pinned exports on the exchange branch.

## Historical local studies

The following records preserve the separate pilot studies and their original controls for regression. They are not additional public destinations.


| View | Evidence | Vertices | Triangles | Use and limit |
| --- | --- | ---: | ---: | --- |
| Land survey | USGS airborne lidar, 2016-10-05 | 3,304 | 6,246 | Historical land elevations and grid distances in metres. The opening includes missing data. |
| Floor + wall | Both videos, June 2026 | 85,110 | 135,678 | Combined floor and rising rock in three layers. Counts include Dive floor. |
| Dive floor | Afternoon video, June 2026 | 24,595 | 42,963 | Open rock surfaces in the bottom study frame. Heights uncertain. |
| Bottom points | Afternoon video, June 2026 | 2,021 | — | Screened sample of matched points. Rocks adds two surfaces for comparison. |
| Rock ledges | Afternoon video, June 2026 | 10,269 | 17,830 | Underwater fragment |
| Rocky slope | Afternoon video, June 2026 | 11,587 | 20,575 | Underwater fragment near a rectangular block |
| Morning wall | Morning video, June 2026 | 7,123 | 12,025 | Underwater fragment with possible stretching near edges |
| Rim overview | Both videos, June 2026 | 3,453 | 5,847 | Trial placement of stonework, steps and outcrop. Counts repeat those individual models. |
| Outcrop | Afternoon video, June 2026 | 1,949 | 3,295 | Above water |
| Stonework | Morning video, June 2026 | 1,482 | 2,532 | Above water near entry |
| Stairs | Morning video, June 2026 | 22 | 20 | Fitted portion from wall toward center rail. Illustrative color. |
| Basin size | [June 1999 assessment, p. 22](https://www.env.nm.gov/wp-content/uploads/sites/25/2019/10/LakeWaterQualityAssessments2001.pdf#page=22) | — | — | Rings compare two approximate widths and a depth. They cannot place any fragment. |

The original video fragments come from corresponding features in overlapping frames, with adjusted vertex colors sampled from the visible material. X points right in the reference image, Y up and Z toward the camera. Each has its own arbitrary unit before any trial placement. No common gravity or north is assumed. Discarded or inconsistent observations leave holes. The static payload excludes the original recordings, people, audio and personal records.

The stair fit uses six visible edges from three frames, assumes five equal rises with a run of 1.8 rise units, and spans 6.2 such units across the visible section. X points toward the center rail, Y up and negative Z uphill. In a fourth frame the largest of eight upper-edge discrepancies was 3.52 pixels in a 560-pixel image. This checks image alignment only. Actual step dimensions, the full width and any extension are unknown.

## Rebuild the historical land study

The [USGS 3DEP program](https://www.usgs.gov/3d-elevation-program) makes elevation products available without use restrictions. Use [tile 13SEU295655](https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/NM_North_Central_FEMA_R6_Lidar_2016_D17/NM_NorthCentral_B4_2016/LAZ/USGS_LPC_NM_North_Central_FEMA_R6_Lidar_2016_D17_13SEU295655.laz) from the New Mexico North Central project. Its digest is pinned in the [importer](../tools/build-land.py). The returns in this crop date to 2016-10-05 by adjusted GPS time. Catalog and file creation dates are later. The study predates the [reported 2024 wall collapse](https://www.route66news.com/2024/08/22/blue-hole-in-santa-rosa-to-reopen-on-aug-30-for-scuba-and-free-diving/).

Use an isolated Python 3.12 environment with laspy 2.6.1, lazrs 0.7.0, numpy 2.3.5, pyproj 3.7.2 and scipy 1.16.3. The web viewer never loads these packages or requests the source tile.

```sh
out=$(mktemp -d)
python3 tools/build-land.py /path/to/13SEU295655.laz "$out/land.json"
cmp "$out/land.json" explore/land.json
node --test tests/blue-hole.test.cjs
```

1. Use NAD83(2011) UTM zone 13N (EPSG 6342) and NAVD88 height (EPSG 5703, Geoid12B). Subtract the chosen reference point of 529836 m east, 3866491 m north and 1400 m elevation. It is a crop origin, unrelated to the definition of a central section.
2. Class 2 includes an almost level cluster around 1401.5 m across the pool. Ground classification alone would produce a false floor. Keep non-withheld class 2 returns at or above 1401.70 m within 29 m of the origin. This conservative mask removes some low land along with likely water returns.
3. Triangulate in plan. Drop faces with a horizontal edge longer than 2.2 m or a height change over 1.4 m along any edge. This leaves gaps at abrupt changes. The edges of the mesh do not trace the actual shoreline.
4. Store east, height and negative north in metres. A single reversible translation and scale fits the mesh and gold key to the screen. The key is 10 grid metres long. Its arrow indicates grid north. Intersect existing triangles with whole-metre elevation planes for contours. The interval and point quantization are unrelated to survey accuracy.

An independent cross-check matched all 3,304 vertices to their source coordinates and checked upward triangle winding. The retained elevations run from 1401.70 to 1408.10 m. No depth is derived from these elevations. A separate plan comparison checks an estimated scale for the rim. This view contains historical terrain alone.

## Floor and wall

**Floor + wall** in the local study collects three layers of the same partial underwater reconstruction. The morning and afternoon passes overlap on rock. The [combined export](#one-model-in-metres) adds higher observations and a provisional rim tie. Gaps and overlaps remain.

| Layer | Vertices | Triangles | Groups sharing edges | Support |
| --- | ---: | ---: | ---: | --- |
| [Original floor](#dive-floor) | 24,595 | 42,963 | 13 | Afternoon floor study |
| [Rising rock](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/6cfdb5a161d58b63e602a1b41b53779700728160/wall-add-v1.json) | 48,038 | 73,520 | 492 | 309 afternoon camera positions including 264 held fixed |
| [Morning rock](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/8cefd39f34c14178cd662d95834b3041590010df/cross-wall-v1.json) | 12,477 | 19,195 | 133 | 140 morning and 15 more afternoon views registered to the 309 |

The extensions use paired depth estimates, nearby tracked features, edge limits and a minimum of 40 triangles per group. Colors come from video. The morning and afternoon views each support triangulation of 73 shared features with more than four degrees of parallax. The median positional difference was 0.053 local units and the 90th percentile was 0.167. Both use the joint camera solution. This comparison tests consistency inside that solution.

Keep separate 16-bit index lists. Apply the same scale and translation to all three layers. The combined bounds in BHFLOOR are (−6.084, −2.037, −3.816) to (8.999, 7.840, 8.700). Positive Y estimates up. At 35% the cut crosses 150, 40 and 172 triangles respectively. At 50% it misses the morning patch. Vertical and downward-facing triangles occur in the added rock. Do not apply the floor-only upward winding check to them.

### Underwater scale estimate

The **30 m** figure describes the span of the available positions along local X, the axis of the slider. The initial floor alone spans roughly **20 m** on that axis. The span of recovered data cannot establish the diameter, center or maximum depth of the basin.

- Camera motion gave an estimate of 1.97 m per unit for the afternoon study. Of 228 overlapping six-second windows, 204 survived screening. The middle 80% ranged from 1.70 to 2.14 m per unit. Four- and eight-second fits gave 1.95 and 1.98. The morning motion estimate was about 10% larger. Keep the shared fit intact.
- A separate scale check is sensitive to [time alignment](engineering/CONSTRAINTS.md#checking-timing) and changing separation between instruments. Both scale checks depend on the same reconstructed trajectory.
- For the information panel, multiply the local X span by about 2 m per unit and round to the nearest five metres. Leave absolute depths and bearings unspecified. A single reference image, a common frame or many overlapping windows cannot provide independent survey accuracy.

### Reproduce the additional meshes

With both exchange commits available, decode the checked packets in a new directory outside the checkout. [The same importer](../tools/build-floor.py) verifies exact input sizes and digests and limits decompression. Each decoded document contains only positions, local triangle indices and RGB bytes.

```sh
out=$(mktemp -d)
git show 6cfdb5a161d58b63e602a1b41b53779700728160:wall-add-v1.zlib.b64 > "$out/wall"
python3 tools/build-floor.py --layer wall "$out/wall" "$out/rising-rock.json"
cmp "$out/rising-rock.json" explore/rising-rock.json
git show 8cefd39f34c14178cd662d95834b3041590010df:cross-wall-v1.zlib.b64 > "$out/cross"
python3 tools/build-floor.py --layer cross "$out/cross" "$out/cross-wall.json"
cmp "$out/cross-wall.json" explore/cross-wall.json
node --test tests/blue-hole.test.cjs
```

## Rim overview

**Rim overview** is the original two-shore trial. The camera moves from **Overview** to **Entry** or **Outcrop** without stretching the pieces. The gold steps are a fit. No geometry fills the interval between steps and wall or between shores. The horizontal separation of the stonework and outcrop patch centers is roughly **25 m**. The centers depend on which faces were reconstructed. This estimate cannot establish the pool diameter, depth, a shoreline or a route.

### How the pieces fit

The [two-shore registration](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/d6cfbbd5c24786df371e7f5ea967237c0c9c106f/shore-v1.json) uses both recordings from June 2026. Eight shared landmarks include two entry corners, two concrete projections, two signposts and two features on the visitor center. For 78 image observations at 1600 × 1000, the median reprojection error was 1.07 pixels and the 90th percentile was 3.04. Omitting pairs of landmarks moved the outcrop origin by up to 0.1924 opening widths. These checks test stability within the image fit.

The [stair placement](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/d6cfbbd5c24786df371e7f5ea967237c0c9c106f/shore-stairs-v1.json) adds only the fitted lower section. Two split-level frames locate the visible edges relative to the masonry. Ten endpoint checks in five other frames differ by a median 4.90 pixels at 560 × 560. The frames share camera and refraction uncertainties. The rail, upper stairs and other side remain outside the model.

The local frame BHSHORE1 starts at the top left entry corner facing the stairs from the water. X runs toward the right corner, Y estimates up and Z points toward the pool. One unit is the nominal opening between the wall corners. In [terrain.js](../explore/terrain.js), apply each row of M to the raw XYZ column and add T. Apply one approximate scale of 2.4 metres per opening to all three. The horizontal distance between the two stone surface centroids is 10.245 opening widths. The [numeric tests](../tests/blue-hole.test.cjs) check transformed reference vertices, orientation and area-weighted centers. The shore and bottom have different origins, units and orientation.

### Scale check

Use the [2016 source tile](#rebuild-the-historical-land-study) including above-ground returns. Treat features as approximate matches across a ten-year gap. Below, E and N are metres relative to 529840 east and 3866490 north in NAD83(2011) UTM zone 13N. The terrain mesh uses a different origin. These rounded picks estimate positions from sparse samples.

| Feature | Video X | Video Z | Lidar E | Lidar N | Plan residual |
| --- | ---: | ---: | ---: | ---: | ---: |
| Left entry corner | −0.0034 | −0.0338 | −3.65 | −8.75 | 0.68 m |
| High tip of building wall | 17.7208 | −7.2802 | −47.85 | −18.45 | 0.26 m |
| Upper seam on curved masonry | 0.382 | 10.838 | −0.45 | 17.42 | 0.27 m |
| End of masonry beside narrow stairs | −0.454 | 9.988 | 0.71 | 16.05 | 0.79 m |

Fit E = −aX + bZ + e and N = bX + aZ + n by equal-weight least squares. The scale √(a² + b²) is 2.381 m per opening. The plan root mean square residual is 0.55 m. With one point omitted the predicted position of that point misses by 0.46–2.16 m. The right main eave, held out at X = 12.988 and Z = −6.893, projects about 0.58 m from a nearby high return. The roof apex differs from a candidate return by about 2.3 m. Heights differ by as much as 0.8 m against selected controls using a level frame at the entry. No water datum follows.

A separate motion calculation tracked fixed masonry, matched rotation to the camera gyroscope and integrated acceleration in the reconstruction frame. Six-second intervals allowed for initial position, velocity and a gravity term. After rejecting weak or inconsistent motion, 427 overlapping morning windows gave 2.378 m per opening and 519 afternoon windows gave 2.439 m. Middle 80% spans were 2.23–2.52 m and 2.23–2.54 m respectively. The two methods were compared after estimating their scales separately. They share image geometry. Window spread and residuals cannot establish survey accuracy.

## Next tests for 1:1 reconstruction

Seek additional independent controls around the rim and at different heights. Check for changes since acquisition. Fit a uniform scale, orientation and position with redundant observations and reserve separate landmarks to measure residuals. Test repeated underwater passes for consistent parallax before combining them. Include [time and position uncertainty](engineering/CONSTRAINTS.md#checking-timing) in the motion comparison. Retain local models if a fit fails.

Acceptance of [BH-005](engineering/VERIFICATION.md#verification-cases) also requires independent, dated checks at the rim, walls and floor. The 2016 survey cannot supply those checks for a 2026 basin. Keep unobserved surfaces, independent checks of platform positions and geological interpretations open.

## Bottom alignment trial

**Bottom points** starts with individual observations. The 264-view reconstruction originally contained 32,028 points. The public subset of 2,021 excludes poorly supported regions and potential equipment, people and props. A second screening removed 49 points near lines and a chest before publication. Disconnected groups at the restricted boundary remain excluded. Dot colors encode relative height within this fit.

The first camera model gave incompatible motion scales. Fitting focal length and radial distortion improved agreement. Reconstructing from 127 views recovered the broad horizontal arrangement, but reversed the relative height of the two areas. Both trials reuse footage. Neither provides independent survey control. The local Y axis is approximately up. X follows the horizontal component of image right in the ledge reference. Z completes the right-handed frame. There is no established north or depth datum.

**Rocks** uses two separate similarity transforms in [terrain.js](../explore/terrain.js). Recover each original vertex from its individual viewer coordinates. Multiply the column vector by the three matrix rows, add the translation and apply the point frame’s display transform. The labels mark estimates of the two area-weighted centers. The two original triangle sets remain separate. **Slice** hides both surfaces and selects a band spanning 16% of the local X range. It does not close gaps. An empty band has no selected observations.

Checks cover non-coplanar samples, vertex means, boundary inclusion, empty bands, invalid inputs, late responses, failed surface loads and retry. These establish rendering consistency only. The sparse view has no physical distance or depth labels.

### Dive floor

The original **Dive floor** study shows a denser reconstruction using overlapping video observations. Two fingers pan or zoom. With the canvas focused, Shift and the arrow keys pan, the arrow keys rotate, plus and minus zoom, and Home resets. On touchscreens, use the circular reset arrow to find the floor again.

The surface reconstruction retains supported rock samples and rejects steep or long connections in horizontal triangulation. It can miss vertical walls and overhangs. There are 13 patches when triangles must share an edge, or 11 groups if a single touching vertex counts. The slope marker is an approximate landmark and can fall in a gap. Point and floor views use the same estimated axes with individual display framing.

The [screened geometry packet](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/2d43966e9ef84df67df32bfd4fd48961620248cd/floor-v1.zlib.b64) contains local coordinates in thousandths of an arbitrary unit, zero-based indices and adjusted RGB565 colors. The [decoder](../tools/build-floor.py) verifies the packet and reads those three arrays in little-endian order. From a repository containing the exchange commit, check it without merging the exchange branch.

```sh
out=$(mktemp -d)
git show 2d43966e9ef84df67df32bfd4fd48961620248cd:floor-v1.zlib.b64 > "$out/packet"
python3 tools/build-floor.py "$out/packet" "$out/floor.json"
cmp "$out/floor.json" explore/floor.json
node --test tests/blue-hole.test.cjs
```

The decoded faces all point up. The maximum edge is under 0.104 local units. Of 2,021 screened points, 1,822 were within 0.1 local units of a mesh vertex. Both products share observations and calibration. Agreement checks the transfer and approximate local placement only. Neither product establishes current bathymetry.

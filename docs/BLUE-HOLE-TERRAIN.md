# Blue Hole · Terrain evidence

[Open Explore](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=8). Turn off Cutaway to restore the other half of the site. The same rock stays in place. Earlier individual studies are retained as [local fixtures](../tests/qa-browser/blue-hole/QA_PLAN.md).

## One model in metres

The [model](../explore/blue-hole.glb) contains one glTF primitive with **156,195 vertices and 248,488 triangles**. One unit represents one metre horizontally and vertically. Distinct patches retain their original edges, gaps, overhangs, colors and relative sizes within each reconstruction. Source coordinates are physically scaled estimates. Position can be wrong by several metres. No current survey establishes 1:1 accuracy, a maximum dive depth or safe navigation.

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
| [Estimated training frames and floats](#training-frames) | 784 | 1,536 | Two square outlines and eight floats based on the afternoon recording |

The [initial combined export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/43617fa748c07060474ed2541366318ec574844b/unified-v1.json) includes the first four rows. The next three arrive in that same metric frame. Add 100,422, 105,214 and 124,081 respectively to their triangle indices. Use 32-bit indices. The three added rock patches contain no unused vertices. The longest edge in each is under 0.238 m, 0.135 m and 0.135 m respectively. Their minimum group sizes are 40 faces. Those checks describe the exported topology.

### Placement and controls

The GLB is right-handed. X goes across the entry opening toward the right corner as seen from the water, Y goes up, Z points into the pool. X and Z are approximately west and north, with a rotation of roughly 9° against the projected grid. The plan origin is the upper left entry corner. Y = 0 is the estimated waterline. The 2016 reference height is 1401.564 m NAVD88. It does not establish the 2026 level.

- **Ground.** Let E and N be the NAD83(2011) UTM 13N offsets in metres from (529836.33, 3866482.01). Then X = −0.98811789 E + 0.15369789 N and Z = 0.15369789 E + 0.98811789 N. Subtract 1401.564 from orthometric height for Y.
- **Entry and outcrop.** Apply the [rim transforms](#how-the-pieces-fit), scale BHSHORE1 uniformly by 2.4 and add 1.2 m to Y. The top corner height is provisional. The old ground elevations and camera fit do not coincide exactly.
- **Floor and adjoining walls.** Scale BHFLOOR by 2.0, yaw −150° around positive Y, then add (2.2, −22.4, 14.4) m. The joint fit uses camera motion, approximate depth-profile alignment and two possible hanging square correspondences. The two plan residuals of about 0.65 and 0.70 m are fitting residuals. A heading from the pair alone is near −157°. Inertial estimates disagree by tens of degrees. The height comparisons disagree. Treat the translation as provisional. Independent control is needed to validate north.
- **Shallow ledge.** The 118-view reconstruction estimates 0.372 m per local unit from acceleration, with gravity and gyro orientation. Its translation depends on a square assumed 2.1 m across and a pressure comparison with uncertain camera height. The first translation lacked a direct rock tie. The [second pass](#second-pass-through-both-recordings) adds two shared rock landmarks. Separately triangulating 354 tracks repeated across two passes gave about 0.035 m median and 0.119 m 90th percentile separation with shared poses. This checks local repeatability only.

Four full-sphere playback samples during ascent show two bright quadrilaterals. An independent horizontal-plane fit using the cube faces gives about 5.0–5.1 side lengths of horizontal separation. The native lens estimates also put the separation near five lengths. Varying crop padding and assumed level changes the fitted depth difference, especially across seams. Neither equal sides nor exact dimensions are confirmed. An attempted submerged stair tie disagrees with the provisional fit by several metres. That early comparison alone did not support adding platforms. The additional checks below support two approximate outlines. Additional apparent matches around the missing mid-wall were mainly moving divers, suspended lines and signage. Retain gaps wherever these observations provide no rock detail. The 2024 [grate installer](https://vikingdives.com/the-great-grate-installation-project/) described an entrance around 87 ft. The lowest reconstructed rock is near Y = −26.47 m. These figures are broadly consistent. This does not identify that point as the grate. No cave interior is modeled.

### Second pass through both recordings

We revisited both June dives. Five additional exports use the native lens images. Their linked records above identify the intervals, local fits, withheld comparisons and screening. We used submerged views to fit submerged rock. The last morning extension added 34 registered views. Separate triangulations of 131 tracks disagreed by 0.14 m at the median and 0.40 m at the 90th percentile. Those tracks share a lens model and pose estimates. Dark areas on the opposite wall lacked nearby support. Through-water reflections, moving divers, gear and signs were excluded from the new surfaces.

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

**Which directions gained rock?** Run `node tools/wall-coverage.cjs`. Sample horizontal rays every 0.5° at 0.10 m height intervals, starting half a step in from each boundary, from the vertical centerline at the plan center. Count a ray once wherever it meets any filmed underwater triangle. This includes sloping floor, misses many horizontal ledges and cannot distinguish multiple rocks along the same ray. A ray may hit rock hidden in a particular view. It excludes historical land, training gear, explanatory fill and the fitted steps. Edition 7 as originally published gave 25,946 hits. The alignment alone moves some rays into and others out of the rock. The comparison below holds the corrected shelf placement fixed. Repeating a surface adds nothing. A change in coverage measures additional directions supported by the recordings. It cannot tell us the fraction of physical wall area mapped or the accuracy of the fit.

| Depth band in m | Rays | Earlier rock after alignment | With new rock | Newly supported |
| --- | ---: | ---: | ---: | ---: |
| 0–5 | 36,000 | 789 | 1,119 | 330 |
| 5–10 | 36,000 | 5,727 | 6,757 | 1,030 |
| 10–15 | 36,000 | 2,371 | 3,043 | 672 |
| 15–20 | 36,000 | 8,835 | 8,997 | 162 |
| 20–26 | 43,200 | 8,881 | 8,974 | 93 |
| Total | 187,200 | 26,603 | 28,890 | 2,287 |

Turn **Estimated fill** off to see the gaps. Both recordings still leave a substantial portion of the opposite wall and much of the waterline unresolved. Sparse evidence cannot distinguish a hole in the data from an opening in the rock. No interpolated point is used for dive planning.

### Training frames

The two hanging squares give a sense of how much water lies above the floor. The [local visitor guide](https://visitsantarosanm.com/things-do/water-sports-activities/) identifies two training platforms and a separate boat simulator. The [model builder](../tools/build-model.py) draws the two square outlines seen in June 2026, with four floats above each. It leaves out any deck, boat, anchors and people. Fine lines in Explore illustrate the likely corner associations. They do not establish the path of a suspension line.

| Group | Center X, Y, Z in model metres | Side | Edge direction from +Z toward +X | Central cut |
| --- | --- | --- | --- | --- |
| Red floats | −1.19, −6.4, 11.05 | 2 m | 42° | Cuts two edges and retains three corner centers |
| White floats | 5.68, −8.3, 18.71 | 2 m | 18° | Entirely on the removed side |

**What supports the estimates.** In the afternoon recording ten horizontal bearings to each submerged outline from registered surface cameras gave the two plan centers above. With a nominal radial half-field of 102° the median absolute bearing errors were 1.73° and 1.42°. Refraction makes heights from the surface unreliable. A separate seven-bearing fit to the white floats gave X 6.24, Z 18.81 m. Sweeping the assumed half-field from 95° to 104° gave endpoints (6.06, 19.22) and (6.28, 18.70). The float center can differ from the frame center.

Below water, two passes gave center spacings of 5.0–5.1 and 5.21–5.29 side lengths. Dividing the estimated 10.29 m separation by these ratios suggests sides near 2 m. In the later pass the white frame appeared lower by about 0.87–1.03 sides. Estimates from frame corners to surface floats were 3.13–3.21 sides for red and 4.15–4.18 for white. These support approximate drops of 6.4 and 8.3 m if the outlines are level, equal squares with vertical connections. Orientation is representative of the later pass. The frames can turn. The 8 cm tube diameter, 42 cm float diameter and 3.5 cm float center height are drawing choices.

**Check on other observations.** Before comparing the proposed centers with additional footage, set an illustrative allowance of 1.5 m horizontally and vertically. Use at least two matching corners at two or more times per frame. Reject a corner association when the transverse miss reaches a quarter side. These checks assess whether an estimate is useful for scale. They cannot establish survey accuracy.

- From surface views, fit camera position and heading to the two entry corners, a building corner and an upper masonry seam. Intersect bearings to the middle of each float group. With 12 red and 15 white observations this puts the groups near (−1.12, 11.21) and (6.32, 18.91) in X,Z. Three additional early views with an obscured red group move the red fit to (−0.64, 11.92). Varying the projected half-face from 233 to 240 pixels and omitting one observation at a time leaves plan differences up to 1.35 m from the modeled centers. These bearings reuse the scene and reference geometry. They provide no independent grid tie.
- For an underwater check, use different intervals from the earlier timing fit. For each 480-pixel cube face use the tangent of (pixel − 239.5) × π / (4 × 237) on each axis and orient the six rays in one frame. Project the four corners onto a horizontal plane, fit a square by rotation, translation and uniform scale, then match the floats to corners using both lateral error and a common surface height. A nearest-bearing choice alone gave an implausible white depth near 11 m, with incompatible surface heights. Reject one red sample with a transverse miss of 0.42 sides. The remaining eight red and three white estimates gave drops of 6.4–7.1 and 8.2–8.4 m.
- Repeating with half-faces of 233, 237 and 240 pixels and pitch and roll of −2°, 0° and +2° gave median drops across the retained times of 6.15–6.90 and 7.96–8.80 m. Some individual variants miss the corner tolerance. Inferred sides from individual views span 1.65–2.29 m across those assumptions, including the rejected sample. Wrist and inferred camera heights differ by up to about 0.7 m over the working timing window. Do not apply a fixed stick correction.

Positions from the fitted lower reconstruction differ in height by about 0.9 m between frames, compared with 1.9 m here. Those positions informed its placement and cannot validate it. Shared assumptions, motion, stitching, unknown camera attitude and the disputed vertical separation leave absolute locations uncertain by metres. In this model one red corner sits just 5 cm inside the section and two float spheres meet the plane. A small change in the fit would change the visible corners. Keep [BH-009](engineering/VERIFICATION.md#verification-cases) open pending independent dated controls.

### Section and drawing conventions

The [plan trace](../explore/model.js) approximates the surface opening from 2016 returns, [USDA NAIP aerial context](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip) from 2022-06-04 (tile `m_3410403_se_13_060_20220604_20221012`, [federal imagery service](https://imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP_plus/ImageServer), item 376519) and 2026 entry controls. The trace stores grid offsets from (529840, 3866490) and a fitted recess in site coordinates. No aerial photograph is distributed. The older outline predates a reported 2024 wall change. The area centroid is approximately (X 3.664, Z 11.175) m. Changing the trace requires recomputing it.

**A later aerial check.** The 30 cm [USDA NAIP tile of May 8, 2024](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/nm_m_3410403_ne_13_030_20240508) (`m_3410403_ne_13_030_20240508`, EPSG 26913, [item 115696](https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/115696)) also predates the [reported wall change](https://www.route66news.com/2024/08/22/blue-hole-in-santa-rosa-to-reopen-on-aug-30-for-scuba-and-free-diving/). In the same offset convention, crop to E −24 through +10, N −15 through +20 m. For each threshold from 75 through 110 in steps of 5, keep the largest four-connected area with near-infrared values below that threshold and fill its internal holes. Compare with the fixed outline at pixel centers without fitting a translation. Intersection divided by union is 0.908–0.919. Including 60, 65 and 70 lowers the minimum to about 0.82. Shadows and mixed pixels at the steps can change the mask. This checks the general opening shape only.

Apparent red and white groups in that aerial image project to site (X,Z) near (−0.6, 11.4) and (10.1, 18.4) m. The separate 2026 white float fit differs by about 4 m. Registration and feature identification are uncertain. Do not infer when equipment moved or force the current positions to match an older image.

The cut is vertical through Z = 11.175 m, parallel to the entry axis. It retains the entry and lowest observed area. The renderer turns all positions and the opening together by a quarter turn, (X, Y, Z) to (Z, Y, −X). A single plane cuts the land, stairs, water, equipment and rock. The 19.5 m display radius crops surrounding land. Gold lines show the 1,274 visible-range intersections before occlusion, including 1,229 underwater triangle segments. The remaining patches are off the section plane. Of the underwater segments, 126 come from the high rock face. The equipment contributes none. The additional six inputs contribute 45 underwater segments. A cross section in the perpendicular direction intersects fewer underwater triangles. These counts cannot establish continuous coverage.

Hatching marks a guide. Use 96 directions around the center at Y = −9 m and 36 angular intervals between the opening and the downward ray. Estimate a radius from the median in cells with four or more observations. Relax missing values between those anchors, the lip and a central floor estimate. Where the ground survey has holes, a separate striped underlay interpolates eight nearby ground heights. The brown cross section is a diagram behind the observed rock. These additions can cross real surfaces. They contribute no vertices to the GLB, depth controls or measurements. They depict neither mapped rock contacts nor known passage shapes.

### Rebuild the published GLB

Use Git, Python 3 with the standard library and Node.js 24. The last input is tracked beside the builder in `tools/terrain`. The [builder](../tools/build-model.py) verifies every input digest and emits one binary with opaque colors. The [tests](../tests/blue-hole-model.test.cjs) compare each joined position, local face and color against registered array digests after applying the documented two-part translation. They also check each of the original eight surfaces against the review transfers. Maximum component differences were below 0.0014 m for quantized video positions and 0.000003 m for the ground. This checks transfer precision only.

```sh
set -eu
out=$(mktemp -d)
git fetch --no-tags origin terrain-exchange
for part in unified-v1 high-rock-v1 ledge-v1 patches-v1 walls-v1 walls-v2 walls-v3 walls-v4 walls-v5
do
  git show "70c3692316a539d35ba2b0ac9eccdcce2e5fd5f5:$part.glb" > "$out/$part.glb"
done
python3 tools/build-model.py "$out" "$out/blue-hole.glb"
cmp "$out/blue-hole.glb" explore/blue-hole.glb
git show 2b7d60c4f1378e6da6703a34c68be33d551a1a72:upper-wall-v1.zlib.b64 > "$out/upper"
python3 tools/build-floor.py --layer upper "$out/upper" "$out/upper-wall.json"
cmp "$out/upper-wall.json" explore/upper-wall.json
node --test tests/blue-hole*.test.cjs
```

Expected output is 5,482,116 bytes, SHA-256 `559295c94e2687aa0fc4a7ef89f9d26ab28a70b30cb519a97c25481a35ad9667`. Verify the static package with the [browser replay](../tests/qa-browser/blue-hole/QA_PLAN.md). Keep the pinned exports on the exchange branch.

## Historical local studies

The following records preserve the separate pilot studies and their original controls for regression. They are not additional public destinations.


| View | Evidence | Vertices | Triangles | Use and limit |
| --- | --- | ---: | ---: | --- |
| Land survey | USGS airborne lidar, 2016-10-05 | 3,304 | 6,246 | Historical land elevations and grid distances in metres. The opening includes missing data. |
| Floor + wall | Both videos, 2026-06-27 | 85,110 | 135,678 | Combined floor and rising rock in three layers. Counts include Dive floor. |
| Dive floor | Afternoon video, 2026-06-27 | 24,595 | 42,963 | Open rock surfaces in the bottom study frame. Heights uncertain. |
| Bottom points | Afternoon video, 2026-06-27 | 2,021 | — | Screened sample of matched points. Rocks adds two surfaces for comparison. |
| Rock ledges | Afternoon video, 2026-06-27 | 10,269 | 17,830 | Underwater fragment |
| Rocky slope | Afternoon video, 2026-06-27 | 11,587 | 20,575 | Underwater fragment near a rectangular block |
| Morning wall | Morning video, 2026-06-27 | 7,123 | 12,025 | Underwater fragment with possible stretching near edges |
| Rim overview | Both videos, 2026-06-27 | 3,453 | 5,847 | Trial placement of stonework, steps and outcrop. Counts repeat those individual models. |
| Outcrop | Afternoon video, 2026-06-27 | 1,949 | 3,295 | Above water |
| Stonework | Morning video, 2026-06-27 | 1,482 | 2,532 | Above water near entry |
| Stairs | Morning video, 2026-06-27 | 22 | 20 | Fitted portion from wall toward center rail. Illustrative color. |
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
- A second check compared camera Y with wrist depth in 25 samples on descent and ascent. At the [working clock offset](engineering/CONSTRAINTS.md#checking-timing), a linear fit with a free intercept gave 1.97 m per unit. The individual descent and shorter ascent fits gave 2.03 and 1.77. Shifting the offset two seconds each way gave joint estimates from 1.94 to 1.99.
- An illustrative correction using apparent right-wrist direction and a nominal 1.14 m camera range moved the joint estimate to 2.09. The range, camera projection, wrist identity during occlusion and grip are uncertain. Neither the uncorrected nor the adjusted fit establishes camera depth. Both motion and depth comparisons depend on the reconstructed trajectory.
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

The [two-shore registration](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/d6cfbbd5c24786df371e7f5ea967237c0c9c106f/shore-v1.json) uses both recordings from 2026-06-27. Eight shared landmarks include two entry corners, two concrete projections, two signposts and two features on the visitor center. For 78 image observations at 1600 × 1000, the median reprojection error was 1.07 pixels and the 90th percentile was 3.04. Omitting pairs of landmarks moved the outcrop origin by up to 0.1924 opening widths. These checks test stability within the image fit.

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

A separate motion calculation tracked fixed masonry, matched rotation to the camera gyroscope and integrated acceleration in the reconstruction frame. Six-second intervals allowed for initial position, velocity and a gravity term. After rejecting weak or inconsistent motion, 427 overlapping morning windows gave 2.378 m per opening and 519 afternoon windows gave 2.439 m. Middle 80% spans were 2.23–2.52 m and 2.23–2.54 m respectively. The two methods were compared after estimating their scales separately. They share image geometry. Window spread and residuals cannot establish survey accuracy. The motion sensor alignment is separate from wrist timing.

## Next tests for 1:1 reconstruction

Seek additional independent controls around the rim and at different heights. Check for changes since acquisition. Fit a uniform scale, orientation and position with redundant observations and reserve separate landmarks to measure residuals. Test repeated underwater passes for consistent parallax before combining them. Compare the motion estimate against the [timing and grip observations](engineering/CONSTRAINTS.md#checking-timing) with clock and hand-position uncertainty. A wrist reading is not a camera position. Retain local models if a fit fails.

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

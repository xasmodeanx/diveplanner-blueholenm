# Blue Hole · Terrain evidence

[Open Explore](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map). The [complete site for review](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) uses the same model. Turn off Cutaway to restore the other half of the site. The same rock stays in place. Earlier individual studies are retained as [local fixtures](../tests/qa-browser/blue-hole/QA_PLAN.md).

**Edition 19** adds [the grounds and buildings](#grounds-and-buildings) to the Edition 18 bank. Start with the [inspection poses](#inspection-poses) to reproduce a gap. The [connected interior](#connected-interior) in this checkout incorporates three numeric [exchange fits](#pending-underwater-work). For a new build, compare the [GLB](#rebuild-the-published-glb), [wall colors](#rebuild-the-wall-colors), [joins](#rebuild-the-illustrated-joins), [cliffs](#rebuild-the-illustrated-cliffs) and [grounds](#rebuild-the-illustrated-grounds) independently.

## One model in metres

The [model](../explore/blue-hole.glb) contains one glTF primitive with **238,977 vertices and 384,562 triangles**. One unit represents one metre horizontally and vertically. The first 238,094 vertices and 382,876 faces describe terrain, including the steps. See the [shelf correction](#reconciling-the-shelf), [stair landing](#the-landing-and-the-v) and [illustrated joins](#closing-the-visible-gaps). Source coordinates are physically scaled estimates. Position can be wrong by several metres. No current survey establishes 1:1 accuracy, a maximum dive depth or safe navigation.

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
| [Far wall](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/b56147d0f627f8c6a5fc353e2b2e0e04bc83dd33/wall-parallax-v1.json) | 12,568 | 22,415 | 18 groups, 96.03 m² at provisional scale |
| [Opposite wall in both dives](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/e861d951451fbf2902683b679806cd4a31af28b0/wall-crosslight-v1.json) | 1,768 | 2,895 | 15 groups, 9.77 m² at provisional scale |
| [Reverse wall](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/7d7465eb0136830dcc7bcb22a9f7728fce6e2cfd/wall-reverse-v1.json) | 3,354 | 5,195 | 33 groups, 25.94 m² at provisional scale |
| [Rock by the line](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/228ef49c6ced6c46f7882deacc51cdd6be6f5604/rope-rock-v1.json) | 3,055 | 4,335 | 40 separate groups, 1.09 m² at provisional scale |
| [Afternoon wall across the seam](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/897cc7a470e9ed596da81d914e66266234450f5d/wall-sweep-v1.json) | 8,408 | 13,864 | 47 groups, 23.26 m² at provisional scale |
| [Morning wall below the ledges](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/897cc7a470e9ed596da81d914e66266234450f5d/wall-morning-v1.json) | 5,311 | 9,357 | 20 groups, 8.19 m² at provisional scale |
| [Rubble near the line](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/897cc7a470e9ed596da81d914e66266234450f5d/rope-scree-v1.json) | 11,963 | 21,122 | 19 groups, 2.16 m² at provisional scale |
| [More rubble on the bed](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f60731630bcdef9b3b31e563f6761b367d507f09/bed-motion-v1.json) | 2,889 | 4,496 | 23 groups, 1.78 m² at provisional scale |
| [Wall from opposing passes](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f60731630bcdef9b3b31e563f6761b367d507f09/wall-motion-v1.json) | 2,286 | 3,647 | 18 groups, 3.95 m² at provisional scale |
| [Thin wall bands](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/ed8a3935bd6c62db64270b63d5d4951d4821ccca/wall-strata-v1.json) | 759 | 1,167 | Eight patches, 0.95 m² at provisional scale |
| [Upper rock](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/7a7cc6c3e37c971a91d1c175ce97d9ba2c7f2ab9/wall-crown-v1.json) | 442 | 672 | Six patches, 0.53 m² at provisional scale |
| [Rock beside the V](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/cf96db566c1bf157fe8e8f6edede95c5730bda5c/entry-rock-v1.json) | 3,991 | 6,665 | Thirteen patches, 0.93 m² at provisional scale |
| [Lip beside the landing](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f9d54d98036da35e93fbfa8f7e1425cfe0b68ff2/entry-lip-v1.json) | 1,539 | 2,401 | Thirteen patches, 0.29 m² at provisional scale |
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

### Reconciling the shelf

The [first fit](#second-pass-through-both-recordings) carried the upper shelf too far toward the opening in some views. Keep its rounded translation for the two old exports, including single precision rounding. The first 1,302 vertices of the return export already include it. Apply this second adjustment in site metres before the display rotation, to those three ranges only. Indices start at zero. Include 105,214–124,080, 135,874–138,297 and 151,688–152,989. The last group is the shelf and shoulder. The face and slab use another set of cameras.

```text
X' =  0.940090 X + 0.008931 Y − 0.128555 Z + 2.229182
Y' = −0.010052 X + 0.948798 Y − 0.007588 Z − 0.003281
Z' =  0.128473 X + 0.008879 Y + 0.940102 Z − 0.929940
```

**Why move it?** In a comparison of 132 common rock points, median separation dropped from 1.17 m to 0.069 m. For eleven shared camera times the median difference in camera centers fell from 1.18 m to 0.019 m. A second check used rock points in 46 overhead views. Their median distance to a shelf vertex dropped from 0.196 to 0.075 m. Comparing 18,213 early samples with the triangles improved 96 of 103 occupied 20 cm blocks. Median distance dropped from 0.715 m to 0.038 m, with 90th percentile 0.123 m after adjustment. These comparisons share cameras or reference features. Keep a provisional scale of about 0.949 relative to the earlier shelf.

**What fits worse?** The earlier notch and splinter comparisons below now miss by about 0.80 and 0.76 m. The layer edge and plate miss by 0.61 and 0.54 m. Those ties depend on extrapolating beyond the observed points by about 1.4–6.3 m. Keep them as contradictory evidence. Moving the shelf also moves the rescue controls with it.

The [raw file](../explore/blue-hole.glb) preserves triangle order, including observations that now collide. The [display filter](../explore/model.js) screens the first two return groups again against the earlier rock at the adjusted spacing of about 0.223 m. Retain components with at least 36 faces joined at edges. Keep 953 shelf and 229 shoulder faces across 14 pieces. Set aside 686 faces covering about 0.54 m², with 454 unused vertices. The former overlaps included 34 pairs of crossing triangles. A [separate filter](#round-lid-and-loop) addresses the lid. Five historical ground faces that crossed the stairs or bank are also left out of the drawing. These exclusions apply before building the estimates, computing coverage or picking points.

### Second pass through both recordings

We revisited both June dives. The first five additional exports use native lens images. Their linked records above identify the intervals, local fits, withheld comparisons and screening. We used submerged views to fit submerged rock. The fifth export added 34 registered morning views. Separate triangulations of 131 tracks disagreed by 0.14 m at the median and 0.40 m at the 90th percentile. Those tracks share a lens model and pose estimates. Dark areas on the opposite wall lacked nearby support. Through-water reflections, moving divers, gear and signs were excluded from the new surfaces.

**Shelf registration through Edition 14.** In the unrotated site coordinates, add (−1.90, −0.40, +1.65) m only to `ledge-v1` and `walls-v3`. Before the [latest adjustment](#reconciling-the-shelf), this rounded translation brings a notch and a splinter on a second break into alignment. It preserves lengths, orientation and all edges. Checks at three other points favor the adjustment, though the silhouette remains ambiguous. These are comparisons between reconstructions that share images and poses. They do not establish the absolute location of either surface.

| Landmark | Original shelf XYZ in m | Lower fit XYZ in m | Difference before → after in m |
| --- | --- | --- | --- |
| B · notch | 10.392, −9.622, 7.093 | 8.448, −9.947, 8.790 | 2.60 → 0.10 |
| C · splinter | 10.325, −10.424, 7.282 | 8.491, −10.841, 8.935 | 2.50 → 0.07 |
| A · block tip | 8.854, −11.242, 7.009 | 7.497, −11.586, 8.167 | 1.82 → 0.73 |
| D · layer edge | 10.035, −8.995, 7.068 | 8.444, −9.475, 8.617 | 2.27 → 0.33 |
| Plate center | 12.274, −13.161, 8.486 | 10.545, −13.350, 10.265 | 2.49 → 0.30 |

**Additional afternoon observations.** The [numeric derivative](../tools/terrain/returns-v1.glb) uses the full sphere of the stitched afternoon recording. A five-second scan guided denser samples. Rectilinear views from the equiangular cube faces link the early descent to the later ascent. One solution registered 237 of 242 views. A deeper group registered 50. Robust fits to 11 shelf and five lower camera centers put the local solutions in the common frame. They depend on the existing scale. The derivative already includes the first translation. Apply the later adjustment only to its shelf and shoulder.

Four local depth sweeps used 7 × 7 image neighborhoods. Require agreement in three disjoint sets of views, at least four correlations above 0.71 per set, candidate depths within three steps and a nearby tracked feature within 0.62 m on the shelf or 0.75 m deeper down. Exclude nearby prior samples and components with fewer than 36 triangles. Inspect the projected masks and soften differences in lighting between views. The shelf, shoulder, face and slab contribute 1,630, 238, 1,456 and 2,513 faces respectively. Their summed area is 5.60 m². The six new inputs sum to **36,362 rock triangles and 34.28 m²** before allowing for possible overlaps. Raw images, private correspondences and dive profiles are excluded. Reproduction here starts at the reviewed numeric exports.

**Edition 9.** A sixth native lens export adds 32 separate groups of triangles. The local patch searches used 2 cm sampling and 101 offsets across a 2 m interval. Check two groups of six frames and a separate image pair. Require more than 7° of parallax in the check pair and green-channel correlation above 0.775. Keep connected groups of at least 55 triangles. The [fit record](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/110eeabc642130165a62b405a096c823ae82cf8b/walls-v6.json) gives source windows, screening and disagreement. The morning additions span estimated depths of 4.84–7.64 m and sum to 0.96 m² of triangles. The afternoon additions span 17.69–20.63 m and sum to 3.10 m². These areas describe patches in the fit. Overlap and perspective affect how much of the wall they describe. The 28,890 directions in Edition 8 gain 138 in that pass. One additional direction comes from a much smaller native lens patch in the same frame. It spans only about 0.022 m² at roughly 4.44–4.66 m depth. Fit two pairs using both lenses. A separate pair helped select the surface. The median difference along the search direction is 0.028 m. Treat this as internal consistency.

**Edition 10.** Four new pieces use stereo matches between different positions of the camera. The floor rubble comes from the recording that also supplied the grate. The other recording contributes rock below the entry at 6.71–8.19 m, a section of overhang at 10.49–12.15 m and a small layer at 14.67–15.02 m. The first wall patch uses both lenses. The latter two rely on the outer lens. The other dive could not independently confirm those two patches.

For each point require support from at least three image pairs, including two pairs with no shared images. Check the match in reverse and compare local image patches. Triangulate adjacent cells only. Median differences between disjoint pairs are 0.016 m on the rubble and 0.030, 0.028 and 0.040 m on the three wall patches in the order above. The smallest patch has the weakest agreement, with a 90th percentile difference of 0.091 m. Extra wall samples helped select the data. The cameras share a calibration. These are fit checks.

On the same angular grid the three wall additions account for 38, 59 and 11 new directions respectively. The new rubble adds 32 deep samples. The rock immediately beside the grate adds another 15. None come from the metal or its backing.

**Which directions gained rock?** Run `node tools/wall-coverage.cjs`. Sample horizontal rays every 0.5° at 0.10 m height intervals, starting half a step in from each boundary, from the vertical centerline at the plan center. Count a ray once wherever it meets any filmed underwater triangle. This includes sloping floor, misses many horizontal ledges and cannot distinguish multiple rocks along the same ray. A ray may hit rock hidden in a particular view. It excludes historical land, training gear, explanatory fill and the fitted steps. Edition 7 as originally published gave 25,946 hits. The alignment alone moves some rays into and others out of the rock. The comparison holds the Edition 15 registration and exclusions fixed on both sides. Repeating a surface adds nothing. A change in coverage measures additional directions supported by the recordings. It cannot tell us the fraction of physical wall area mapped or the accuracy of the fit.

| Depth band in m | Rays | Earlier rock after alignment | With new rock | Newly supported |
| --- | ---: | ---: | ---: | ---: |
| 0–5 | 36,000 | 806 | 1,485 | 679 |
| 5–10 | 36,000 | 5,094 | 9,843 | 4,749 |
| 10–15 | 36,000 | 2,371 | 8,375 | 6,004 |
| 15–20 | 36,000 | 8,835 | 11,913 | 3,078 |
| 20–26 | 43,200 | 8,848 | 9,560 | 712 |
| Original 0–26 m | 187,200 | 25,954 | 41,176 | 15,222 |
| 26–28 | 14,400 | 22 | 69 | 47 |
| Total | 201,600 | 25,976 | 41,245 | 15,269 |

The original 0–26 m series had 29,029 hits in Edition 9, 29,137 in Edition 10, 38,293 in Edition 11, 38,448 in Edition 12, 41,309 in Edition 13 and 41,639 in Edition 14. Changing the shelf registration and removing disputed triangles changes which rays hit rock. Replaying the previous inputs with the current placement and exclusions gives 40,939 hits. The four new exports add 105, 60, 47 and 25 directions respectively. An illustrated connection adds zero.

Turn **Estimated fill** off to see the gaps. Both recordings still leave a substantial portion of the opposite wall and much of the waterline unresolved. Sparse evidence cannot distinguish a hole in the data from an opening in the rock. No interpolated point is used for dive planning.

### The far wall

The camera could see the wall across the spring while it recorded the rock beside the diver. Select **Spring guide → Far wall** to face that rock from inside the pool. It all lies on the side removed by the central cut. Two groups of exports lie clear of the plane. A third reaches the other side and adds 77 underwater segments to the cut.

**What movement adds.** A known camera orientation gives each point on the sphere a direction. A feature on the opposite side has a bearing too. Distance along that second ray remains unknown. Fit position and orientation from fixed details that recur in several views. For each candidate wall distance, project a patch of rock back through those camera positions, using the calibrated lens for each sighting. If the distance is close, fine features agree instead of sliding across each other. Compare that agreement with what happens when only rotation is corrected. See [image alignment](https://www.microsoft.com/en-us/research/publication/image-alignment-and-stitching-a-tutorial/) and [multi-view reconstruction](https://colmap.github.io/tutorial.html).

**What we kept.** The [screened export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/b56147d0f627f8c6a5fc353e2b2e0e04bc83dd33/wall-parallax-v1.json) uses both dives for the camera fit. The wall and its colors come from the afternoon. For each of five groups of views, compare local brightness patterns at several frequencies. Sweep distances from 8 to 21 local units in 0.10 steps. Repeat with interleaved views and a different grouping. Keep agreeing distances, limit smoothing to their neighborhood and join only adjacent accepted samples. Exclude the bright marker, moving objects and disputed overlaps.

| Check on retained samples | Result | Limit |
| --- | --- | --- |
| Agreement at the first estimated distance | Median correlation 0.779 in interleaved views, 0.355 at the best alternative at least 0.9 local units away and −0.004 for rotation alone | Selection uses agreement. Nearby samples share patches and calibration. |
| Distance difference between the two afternoon sweeps | Median 0.075 m, 90th percentile 0.144 m, maximum 0.227 m | Tests repeatability on retained rock. |
| Viewing angles | Minimum span 22.25°, median 47.87°. Median 87 interleaved sightings. Both lenses contribute. | Only some areas have morning matches. Opposite bearings from one camera position cannot establish depth. |
| Common placement | 31 shared camera positions, median residual 0.029 m. Scale 1.03162916. Two acceleration fits suggest 1.035 and 1.038. | The placement was applied **before** transfer. Import at identity with no second shelf shift. Some deeper overlaps with earlier rock disagree by metres and remain out. |

The 18 edge-connected pieces total about 96.03 m² of triangles at the current scale. The largest covers 80.24 m². There are 12,568 vertex slots at 12,556 distinct positions. Keep the split fans at contacts. Do not weld across them. The full range spans about 4.7–18.9 m below the provisional waterline with gaps. The nearest earlier underwater vertex is about 1.31 m away.

The [second export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/e861d951451fbf2902683b679806cd4a31af28b0/wall-crosslight-v1.json) adds 15 groups covering 9.77 m² on the darker side. Both recordings support every retained vertex. Its 1,768 slots contain 1,766 distinct positions at approximately 11.0–19.3 m depth. The closest point is 0.204 m beyond the cut. The shortest separation from a previously available underwater vertex is 1.02 m.

For this second set, sweep 6.8–22 local units from the same camera solution. Use different image neighborhoods and time groups in two sets of views, check across dives and average agreeing distances. Require support in a third set of views from both dives. The median distance difference in the first two sets was 0.029 m. The third differed from their mean by a median 0.028 m and a 90th percentile of 0.098 m. The third set had median cross-recording correlation 0.672, compared with −0.023 for rotation alone. Shared calibration, selection and overlapping pixels limit this comparison. Leave signs, moving objects and conflicting estimates out of the rock.

The [third export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/7d7465eb0136830dcc7bcb22a9f7728fce6e2cfd/wall-reverse-v1.json) adds 33 groups on the reverse side from the afternoon recording. Three separate selections of views sampled ranges from 5.75 to 19.25 local units in steps of 0.1. Keep adjacent cells with consistent estimates in the first two selections. The last selection differs from that surface by a median of 0.043 m and a 90th percentile of 0.118 m. A new projection onto local planes, reusing some views, gave 0.084 and 0.18 m respectively. An additional peak from the other recording supports 568 of the 3,350 unique positions. The rest have uneven support. A match after screening cannot establish a survey tolerance.

All three transfers have one unnamed node with explicit index and vertex buffer targets. [The builder](../tools/build-model.py) checks that layout only for their pinned digests. The earlier exporters keep their own checks.

**What changed.** The first export contributes 6,489 new ray hits. The second contributes 377 at 10–15 m and 425 at 15–20 m. The third adds 1,865 across five depth bands. The 9,156 additional hits have no coincident samples on this grid. Together the new triangles cover about 131.74 m² at model scale. Equipment, the grate and the deep band retain the same inputs. To locate the wall, the close view aims at the center of a triangle in the large face. Turn off **Estimated fill** to inspect the open edges. The hatching is an illustration and contributes no area or ray hits.

### Both walls and the bed

Edition 13 adds three groups of observations to the [same primitive](#one-model-in-metres). The exports already use the site frame. Add only the index offsets. Preserve the separate pieces and earlier positions, including the hardware after the rock. Their 44,343 new triangles have about 33.61 m² of surface at this provisional scale.

| Recording and area | First vertex | First triangle | Pieces | New directions on the 0–26 m grid | Intersections with the central plane |
| --- | ---: | ---: | ---: | ---: | ---: |
| Afternoon wall, including the wrap seam | 200,506 | 319,485 | 47 | 1,622 | 29 |
| Morning wall under the ledges | 208,914 | 333,349 | 20 | 1,075 | 0 |
| Afternoon rubble by the line | 214,225 | 342,706 | 19 | 164 | 82 |

Indices start at zero. Of 267 directions that hit the added rubble, 103 already reached rock. The full cut has 1,654 segments, of which 1,598 survive the land crop. The cut misses the marked face at Far wall even though it crosses some of the newer rock. Both wall exports use a chart with its seam away from the new samples. Refine the lined surface behind this rock. Keep the upper wall and the local floor fits separate.

**How the rock was selected.** For the walls, compare four sets of lens images on a grid with steps of 0.226° and 51 mm in depth. Step the trial radius by 127.5 mm, then refine the local maximum. For the rubble sample heights at 22 mm intervals on a 14 mm plan grid in three sets of views. Keep neighboring samples with compatible surface orientations. Further views compare the fixed fit against offsets of ±0.24 and ±0.57 m in wall radius, or ±0.055 and ±0.13 m in bed height. The unshifted fit led the median contrast score in 17 of 17 time groups on the afternoon wall, 20 of 20 on the morning wall and 13 of 17 on the bed. These comparisons helped reject whole pieces. They share the camera solution. The other recording had weaker agreement and favored an offset in each case. Keep the original placements. Neither the trial spacing nor local repeatability establishes survey accuracy.

**Why the drawing moved.** At the opening, keep the same 96 rim and 14 entry edges. Below, moving just the drawing preserves the slopes in the recordings. At the bend, the new rubble extends well beyond the slab. Fit behind its projected footprint and keep the footing of the line separate. A finer grid alone cut through an older ledge at vertex 78,276. Include the 93 earlier rock samples within 0.42 m of that point. The [overlap checks](../tests/blue-hole-slab.test.cjs) follow seven triangles there, 4,335 in the slab group and 21,122 in the later rubble from the drawing origin and from above. In both views the drawing stays more than 0.04 m behind those triangles along the projection axis. Check the 23,221 wall faces on the six sides of the central projection separately. These tests cover selected surfaces and views. A visible gap in other views remains possible.

### Comparing opposite passes

Edition 14 keeps 23 patches on the bed and 18 on the wall. Both groups come from the afternoon lenses. A fixed piece of rock should project onto the same detail on the outward and return passes, including parts of the wall that were behind the diver. Compare those passes in the same site frame, with separate views to choose and reject pieces. After the fit, check whether moving each piece makes the image contrast match better. Do not refit the vertices from those checks.

| Group | First vertex | First triangle | Additional directions through 26 m | Directions already occupied | Offset comparison |
| --- | ---: | ---: | ---: | ---: | --- |
| [Bed](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f60731630bcdef9b3b31e563f6761b367d507f09/bed-motion-v1.json) | 226,188 | 363,828 | 31 | 34 | Original height led 13 of 13 time groups against ±0.06 and ±0.144 m |
| [Wall](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f60731630bcdef9b3b31e563f6761b367d507f09/wall-motion-v1.json) | 229,077 | 368,324 | 299 | 0 | Original placement led 27 of 31 time groups against ±0.235 and ±0.61 m along each patch’s horizontal normal |

The bed check used 22 of 57 views and the wall check used 57 of 74. These views could reject a patch, so the results describe the survivors. The median difference between outward and return fits was about 1.6 cm for the bed and 5.2 cm for the wall. Both fits share the cameras, scale and possible drift. This comparison does not establish absolute position. Keep the seams and gaps.

**Backing the new rock.** The drawing passed in front of some newly fitted rubble when viewed from close to the line. Ease the height change around that rubble only. The [visibility test](../tests/blue-hole-entry.test.cjs) reaches the center of triangle 364,682 from low on the line, the top and the basin center with or without the illustration. A higher ledge still hides two newer wall faces from the top. The [area check](../tests/blue-hole-slab.test.cjs) includes all 4,496 new bed triangles from above and from the center, and all 3,647 new wall faces from the center. This check applies only to the indicated viewpoints.

**Three gaps opposite the entry.** Viewed from the center, rays through the earlier site estimates (12, −14.37, 12.03), (11.27, −14.43, 11.31) and (11.49, −14.76, 11.75) in metres still miss every rock triangle. Nearby new points pass about 15, 35 and 15 cm to one side. They lie about 0.99, 0.97 and 1.57 m farther from the center than those estimates. The distances behind the estimates to the drawing change from 1.01, 1.07 and 1.16 m in Edition 13 to 1.25, 1.55 and 1.67 m respectively. The earlier observations remain unresolved. No ray gains a measured hit from the drawing.

### Light as a check

For each recording use the capture time, site coordinates and north alignment to predict the direction back to the sun. Compare the [NOAA solar calculation](https://gml.noaa.gov/grad/solcalc/calcdetails.html) with the [US Naval Observatory approximation](https://aa.usno.navy.mil/faq/sun_approx). Across the two starts they agreed to within 0.01°. That agreement checks the calculation alone. An incorrect camera clock or model heading affects both.

On dry rock, identify a point that can block the sun, the receiving surface and a sharp edge between light and shadow. An independent camera view can test a trial separation. One dark image patch can also come from surface color, face orientation, a person or a change of exposure. On the dry overhang, the afternoon image showed a clear brightness difference between faces predicted to receive direct sun and those predicted to be shaded. The same grouping showed little difference in the morning. A further comparison used seven afternoon views. We refined each camera pose without the predicted shaded receivers or points within 9 cm of them. The median green-channel values were 171–180 for the lit group and about 93–112 for the shaded group on an 8-bit scale. The initial pose fit still uses appearance. These are repeated views of the same place.

Changing the predicted shadow length improved the brightness fit slightly. The preferred length changed when we weighted 50 cm regions equally instead of 25 cm regions. Small changes in direction also improved the fit. This test can flag a misplaced feature or help select images. It has not resolved the depth of the overhang.

Underwater, bend the ray at the surface using [Snell’s law](https://msl.cs.uiuc.edu/vr/node107.html). With a flat interface and an assumed water index of 1.333 the starting rays from the two recordings are about 60° apart underwater. Even a few degrees of surface tilt can move a predicted intersection at the bottom by more than half a metre. [Moving bands of focused light](https://arxiv.org/abs/2212.10167) can drift over stationary rock. Exclude them from the fixed features used to set geometry. The predicted morning beam from the grate misses the estimated opening. The afternoon beam grazes its edge, where model position and water movement matter. Neither result resolves the depth of a recess.

**Additional references.** A separately supplied 2025 photograph supports the east slab’s projection. The rescue exercise helps identify the V. The second estimate of the deeper training frame’s horizontal location from those clips conflicts with the primary recording and was excluded. Public footage identified with [2025](https://www.youtube.com/watch?v=jiogkxUmyV8&t=68s) and [June 2026](https://www.youtube.com/watch?v=EB6SeCJHkEs&t=237s) offers context for ledges and a fixed marker. Its date labels and viewpoints provide no independent position control. No public video, stills, personal log or playback service is part of the site.

### Closed grate

The grate marks the deepest part of the spring described by the diver. The cave is closed to entry. **Spring guide → Grate** looks at the metal from open water. The dashed locator in the opening cut can cross nearer rock. Tap **Show grate** to move the same camera into a position where the solid marker points to a visible strip. **Floor** follows the camera down to nearby rock. Both are in the original basin, on the retained side of the cut. No interior, dive route or clearance is represented.

**What is supported?** Both recordings and both lenses were screened. The outward lens of one recording supported this fit. The 79 registered views share 14 camera centers with the earlier floor reconstruction. The root mean square difference at those centers was 0.0184 m. This is an internal alignment check. The [historic installation account](https://vikingdives.com/the-great-grate-installation-project/) provides context. It does not locate the current metalwork.

- **Metal.** In four approach views, 32 line observations support four roughly parallel runs with a pitch near 0.257 m, tilted about 13° from horizontal. Ten visible segments include a short L and two ties. A gap between segments can be an obstruction or a shadow. Leave unobserved ends unresolved. Apparent widths range from 0.040 to 0.055 m with about 0.015 m uncertainty. The 0.035 m thickness is an illustration.
- **Checks from other angles.** Compare projections at a lens width of 1,000 pixels. For 24 line observations from three return images withheld from fitting, the nearest-line error had a median of 3.55 pixels and a 90th percentile of 6.20. Parallel strips can hide a shift along their length. An additional 18 junctions across five return views gave a median of 4.31 pixels and a worst difference of 11.57. Shifting the model one pitch in either direction across the bars raised the median to 39.4–40.0 pixels. Shifting along the bars gave 37.4–44.0 pixels. All use the same pose and lens calibration. No independent scale or absolute depth follows from these checks.
- **Rock.** The [apron observations](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/ede79a776a1604e32f23f4fcb795806befdd3eda/grate-apron-v1.json) cover 16 separate groups and about 0.64 m² of triangles. Each track has at least six observations and over 10° of parallax. Each face needs three common views and edges shorter than 0.145 m. The smallest distance from these vertices to a fitted strip centerline is 0.089 m. The nearest vertex on the Edition 9 floor was 1.61 m away from this group. These distances cannot establish physical contact. Keep all breaks.
- **Drawing.** A raised piece overlaps the visible strips. Its silhouette, far corner and material are uncertain. Six comparisons at the tip gave a median difference of 7.32 pixels. An opaque striped backing closes the illustration even with **Estimated fill** off. Its perimeter carries a drawing of broken rock. The mottled green and light blue metal and dark ties take their colors from the recording. Keep these drawings out of rock measurements.

**How much of the gap is visible?** The [rubble](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/92818fc909ba38928f8caa927ffe459cfc59c9ee/floor-rubble-v1.json) between the prior floor and the rock beside the grate contributes 33 groups of triangles covering about 1.85 m² at model scale. The largest gap in the closest chain of groups is 0.118 m. To reproduce it, run `node tools/floor-gaps.cjs`. Group rubble faces by shared edges. Treat the older floor as one endpoint and the earlier apron as the other. Use the closest pair of vertices between each pair of groups. Add those distances in ascending order until the endpoints connect. This measures sampling gaps inside a single fit. No edge is drawn between groups. A 12 cm gap in the chain says nothing about survey accuracy, the width of a passage or coverage elsewhere on the floor.

**One coordinate system.** Append the rock once at its supplied position. The [hardware export](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/a67bb131223e3b9f0c578ae4353427951abb50d2/grate-v1.glb) includes an identical fourth mesh. Check its arrays and omit the duplicate. Through Edition 14 the following comparisons applied. The first 166,577 terrain vertices retain their Edition 9 positions. The first 179,761 vertices and 284,645 faces retain their Edition 10 placement. The 197,451 vertices and 315,150 faces from Edition 11 retain their placement. The 200,506 vertices and 319,485 terrain faces in Edition 12 retain their positions. All 226,188 terrain vertices and 363,828 faces from Edition 13 retain their placement. [Two more exports](#comparing-opposite-passes) bring the counts to 231,363 and 371,971 in Edition 14. Edition 15 changes only the [shelf ranges](#reconciling-the-shelf) among these terrain positions and appends four more rock exports. Next come the earlier training frames and floats, followed by the strips, backing and raised piece. Display coordinates use (Z, Y, −X). The marker interpolates the top of a strip in the same mesh as the floor.

The fitted metal at the marker lies about 27.3 m below the provisional waterline. The deepest observed rock in this model is near Y = −27.25 m. The slider ends on a representative sample near Y = −26.89 m. Its readout is the focus of the view. These numbers cannot establish the depth of a dive. The lined surface near the grate uses the exterior rock and 130 sparse control points. It is a conservative envelope in a plane perpendicular to the line from the center of the basin to the grate. Reject a whole group of controls only when even its furthest point at the nearest possible distance cannot change the result. The checked positions and triangles match an exhaustive point search. Sample 11 points along each visible segment to check that the illustration stays behind the metal as seen from the exterior. Neither the control points nor this drawing add triangles to the rock coverage.

### Entry landmarks

The [Spring guide](../explore/places.js) uses the same 3D frame for three nearby features. The stair landing is a shallow concrete strip. The V is natural rock below and in front of the stairs. The east entry is a separate dry slab. The diver describes standing on the shallow strip to finish gearing up and check a buddy, and using the dry slab for giant strides and back rolls. These observations describe past use. Ask the site about present access. Hiding **Estimated fill** removes both illustrated concrete surfaces and the drawn connecting wall.

### The landing and the V

**Read the wall from the steps down.** At the last tread a diver can turn left or right onto the same concrete landing. With the stairs in front of you from the water, the standing area extends over 4 m past one jamb and over 1.9 m past the other in this drawing. The long edge spans X ≈ −4.09 to +4.11 m in the site frame. Use Y = −1.323 − 0.0133 X and Z = 1.458 − 0.0431 X along the fitted front. The front continues down to an irregular transition into rock at roughly 1.8–3.0 m depth. The concrete, the shoulder of rock, the projecting lip and the recess underneath have separate profiles. No plane runs from the top step to the point.

Two conspicuous marks on the face are near (−0.72, −2.05, 1.46) and (1.44, −2.30, 1.40) m. Ten face controls fall within about 6 cm of the fitted face. A separate comparison at 35 front samples gave a median difference of 4.3 cm and a maximum of 31 cm. The morning and afternoon registrations differ by about 24 cm at the median across a 2 m section and up to about 38 cm near the corner. Morning marks reprojected through that corner are predictions. They cannot independently check the afternoon fit. Leave the toe, the ends and the masonry provisional.

Use the six fitted stair edges for the wet run. Continue the fitted rise of about 0.178 m and pitch of 0.320 m to the landing. The five submerged rises on one side remain in the GLB. Across the center rail, the other half is illustrated. Just below the water, three rock faces formerly sloped across the stair. A new tread runs about 0.30 m back from the upper nosing, retains the crossfall and ends at a vertical riser. Both jambs meet the corners of the stairs and the two wings of the landing. Their own flat normals keep the near corner opaque. The [entry checks](../tests/blue-hole-entry.test.cjs) follow 22 shared edges, probe both lanes and check for historical ground that once appeared through a step.

The [access drawing](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/bb234c0f525915e0a6f9b456b419f95d1bd6249e) adds four dry rises of 0.1775 m to an approach at 0.71 m, the center rail and two shorter side rails. Six dry feet share edges with the steps or approach. Four underwater tips follow the slopes of their treads with 0.9 mm of display separation. The two low projections beside the stairs have no assigned function. All three rails, the extra tread, the wings and the visible masonry courses are illustrated.

**Three different points on the V.** A diver reports about 12 ft (3.66 m) at the top during a rescue drill. The camera and the pressure sensor moved separately. Keep the depth as a guide to the upper ledge. The phone view looks across that level. The old contact at vertex 115,822 is near (4.18, −4.85, −2.35) m in display coordinates. The lower point projects another metre out. Its pin uses vertex 120,921 near (5.25, −5.14, −2.39) m. The closest point to the separate visual fit differs by about 1.7 cm. The comparison used 59 images for the fit and 15 more for checking. Shared camera poses limit its independence.

**Filling the face.** Thirteen patches from the rear lens give 6,665 additional triangles from 2.94 to 4.36 m below the provisional surface. In the first drawing the backing covered 2,921 of the 3,991 new vertices. Fit a local surface behind the observed triangles while preserving the stair edge. In the two assigned views the drawing is behind all 6,665 triangles across their projected overlaps. At the earlier oblique phone angle the median gap behind the 1,337 vertices within a metre of the earlier contact is about 0.115 m. A low view can still see the underside ahead of those faces. The clearance at the selected views does not establish the profile from all directions.

**Lip beside the landing.** Thirteen patches on the rough edge add about 0.293 m² between 2.32 and 3.70 m depth. Retain the supplied placement. At 28 earlier exposures reserved before a fast turn, 311 of 357 patch comparisons favored this fit over both 11 cm shifts. With 55 mm shifts, 233 favored it. The morning supports only part of the surface. Glare and the lens seam limit the comparison.

From directly in front, the old backing hid 1,137 of the 1,539 new vertices. Set the rock behind the observed face while preserving the edge of the deck. The first correction pulled the side wall across the corner. Moving the end of the illustrated band toward the bank and tapering the correction below the lip resolved the crossing. All 2,401 faces now clear the drawing at every projected overlap in [five views](../tests/blue-hole-slab.test.cjs). The minimum separation exceeds 4 cm. This is a rendering check. From above, the modeled projection of the deck can hide the rock below. The V camera looks past the landing. At both phone heights the estimated wall sits behind all 1,337 sampled rock points within one metre of the reported contact. The focus reads about 12 ft for the reported top. The V tip marker stays on the separate lower rock.

#### Earlier entry comparisons

The next three paragraphs describe the Edition 14 drawing and the original controls. The two-sided landing, adjusted registration and lower pin above supersede that drawing.

**Steps and shallow landing.** The diver reports water about waist deep. Two views near the waterline show the edge. Extrapolate the last fitted riser once, by (−0.005, −0.178, −0.003) m in site axes. The result varies from about −1.24 to −1.27 m Y across the landing. On that plane the two edge fits are Z = 1.472 − 0.036 X and Z = 1.460 − 0.011 X. The drawing uses their mean between roughly X −4 and +1 m. Width varies with the stair recess and bank. Expect a few tenths of a metre of uncertainty nearby and more toward the unverified far end. The thickness and connection beneath the stairs are illustrative.

**The V.** A rescue exercise shows the rock in relation to the entry. A separate solution registered 1,129 of 1,311 tracks from 154 views using common rock details and a scale of about 0.445 m per local unit. A comparison away from the contact area found a median distance of 0.049 m and a 90th percentile of 0.097 m to existing vertices over 691 tracks. Varying the fit can move these points by roughly 0.2 m. The comparisons share controls. Select rock observed at least five times, with two or more masked sightings, parallax at least 6°, mean reprojection error at most 1.15 pixels and alternate solutions within 0.035 m. Millimetre rounding and removal of duplicates leave 97 additional points. They guide the hatched backing only.

The V view targets existing vertex 115,822. A local projection along display vector (1, 0.61, −0.43) keeps the backing behind the overhanging edge. Subdivide shared edges once on both sides of a split. At the phone viewpoint the median gap behind 1,144 vertices within 1 m of the target fell from 0.61 m to about 0.12 m. The [checks](../tests/blue-hole-entry.test.cjs) test this view, surface continuity and stair intersections. They cannot validate the global placement.

#### East entry

Both June 2026 recordings show a clear break in the masonry and projecting slab. A 2025 side view also shows the projection. A single level rectangle fits 52 observations from 12 morning and eight afternoon views. Median reprojection residual was 0.30°, with 90th percentile 0.52°. A separate morning comparison of 15 rays gave a median of 1.46°. The front edge runs from (−5.75, +0.77, 6.57) to (−5.37, +0.77, 5.47) m in site coordinates. Use approximately 1.16 m across, 1.28 m front to back and 0.14 m thick. A separate stitched-video estimate puts the front center about 0.6 m away. Allow several tenths of a metre of local plan uncertainty and roughly 0.2 m vertically. The rear edges are less certain. Comparing the visible front in 12 morning and ten afternoon views gave median thicknesses of 0.151 and 0.140 m. Water contact in ten morning and seven afternoon views supports heights of about 0.775 and 0.760 m.

Nine upper features, ten points on the exposed lower face and a weak rear pick by the slab inform the curve from the stairs. Fit the drawn wall to these sightings. Do not interpret the low points as the height of a toe or standing surface. The cap thickness, wall behind the slab and relationship to the historical ground are estimates. A patch of 2016 relief projects as much as 0.47 m through the illustration near the lower face. One stone or rock sighting sits close to that patch and about 0.25 m from the drawn curve. Retain the older observation pending a direct check. The weak rear point says little about the water-facing edge. [Assembly checks](../tests/blue-hole-entry.test.cjs) keep the free edge above water, the rear embedded in the illustrated bank and the whole slab on the retained side of the cut.

#### Drawing through Edition 14

**Where the walls meet the drawing.** Build the hatching from the same angular bins as before. The additional rock changes that interpolation, including the depth of the fourth row below the projecting lip. Preserve the opening and the two observed lip radii. Refine the drawing around the new rock and ease it outward behind nearby samples. A stepped change in triangle size caused endless splitting at a boundary, so the target edge length increases gradually with distance from supported cells. Leave the pole to the local floor adjustment, since longitude is undefined on the axis. Refinement around the walls reduced the first drawing from 115,282 triangles to 72,606 in Edition 11. Local refinement beneath the line brought the drawing to 43,454 vertex slots and 86,608 triangles in Edition 12. The [additional rock](#both-walls-and-the-bed) in Edition 13 increased those counts to 59,983 and 119,666. [Edition 14](#comparing-opposite-passes) uses 63,852 and 127,404. From the drawing origin at Y = −9 m the hatching stays at least 8 cm behind all 17,690 vertex slots of the [three wall patches from Edition 11](#the-far-wall). Turn the angular chart through half a revolution for the reverse side to keep its seam away from the observations. This is a visual allowance. It adds no rock.

**Other wall controls.** Additional native lens checks produced 14 isolated rock tracks. Five to 103 distinct times per track give 8.8° to 24.3° of parallax. Mean fit errors span 0.44 to 0.83 pixels. A comparison in another view uses a patch on the green channel. Shared camera poses limit the independence of that comparison. Six tracks constrained unfilled cells in Edition 10. Their influence faded within two grid intervals and changed a radius by at most 0.8 m. Two still constrain unfilled cells. Withhold that pull wherever a new wall bin in its footprint contains four or more observations. Leave five tracks in cells already constrained by filmed rock and three on weaker registrations out of the correction. Two of the five lie more than 2 m behind clusters of recorded rock within 10 cm of the test rays. One ray passes between triangles. A bright rectangle on the far side also gives six checks of known open water in front of it. It supplies no rock or outer limit. The new estimate puts the illustrated surface 1.04–1.14 m behind these six marker checks, compared with 1.64–1.86 m previously. Neither added mesh crosses those sightlines. None of these constraints changes the triangle counts or directional results above.

**Where views disagree.** The ray from the drawing origin through the earlier site pick (12, −14.37, 12.03) passes about 0.058 m from a new vertex. That vertex is about 0.881 m farther from the center. Nearby matches with different image windows favor the new face. None of the six exact control rays hits a new triangle. Earlier rock still supports the possibility of a separate step. Keep the three comparisons and the earlier triangles. Another ray through (7.96, −12.02, 7.06) m misses the nearest new sample on the reverse side by 0.21 m laterally. The sample is 2.41 m farther along that direction. A fresh fit across 25 morning views puts the bright spot below a lip at (8.155, −11.674, 6.600) m. Its ray misses the same vertex by 0.92 m and passes through a gap. The new estimate is 2.28 m from the closest reverse triangle. Leave the features separate. The hatching lay about 0.43 m behind this estimate in Edition 12. In Edition 13 the same ray still passes through a gap. The closest morning vertex to the ray misses it laterally by about 0.46 m and lies 1.67 m farther from the drawing origin than the bright spot. The drawing now lies about 1.30 m behind the bright spot. The rock and the light remain separate. The tests remove the new observations in memory to check the six earlier estimates separately, then restore each set and check these differences.

### Unrolling the wall

Start with a private comparison. At each metre of recorded depth compare a complete panorama from the descent with one from the ascent. Preserve the original two views alongside a strip made from narrower bands. Mark changes of position, stops and the common turn at the bottom. The depth sensor and lens can be at different heights. A strip through the lens horizon will smear nearby objects when the camera moves sideways.

To project a wall, correct for the camera’s position at each observation. Use site coordinates before the display rotation. With an axis through (X, Z) = (3.663582626, 11.174820766) m, let θ = atan2(Z − 11.174820766, X − 3.663582626). Across the image use (θ + π) / (2π). Down the image use −Y / 28. This 28 m range is the drawing window. Keep the first and last columns adjacent. Where several faces share a bearing and depth, retain their distances and separate visibility. A foreground ledge can block the wall behind it.

Check appearance against a withheld pass and against an intentionally misplaced surface. Exclude the water surface, people, equipment, identifying features and unresolved overlaps from rock texture. Keep raw views private. On any illustrated surface preserve the hatching and the switch to hide it. Projected color adds zero triangles or coverage samples. Edition 11 used the recorded colors on vertices alone. Edition 12 added selected detail on the same geometry. Edition 13 checks that detail against the new surfaces and extends the soft tint to the floor.

### How the wall colors travel with the model

Use the [screened samples](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/160810a9da163b159a8e9269d13efc93e0729e19/wrap-v2.json) for the same two recordings and the [coarse tones](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f114c0a03d344e11da2c85fdbfadd33b05ed0004/wall-tone-v1.json) derived from them. The public package contains no source frames. Anyone can extract the retained color, rank, radius and slope data, even with fill hidden. Screen the entire file before release.

1. **Project the views.** Reject occlusions, foreground movement and inconsistent lighting. Compare repeated views of the same patch with alternatives at displaced positions. Build separate 4,096 × 1,400 grids for recorded rock and the estimated surface. Check the latter again whenever the drawing changes. Never stretch a foreground sample over the rear wall.
2. **Check depth.** The [projection tool](../tools/wall-projection.cjs) casts a horizontal ray through each occupied cell center, recovers its triangle and computes the change in distance across the cell. Reject edge ambiguities, large slopes, an alternative hit within 65 mm or a mismatch over 1.1 mm to the encoded model radius. Check competing triangles over the entire cell, extending each side to 0.54 of a pixel from the center and the test slab to 18 mm. Allow an adjoining face only across a shared edge with compatible facing and normals within 20°. For estimates reject the whole cell if mapped rock intersects its footprint at any positive range. This test removes another 547 cells after the ordinary geometric screen. The shader fades a mismatch between 5 and 12 mm and skips the reverse side. These tolerances guard against putting a color on a different modeled surface. They say nothing about real-world accuracy.
3. **Recover detail.** Keep large-scale lighting from the vertex colors. Compare the small 3 × 3 weighted average to a larger local average to give the rock finer detail. Restrict those neighbors to connected triangles on compatible planes with normals within 30°. The [packer](../tools/pack-wall.cjs) keeps only smooth color for the estimates. Filter a separate 48 × 28 field of 387 broad tones by averaging weighted color and weight together. Repeat the side columns across the seam and fade the effect near sparse support and outside 4.5–22.5 m. This wash stays under the hatching.
4. **Load once.** The [optional reader](../explore/wall.js) checks the model identity, bounds the transfer, verifies the compressed digest and checks every decoded byte against a second digest before preparing two textures. The detail texture has 6,780 occupied tiles. Each sample uses eight bytes. Nearest filtering keeps the mask and range intact. Use linear sampling only in the [separate color and contrast field](#colors-across-the-gaps). A missing script, an unsupported decoder or a late or damaged download leaves the original rendering usable.

| Surface | Screened centers in transfer | Retained | Also passed the stricter source checks |
| --- | ---: | ---: | ---: |
| Reconstructed rock · color | 171,689 | 143,984 | 11,593 |
| Reconstructed rock · contrast | 19,490 | 15,842 before overlap and comparison checks | 0 |
| Estimated wall | 45,925 | 25,082 | 2,937 |

The [additional contrast measurements](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/beb216ec870836fe26702ff8ba157443a0dcda32/wrap-detail-v3.json) encode a signed change in brightness in half levels. They cannot replace an existing color. Of 15,842 samples passing the geometric screen, remove 1,012 overlaps, 1,056 neutral values, 2,866 remaining cells shallower than 11 m and 1,285 on faces at or beyond 315,150. The final file contains 9,623 additional samples. The shallow comparison favored a shift in bearing. The later rock failed to improve at the shorter comparison distance. Keep both groups out.

**How strong is the evidence?** With the same mask on held-out views, median contrast correlations at 10 cm separation were 0.019 for the vertex colors, 0.135 for the added detail alone and 0.183 combined. At 20 cm the medians were −0.011, 0.109 and 0.173. The combined result beat vertex color in 38 of 43 blocks at 10 cm and 33 at 20 cm. Before lighting, a 0.615° shift almost tied the 20 cm result. These comparisons justify modest local contrast. They provide weak evidence for precise alignment and no new depth measurements.

The [tests](../tests/blue-hole-wall.test.cjs) check separation, the full packed layout and reprojection on the current model. Earlier results below describe Edition 14 and its inputs.

In a separate local cross-check, a horizontal slice at every retained center agreed with encoded radii within 0.51 mm on modeled rock and 1.09 mm on the drawing. No ray through a retained estimate center met a rock triangle. Of the 146,171 retained rock samples, 93,257 hit triangles before face 284,645 and 52,914 hit faces 284,645 through 315,149, counting from zero. The newer slab, walls and rubble show their own recorded vertex colors. The sharper wrap reaches earlier rock, and the new broad colors affect the drawing only. These are model-space comparisons only. Edition 13 keeps every byte of the unpacked detailed rock layer and drops 6,048 of the 41,729 estimate samples from Edition 12. It added no new detailed estimates. Edition 14 again preserves the recorded layer and the broader tint exactly. Of the 35,681 estimates, 2,964 no longer fit and 21 previously excluded samples now fit. Local slopes or filtered colors changed in 542 of the 32,717 shared samples. The retained rock centers span 4.27–22.59 m and estimated centers span 4.17–21.35 m. Coverage is patchy within those bands. The 28 m grid is a coordinate range. Counts describe stored samples, including ones with neutral detail. A higher rank reflects stronger image agreement. It is not a probability.

**What changes on a phone.** On a 390 × 844 Chromium view of Far wall, the extra color changed at least one channel by more than four levels on 113,958 pixels in Edition 13 and 113,435 in Edition 14. With estimates hidden, 14,749 visible rock pixels passed that threshold in both replays. The illustrated bed changed around the bend, with no contribution from the new wash after hiding the estimates. The close view of the grate showed no change. Check About for the status. A script arriving after the scene starts takes effect on reload. A delayed but valid color file can take effect during use without moving the view. If shader compilation fails, retry once with the base colors on the original meshes.

**What the images establish.** An additional comparison used 22 afternoon views omitted from the color transfer. Across pairs of samples in small neighborhoods the median green-channel contrast correlation was 0.023 for the original vertex colors and 0.017 with the added detail. Results differed by patch. Blur, occlusion, calibration and changes in illumination limit this comparison. A separate larger-scale check on the reverse wall favored the current placement over radial shifts of ±0.5 m. The older walls did not give consistent support for one common correction. Treat the wrap as an illustration. It adds no measured area, and the small-scale comparison does not show an overall gain in photographic fidelity.

### Colors across the gaps

Where the camera looks down the line, projecting everything onto a cylinder squeezes the rubble into the axis. Use a second field for the bottom of the same model. Keep hatching in both fields. Toggle **Estimated fill** to remove the illustrated walls and bed. The grate keeps its own illustration.

The [8,405 swatches](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/f7934854ac91fca086528604bf0e46b22d9ab245/rock-tones-v2.json) summarize display RGB on rock. Within each recording group, take medians in occupied 14 cm cubes. Require at least ten cubes per swatch and agreement between spatial subsets. These colors include lighting in the water. A swatch cannot locate a shadow or a feature in an unseen area.

- **Walls.** Use the same center, angle and depth as the unrolled detail. Start with 32 × 14 nodes, then double both dimensions twice. Repeat only the horizontal axis. Fade near 4.5 and 22.5 m.
- **Bed.** In original site coordinates use (X + 16) / 40 and (Z + 8) / 40. In display coordinates substitute −Z for X and X for Z. Start with 20 × 20 nodes, then 40 × 40 and 80 × 80. Do not wrap. Check at the foot of the line near (0.524, 0.474). Use upward-facing surfaces between 18.5 and 25.1 m, including directly under the chart origin. Fade into the wall according to the smooth site normal. Exclude the area within 3.4 m in the grate’s local frame from both new fields.
- **Combine.** The [color builder](../tools/wall-tones.cjs) filters RGB times weight and weight with the same Gaussian kernel (σ = 0.53 cells), then uses bilinear sampling. For each scale, divide the peak weight by 1 + (D / 26)², where D is the weighted mean absolute disagreement in 8-bit channels. Mix coarse to fine in proportion to support. Zero in a contrast channel means unavailable. Retain the coarser value for that separation. Average the three cumulative contrast amplitudes to modulate the grain in site coordinates. Where there is no support, keep the earlier illustration.
- **Pack.** One 516 × 276 texture holds two adjacent planes, color and contrast. Each has 256 × 112 wall samples with a repeated column on both sides, then 160 × 160 bed samples. The earlier padded 50 × 28 field occupies columns 162–211 and rows 116–143 of the color plane, counting from zero. Keep unsupported and unused bytes zero. Check the wrap seam, clamp each bed edge and confirm that the other plane cannot bleed into it.

**What this improves.** A spatial holdout on known rock near the line reduced median absolute channel difference from 24.72 to 10.61 levels when the two finer scales were included. The 80th percentile was still 23.17. A separate rendering trial compared the illustrated color beside visible rock with the closest rock pixels before drawing the stripes. At Far wall the mean difference in 8-bit levels fell from about 31 to 16. At Rock by the line it fell from about 45 to 28. This describes an earlier drawing in the same series and the balance chosen for the illustration. The checks say nothing about rock distance or the true color of missing surfaces.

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

A second underwater fit anchored the camera on nearby fixed rock. Moving viewpoints fitted the frame corners better than rotation alone, but removing a run of consecutive views changed the preferred distance. The inferred horizontal center differed from the current drawing by about 2.0 m for red and 0.8 m for white. Some estimates gave inconsistent side lengths. Keep the earlier drawing, with no claim that the illustrated positions lie within 1.5 m. Review camera calibration and motion of suspended gear before reconciling these observations.

Positions from the fitted lower reconstruction differ in height by about 0.9 m between frames, compared with 1.9 m in the earlier video estimate and about 1.5 m in the present drawing. Those positions informed its placement and cannot validate it. Shared assumptions, motion, stitching, unknown camera attitude and the disputed vertical separation leave absolute locations uncertain by metres. In this model one red corner sits just 5 cm inside the section and two float spheres meet the plane. A small change in the fit would change the visible corners. Keep [BH-009](engineering/VERIFICATION.md#verification-cases) open pending independent dated controls.

### Descent line

The diver reports following a line on the way down and back up. A single red buoy appears in both recordings, separate from the two groups above the training frames. Four morning and eight afternoon observations gave site plan fits of (5.77, 11.66) and (5.76, 11.52) m. The drawing uses (5.75, 11.53) m with a diameter of 0.45 m. The two fits share controls. They do not constrain movement over time.

| Position | Observed bar center X, Y, Z in m | Drawn width | Heading from +X toward +Z | Rise and drop to junctions |
| --- | --- | --- | --- | --- |
| Upper | 5.43, −5.24, 12.01 | 0.93 m | 89° | 0.78 and 0.77 m |
| Middle | 4.91, −11.01, 10.60 | 0.93 m | 128° | 0.77 and 0.78 m |
| Lower | 4.86, −17.04, 10.81 | 0.87 m | 156° | 0.70 and 0.67 m |

These centers come from separate sightings. Joining them put a 19.6° slant from vertical into one free span. The upper bar turned by nearly 90° in another view. Across two passes, the lower bar moved about 0.85 m while 468 nearby fixed rock matches differed by a median of 0.033 m. In 18 views showing all three bars, a line projected through the upper and lower centers missed the middle one by a median of about 0.02 m on one pass and 0.03 m on the other. This checks the projected alignment only.

Edition 11 draws a single taut span from (5.75, 0, 11.53) m to the apparent contact with the slab at (4.947, −22.040, 10.977) m. Fifteen observations give a median sightline miss of 0.035 m and a 90th percentile of 0.089 m. Fits to the first and last groups differ by 0.10 m and share calibration. Intersect the span with each height above and below each bar to locate the junctions. Keep the two sloping cords above and two below. The centers of the drawn bars are (5.56, −5.24, 11.40), (5.35, −11.01, 11.25) and (5.13, −17.04, 11.10) m. The span tilts 2.53° from vertical. The central cut hides the buoy and retains about 26%, 39% and 70% of the bar lengths, respectively.

Nine views show the short bend ending under a lip at (4.918, −22.273, 10.852) m. The median and 90th percentile misses are 0.033 and 0.058 m. Four straight segments approximate a quadratic curve with control (4.886, −22.125, 10.867) m. Its midpoint lies about 0.04 m off its chord. The last digits reproduce the drawing. They do not establish site precision. Before the additional work near the line the closest rock was about 0.49 m from the contact and 0.62 m from the lower end. Keep the hatching behind the visible rope and leave the rock gap open when fill is off. The actual fixing, freeboard and cord thickness remain unresolved.

### Rock by the line

The [screened slab and rubble](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/228ef49c6ced6c46f7882deacc51cdd6be6f5604/rope-rock-v1.json) sit beside the lower bend. Combine two disjoint sets of 39 native views, using local height trials and normalized contrast at neighboring positions. Check agreement on both passes. In 21 more views, repeat those comparisons at the fitted position and with the surface moved vertically by ±4, ±8 and ±12 cm. Before the final selection the median score peaked at the fitted elevation for both groups. These extra views informed the selection and share camera calibration. The result describes repeatability in the reconstruction.

| Surface | Triangle area in model m² | Pieces joined by edges | Median difference between height fits |
| --- | ---: | ---: | ---: |
| Slab top | 0.364 | 19 | 0.0024 m |
| Rubble below | 0.727 | 21 | 0.0024 m |

The narrow side and the face in shadow failed those checks. Leave the gaps open. The closest modeled rock lies about 0.21 m from the apparent contact and 0.16 m from the lower end. A 3D point on the rock cannot identify the fastening. In the Spring guide the dot belongs to triangle 315,927, counting from zero. The central cut removes that marker. It intersects 42 other triangles in this addition.

Keep these samples out of the median at the shared floor pole. Including them moved the pole about 0.33 m and hid 1,364 of the 3,055 new vertices. Instead, subdivide the hatched backing on a local chart at the bend. Aim for edges of 0.08 m over the rock and 0.038 m close to the line. Recess the drawing at each projected rock sample by 0.106 m and taper the adjustment with distance. Use the outer bound of nearby constraints. These are display clearances. The [overlap test](../tests/blue-hole-slab.test.cjs) checks the full triangles against the backing at all corners of their projected intersections from above and from the drawing origin. Inverse depth is linear inside a projected triangle, so this comparison includes edges that cross between sampled vertices.

The [coverage grid](../tools/wall-coverage.cjs) gives 173 directions through the new rock. Eighteen already hit a previous surface. The other 155 add unique directions within 20–26 m. An older patch beside the line has a strong blue cast and obscures part of the rope at some angles. The viewer softens that cast within two metres of the marked slab, fading to zero at four metres. This display adjustment applies even without the optional colors. Keep the original colors in the model. A trial scale, rotation and translation of two older surfaces improved some local image matches. Independent checks on both machines found 1,177 intersecting pairs of triangles, including 18 against the new slab. Retain the earlier placement pending evidence that resolves these overlaps.

### Closing the visible gaps

#### Connected interior

**Interior repair · 25 December 2026.** In both viewers and the portable planner, leave **Estimated fill** on to inspect one continuous inner surface. The old backing, return strips and rock sheets could look solid while sharing no edges. Welding identical coordinates on those three sets left 761 groups. Extending more strips still leaves competing depths. The new drawing replaces those overlapping sets with one triangulation from the bank and bottom of the stairs to the floor.

| Input or output | What it represents |
| --- | --- |
| [Registered model](#one-model-in-metres) | The unchanged GLB and existing display exclusions. Hide estimates to see all the original display patches with their gaps, overlaps and isolated pieces. |
| [Construction guide](#section-and-drawing-conventions) | A broad shape for missing observations. The [three exchange fits](#pending-underwater-work) adjust this guide during generation only. |
| [Detailed drawing](../explore/joins.bin) | 95,883 vertices and 191,556 faces. 67,547 vertices refer directly to source positions. 93,315 complete source faces retain their original coordinates, vertex colors and IDs. The other 98,241 faces are striped estimates, including new triangles between existing vertices. |
| Simpler view during loading or on failure | 21,548 estimated wall and bed triangles with the same open boundary and stationary landmarks. No underwater rock target on this illustration. Hide estimates to inspect and measure the source. |

The [builder](../tools/build-joins.py) maps height and bearing around the center above Y = −9 m, then inclination and bearing down to a single floor. This separates the top of the V from its underside and avoids a split at the last bearing. The resulting disk controls sampling. Its coordinates have no meaning as site distances. Fit a range at several scales, weighting dense patches less heavily and reducing the pull of conflicting ranges. Preserve the observed faces at the marked stops, both sides of the ledge and the [29 formerly exposed edges](../tests/blue-hole-joins.test.cjs). Sample more densely near supported detail. Triangulate the disk, recover the boundary and selected face edges, then remove incompatible layers and resample the gaps. Smooth sharp reversals by changing only estimated positions. The grate, round lid and entry have local contact constraints.

**What the fit preserves.** Measure each of the 230,804 visible underwater source vertices to the closest point on the finished triangle surface. Median distance is 0.032 m, 95th percentile 0.359 m and maximum 1.912 m. There are 225 distances of at least 1 m. Several source sheets can occupy one direction at different ranges. These are one-way distances from the reconstruction. They cannot validate the unobserved areas or establish field accuracy. Original faces are concentrated in dense patches and cover about 227 of 2,819 m² of the illustration. Counts of triangles overstate that area. The [regression](../tests/blue-hole-joins.test.cjs) reports a change in this fit separately from a change in physical evidence.

**Where the edges meet.** The [topology test](../tests/blue-hole-interior.test.cjs) reads the two displayed face sets together. At every inner edge two triangles use the same vertex IDs in opposite order. The sole boundary has 208 edges, 81 at the concrete and 127 on the rest of the rim. With the entry installed, 130 edges meet the dry shoreline. The opening stays open. The grate strips stay clear of the bed, the underside of their backing stays covered and all 96 side faces of the round lid touch the bed. The line, bars, training frames and grate remain separate equipment. The actual fastening is unknown.

**What a visitor can pick.** Gold section strokes follow only displayed terrain faces. In Measure, gold patches identify selectable underwater observations on either setting. The ruler ignores striped faces and cannot reach through them. From display (10.8, −20.7, −4.6) m the original ray to rubble face 364682 passes within 0.016 m of a foreground corner. A nearer filled lip now blocks it. Raising the eye to Y = −19.5 m reveals the same face in both modes. Keep both sightlines. Never infer a passage from a gap in the source.

The [section](../tests/blue-hole-rim.test.cjs) follows 938 points on the fitted interior. With the detailed bank the plate has 1,065 points and 1,063 triangles. The fitted view has 354 underwater gold segments. Hiding estimates restores the historical source trace. [Repeat the turns](../tests/qa-browser/blue-hole/QA_PLAN.md#turn-response) and the [oblique views](#inspection-poses) with the cut and estimates in each combination.

#### Earlier return drawing · Editions 15–19

The following counts and rendering sequence refer to [source 42f1c4a](https://github.com/xasmodeanx/diveplanner-blueholenm/tree/42f1c4a), the baseline for the repair.

The hatched basin carries a continuous profile. Small pieces of mapped rock could still look suspended above it when turning along a wall. The first pass of the [offline builder](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tools/build-joins.py) looks outward from the basin center at Y = −9 m. Work on a sphere to keep the first and last bearings adjacent. Join nearby open edges with short triangles on the unoccupied side, then turn the remaining edges back into the illustrated wall. Reject long spans, abrupt changes in range and conflicts with the grate, lid, line and other fittings. The two bends let the surface start with the color and normal of the rock and turn toward the backing. Hatching continues across the estimates.

- The Edition 18 guide has 81,275 vertex slots and 162,142 triangles. Its outline shares 278 edges with the cut. The [separate file](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/explore/joins.bin) stores 49,699 edge anchors, 21,142 short bridges and 54,528 pairs of returning edges. After clipping, this adds 230,608 illustrated faces. None belong to the GLB.
- Of 56,588 candidate edges in the check from the center, 56,523 have a connection. The 65 remaining edges, backs of overlapping ledges and unseen surfaces are unresolved. This count describes the drawing from a particular origin. It cannot establish a watertight mesh.
- Edition 16 adds 27 interior views for edges where the center ray has no useful support. The [range check](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tools/joins-ranges.cjs) tests visibility along the sightline, including the terrain and deck. Only extend into nearby support behind a visible edge. The search stops at 0.66 m. Allow 1 cm of overlap at the backing and store offsets to the nearest quarter millimetre. In that edition the first 48,690 offsets and all short bridges survived by vertex or face identity. That pass added 1,008 edge pairs. Of the earlier partial strips, 119 now reach their full extent. A further 109 have only a near strip and 648 remain partial. Keep the recess, line and grate clear.
- Edition 18 makes the wet wall follow the dry polygon. The [renderer](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/explore/scene.js), [picker](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/explore/controller.js) and [range check](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tools/joins-ranges.cjs) use the inside of the outward-wound shell at grazing angles. Smoothing the normal for lighting once made the wall and its pick target disappear under the east slab. The rebuild retires two old bridges and adjusts 17 local offsets near the surface. Two anchors no longer need returns under the revised visibility test. Compare the new edge pairs in [tests](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tests/blue-hole-joins.test.cjs). The center count and counts of short strips above remain unchanged.
- In the [renderer](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/explore/scene.js), preserve visible rock and hardware pixels with the stencil buffer. Draw the shell before the returns. Clear the marker only where the shell is actually in front of an earlier solid. Otherwise a fragment of the far wall can keep a strip from appearing on the near wall. A shared 40 cm lighting grid, rock grain and shallow water light ease the change of material without counting new observations. Skip these extra triangles when the buffer or verified file is unavailable. Restore the original drawing if compilation fails. Hiding estimates removes the additions. The [ruler](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/explore/ruler.js), picks, camera targets, direction counts and rock section use the original inputs. Check separation and visibility in [model tests](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tests/blue-hole-joins.test.cjs) and [browser replay](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/42f1c4a/tests/qa-browser/blue-hole/QA_PLAN.md).

### Round lid and loop

A different line rises from a pale circular object near the floor. Its top in display coordinates is near (14.944, −22.016, −3.644) m. The fitted radius is about 0.26 m and exposed height about 0.31 m. The short loop bows away from the straighter upper segment. Compare the positions in views withheld from the fit. The two median discrepancies fell from roughly 8–9 cm to 1–2 cm. Trace only the visible part above the loop. Its upper attachment and the purpose of this object are unknown. The bend beside the [separate rock](#rock-by-the-line) is over 4 m away.

The [second review of the two strokes](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/5af12524d9c252457a1f130e162e9a4b482f8da2/illustrated-terminal-v1.json) distinguishes them in ten accepted simultaneous pairs. The 18 views of the bar planes favor the slab. The visible bend is about 4.29 m horizontally from the round lid. One recording resolves the dark end. Two fits to it differ by about 20 cm. A diver describes a bucket-shaped concrete anchor. Edition 19 shows the short bend and the separate lid. The [proposed illustration](#pending-underwater-work) places a partly buried end under the lip. The fastening remains unknown.

For a renderer check, rotate the site coordinates above into **display metres** (Z, Y, −X). The red buoy at (11.530, 0, −5.750) and the three horizontal bars share a taut line to (10.977, −22.040, −4.947). The short bend ends at (10.852, −22.273, −4.918). Measure the 4.29 m separation from this last point to the lid in the horizontal plane. Preserve the bend and the lid’s separate strand in the [slab](../tests/blue-hole-slab.test.cjs) and [fixture](../tests/blue-hole-fixture.test.cjs) checks.

The [visibility check](../tests/blue-hole-fixture.test.cjs) preserves the original triangles in the source file. Exclude 84 faces in the fitted cylinder with a 7 cm allowance above the rim and 47 foreground triangles contradicted by repeated sightings of the lid, loop or background. Some obstructed the observed object by more than 0.39 m. These 131 faces covered about 0.57 m². Together with the shelf and ground screens this removes 822 faces and leaves 534 unused vertices. Exclude those vertices from fits as well.

### Above the water

#### Grounds and buildings

The [grounds builder](../tools/build-grounds.cjs) pins the screened site plan and exclusions from `0bc18f6`, land from `7c25540`, picnic structures from `5c90acb`, bathrooms and west outbuilding from `af26ece` and Convention Center from `4bd63d4` on `terrain-exchange`. Use the [pinned rebuild](#rebuild-the-illustrated-grounds) to verify these inputs together. Each site position becomes display (Z, Y, −X) once. The [three shades](../tools/shades.cjs) are built in that final frame. The 891,402-byte drawing contains 36,342 vertices after material splits, 50,507 triangles and 342 planting positions. It meets all 192 outer bank edges exactly.

The [ground layer](../explore/grounds.js) replaces the simple surroundings while visible. It combines the 199.2 by 163.6 m illustrated site, contact shadows and three light directions. It uses the same camera, reflection and north as the pool. No change to the source mesh, wall imagery, measured coverage or ruler. Cutaway, measurement or hiding estimates removes this layer. A failed transfer keeps the simpler drawing. The structures, road markings, planting, materials and shadows are estimates. No current access or position follows from them.

#### The cliff and entry

The [illustrated bluff](../explore/rim.js) continues across the western cutout, the recorded nose and the shoulders of the east wall. The yellow rail follows the rise. The short flight above the rock belongs to the upper wall. It is separate from the broad entry stair on the other side of the pool. Compare views across the water and up from the base of the projection. The recesses, exact beds, rail height, planting, joint spacing and upper stair count are artistic estimates. Do not infer a place to jump, swim or stand from them.

The first wet tread meets the next riser and both jambs. Four dry rises and three rails lead to the broad landing. The [builder](../tools/build-rim.cjs) validates the east, west and access pieces from the exchange through `bb234c0` and rotates each into display metres. A former temporary slope left a deep notch at column 48. The [crest correction](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/1005aa304043aeaae9d033c03dc43a56a500cc89) adjusts 371 east and 406 west positions, including the 14 common interior rows. It keeps both ends of the seam and the recorded ledge fixed. Both sides are checked before splitting vertices for different finishes.

The detailed illustration replaces the 5,760 simple surround triangles with 51,961 faces. It joins the retained masonry and ledge in the GLB at zero-based face indices 150,082 through 155,908 inclusive. They meet 444 positions and 446 edges on the recorded masonry and 624 positions and 631 edges on the nose. Welding exact positions across materials gives 29,068 points and 57,788 triangles. The [ring check](../tests/blue-hole-rim.test.cjs) leaves only the 192 waterline edges and 192 outer edges open. The underwater drawing originally cut across 34 corners. The widest gap was 0.211 m. The new 130 wet edges, including the three concrete returns at the entry, follow the same boundary as the 192 dry edges within 0.01 mm in the model. That tolerance describes numerical agreement only.

Suppressing just the 435 historical faces in direct contact still left the old hillside above the path. For the detailed display the [rim reader](../explore/rim.js) suppresses all 2,105 competing historical ground faces inside or crossing the crop. They are separate from the 822 earlier exclusions. Restore the historical index, light samples and original surround together on fallback or when estimates are hidden. The reflected bank follows the displayed ground. Only one east entry is visible at a time. The earlier version remains the fallback. Check the bank revision as well as the GLB digest. A cached pre-stair model has the same GLB but no index for the entry jambs.

The wall triangles wind outwards. Render their inward faces and use the same face direction for picks and label blockers. Smoothed normals affect light. An earlier guide folded three times within 7 cm on the ray from (0.946, −4.174, −4.793) near (1.61, −3.13, −3.53). Edition 18 used an additional 0.02 smooth-normal threshold to hide the second face. Both new surfaces remove the fold in the geometry. Check the [ray](../tests/blue-hole-rim.test.cjs) and [actual display](../tests/qa-browser/blue-hole/depth.cjs) separately.

The east concrete top measures 1.16 × 1.28 m in the drawing. Its height is 0.765 m and the leading edge is 0.15 m thick. About 0.90 m of the top projects over open air before the wall. The rear connection and structural thickness are estimated. No dimensions here establish field clearance or access.

The [skylight calculation](../tools/rim-light.cjs) samples 80 directions over the dry rock on a 1,280-square depth grid with 55 mm of shading tolerance. This produces one byte of light per display vertex and per original ledge and masonry vertex. The brow and the underside of a shelf can be the same material with different exposure. A grain field crosses the shared edge. Leaf sprays, the water reflection and all lighting are local illustration. They contribute no depth or texture evidence.

### Inspection poses

Use display metres. Each row specifies the eye and target. Field of view is vertical. Revisit the same angle with an intact model, a cut and estimates hidden. Check the live turn between poses at grazing angles, including the end of the stair landing, the underside of the V and texture changes along the bed. Compare both faces. Look for detached sheets, missing recesses and surfaces that cover the line or grate.

#### Across the pool

| View | Eye → target | Canvas and field | Inspect |
| --- | --- | --- | --- |
| From the entry | (2.34, 1.94, −2.8) → (21.7, 0.92, −2.4) | 830 × 518 · 49° | Yellow rail, stair notch, hanging shrubs and reflection |
| From water level | (15.2, 0.78, 0.56) → (18.7, 1.67, 4.15) | 830 × 518 · 69° | Undersides, shadow, shallows and the waterline |
| From the stairwell | (1.75, 1.46, 2.27) → (−1.69, 0.31, −1.61) | 820 × 512 · 64° | Wet concrete must cover pixel (433.5, 482.5) |
| Beneath the raised east entry | (6.02, 0.15, 3.04) → (5.7, 0.67, 6.25) | 820 × 512 · 54° | Follow the wet wall around the bend |
| Pale blade | (13.8, 10.2, −4.45) → (20, 2, −3.7) | 820 × 512 · 64° | Inspect the transition at the lip from above |

In the focused phone map, choose **East entry**, focus the canvas and press Down three times. Check for a detached mint-colored strip above the pin. An additional diagnostic eye at (4.1, −6.35, −2.5) looking at (3.1, −4.01, −1.04) lies behind the illustration. Check separately whether the visitor can reach that pose through the controls.

#### Under the ledge

Use a 390 × 742 canvas at 39°. Edge pairs refer to the original vertex IDs. Run [depth.cjs](../tests/qa-browser/blue-hole/depth.cjs) for the 13 rendered views. Retain the separate [edge checks](../tests/blue-hole-joins.test.cjs). These eight edges are a subset of the automated checks. The left lip follows three consecutive edges. A single bridge over the two intermediate vertices would leave the wrong profile.

| View | Eye → target | Edge pairs |
| --- | --- | --- |
| Above the V | (8.5, −0.12, −3.7) → (3, −3.9, −2) | 120862–120845, 105532–105534 |
| Side of the V | (6.2, −3.9, 1.4) → (4, −4, −2.7) | 120853–120854, 105477–105463 |
| Below the V | (8, −6.6, −3.3) → (2.9, −3.7, −1.9) | 105265–105275 |
| Left lip | (7, −6, 2.9) → (2.5, −3, 2.9) | 236249–236250, 236250–236251, 236251–236252 |

See [BH-T024](engineering/VERIFICATION.md#verification-cases) and the [browser plan](../tests/qa-browser/blue-hole/QA_PLAN.md#exercise-the-shared-scene). The former strips at these edges did not address other approaches. Check the new surface over the whole turn. Keep truthful openings and the visibility of hardware when smoothing a transition.

### Pending underwater work

**Exchange checked through df5d762.** The [Windows handoff](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/df5d762d3c12dccb2d411f30e38653870fcc3e58/windows-handoff-bh024.md) uses Edition 18 source `c8e7605` and joins starting `ee7577c1a006`, both unchanged in Edition 19. Check for newer work before another transfer. The [connected interior](#connected-interior) incorporates three numeric adjustments as inputs to the fit. The old strips and stencil experiment are superseded. The bucket remains pending.

| Exchange revision | Transfer | Use in this checkout |
| --- | --- | --- |
| `c615e29` | [Crown](../tools/terrain/wet-crown-v1.bin) | Used 475 exact matches to adjust guide Z behind the crown. |
| `bb23a3f` | [Landing](../tools/terrain/wet-landing-v1.bin) | Used 2,458 matches to adjust guide X under the landing wing. The concrete edge stays fixed. |
| `eec64ec` | `wet-v-visibility-v1` | Superseded. The new disk preserves the ledge from above and below without stencil masks. Compare the recesses in motion. |
| `5f13903` | `illustrated-bucket-v1` | Keep the [short bend and separate lid](#round-lid-and-loop). Test the low interior view, the other tether and the view with estimates hidden. |
| `df5d762` | [Reverse wall](../tools/terrain/wet-reverse-v1.bin) | Used 218 matches to adjust guide Z. Check the reverse view and material change. The former row and strip IDs no longer describe the displayed surface. |

The three local inputs contain only little-endian 32-bit floats. Each row is the old display XYZ in metres followed by the replacement coordinate on the indicated axis. The builder requires a unique exact match and 3,151 disjoint positions. The original guide XYZ bytes have SHA-256 `2ea5db0b617f222a15eba3c2bc77ff19a7fa093f50242f81039df41d9710a417`. The corrected guide must match `6bd7d6d6f079d80d6126dcd8b73ba5f0b014a025da434a8fda063ed29aec6a69`. The local comparison also matched 1,029 crown, 5,134 landing and 502 reverse incident triangles to the exchange. Reject an ambiguous key, a changed mask or a failed digest. These coordinates influence the fit. They add no observed geometry.

Retain the original GLB, coverage, masks, equipment and source colors. Inspect the detailed, simplified and estimates-off views separately. Exercise both viewers and the portable file. Use additional source analysis only for an observation that could materially change the drawing.

### Section and drawing conventions

The [plan trace](../explore/model.js) approximates the surface opening from 2016 returns, [USDA NAIP aerial context](https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip) from 2022-06-04 (tile `m_3410403_se_13_060_20220604_20221012`, [federal imagery service](https://imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP_plus/ImageServer), item 376519) and 2026 entry controls. The trace stores grid offsets from (529840, 3866490) and a fitted recess in site coordinates. No aerial photograph is distributed. The older outline predates a reported 2024 wall change. The area centroid is approximately (X 3.664, Z 11.175) m. Keep that reference centroid fixed to compare sections and directional coverage. The refined bank in the illustrated outline changes the plan centroid to approximately (3.613, 11.171) m. The section is within 5 mm of that second center along Z. Neither centroid establishes a surveyed center.

**A later aerial check.** The 30 cm [USDA NAIP tile of May 8, 2024](https://planetarycomputer.microsoft.com/api/stac/v1/collections/naip/items/nm_m_3410403_ne_13_030_20240508) (`m_3410403_ne_13_030_20240508`, EPSG 26913, [item 115696](https://apps.geo.fpac.usda.gov/geo-imagery/rest/services/naip/conus_naip/ImageServer/115696)) also predates the [reported wall change](https://www.route66news.com/2024/08/22/blue-hole-in-santa-rosa-to-reopen-on-aug-30-for-scuba-and-free-diving/). In the same offset convention, crop to E −24 through +10, N −15 through +20 m. For each threshold from 75 through 110 in steps of 5, keep the largest four-connected area with near-infrared values below that threshold and fill its internal holes. Compare with the fixed outline at pixel centers without fitting a translation. Intersection divided by union is 0.908–0.919. Including 60, 65 and 70 lowers the minimum to about 0.82. Shadows and mixed pixels at the steps can change the mask. This checks the general opening shape only.

Apparent red and white groups in that aerial image project to site (X,Z) near (−0.6, 11.4) and (10.1, 18.4) m. The separate 2026 white float fit differs by about 4 m. Registration and feature identification are uncertain. Do not infer when equipment moved or force the current positions to match an older image.

The cut is vertical through Z = 11.175 m, parallel to the entry axis. It retains the entry and lowest observed area. The renderer turns all positions and the opening together by a quarter turn, (X, Y, Z) to (Z, Y, −X). A single plane cuts the land, stairs, water, equipment and rock. The 19.5 m display radius crops land in the section. The intact view extends the illustration with a [local height grid](../explore/ground.js), paths, trees and shade structures. An original drawing uses the 2024 aerial context for approximate layout. It does not depict current facilities or access. Rebuild the optional surrounding relief with `python3 tools/build-context.py tile.laz /fresh/folder/ground.js`, using the 2016 tile and the Python packages for the [historical ground](#rebuild-the-historical-land-study) plus SciPy. Compare with the tracked grid. At 2 m spacing take the median of nine nearby ground heights, rounded to 0.1 m. Leave a gap when the ninth sample is over 9 m away. No images or tiles load at runtime. The detailed section follows two connected bank profiles of 58 and 67 segments. With the Edition 18–19 backing the section face had 406 points and 404 triangles. For the current local plate see [the connected interior](#connected-interior). On the original source trace gold follows the 1,553 underwater triangle segments. The earlier ground adds 45 segments when displayed, giving 1,598 before occlusion. Of the underwater segments, 126 come from the high rock face. The equipment contributes none. The first six additions contribute 45 underwater segments and two subsequent faces contribute 94. The reverse wall contributes 77, the slab group 42, the new afternoon wall 29 and the separate rubble 82. Neither addition in Edition 14 intersects this cut. A cross section in the perpendicular direction intersects fewer underwater triangles. These counts cannot establish continuous coverage.

**Original construction guide.** Hatching marks an estimated surface. Share the pole vertex and preserve the open rim and stair edges during refinement. Trace the plate and its dashed outline along all 278 shared edges on the refined cutting plane. Leaving the original outline in place put it up to 0.20 m away from the revised hatching. Use 96 directions around the center at Y = −9 m and 36 angular intervals between the opening and the downward ray. Estimate a radius from the median in cells with four or more observations. Relax missing values between those anchors, the lip and a central floor estimate. At the opposite overhang, nine stone tracks from 47 observations in 18 above-water views suggest that the wall near the water sits about 3 m farther out than the top edge. Carry the fitted recess through the waterline near 26–34° in display X,Z, then bring the profile back toward the submerged controls. Draw the rim separately so the projecting rock stays visible above the water. There is no evidence here for the depth of the recess. Where the ground survey has holes, a separate striped underlay interpolates eight nearby ground heights. The brown cross section is a diagram behind the observed rock. These additions can cross real surfaces. They contribute no vertices to the GLB, depth controls or measurements. They depict neither mapped rock contacts nor known passage shapes.

### Rebuild the published GLB

Use Git, Python 3 with the standard library and Node.js 24. The `returns-v1` input is tracked beside the builder in `tools/terrain`. The [builder](../tools/build-model.py) verifies every input digest and emits one binary with opaque colors. The [tests](../tests/blue-hole-model.test.cjs) compare each joined position, local face and color against registered array digests after applying the [shelf adjustment](#reconciling-the-shelf). They also check each of the original eight surfaces against the review transfers. Maximum component differences were below 0.0014 m for quantized video positions and 0.000003 m for the ground. This checks transfer precision only.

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
git show b56147d0f627f8c6a5fc353e2b2e0e04bc83dd33:wall-parallax-v1.glb > "$out/wall-parallax-v1.glb"
git show e861d951451fbf2902683b679806cd4a31af28b0:wall-crosslight-v1.glb > "$out/wall-crosslight-v1.glb"
git show 7d7465eb0136830dcc7bcb22a9f7728fce6e2cfd:wall-reverse-v1.glb > "$out/wall-reverse-v1.glb"
git show 228ef49c6ced6c46f7882deacc51cdd6be6f5604:rope-rock-v1.glb > "$out/rope-rock-v1.glb"
git show 897cc7a470e9ed596da81d914e66266234450f5d:wall-sweep-v1.glb > "$out/wall-sweep-v1.glb"
git show 897cc7a470e9ed596da81d914e66266234450f5d:wall-morning-v1.glb > "$out/wall-morning-v1.glb"
git show 897cc7a470e9ed596da81d914e66266234450f5d:rope-scree-v1.glb > "$out/rope-scree-v1.glb"
git show f60731630bcdef9b3b31e563f6761b367d507f09:bed-motion-v1.glb > "$out/bed-motion-v1.glb"
git show f60731630bcdef9b3b31e563f6761b367d507f09:wall-motion-v1.glb > "$out/wall-motion-v1.glb"
git show ed8a3935bd6c62db64270b63d5d4951d4821ccca:wall-strata-v1.glb > "$out/wall-strata-v1.glb"
git show 7a7cc6c3e37c971a91d1c175ce97d9ba2c7f2ab9:wall-crown-v1.glb > "$out/wall-crown-v1.glb"
git show cf96db566c1bf157fe8e8f6edede95c5730bda5c:entry-rock-v1.glb > "$out/entry-rock-v1.glb"
git show f9d54d98036da35e93fbfa8f7e1425cfe0b68ff2:entry-lip-v1.glb > "$out/entry-lip-v1.glb"
python3 tools/build-model.py "$out" "$out/blue-hole.glb"
cmp "$out/blue-hole.glb" explore/blue-hole.glb
git show 2b7d60c4f1378e6da6703a34c68be33d551a1a72:upper-wall-v1.zlib.b64 > "$out/upper"
python3 tools/build-floor.py --layer upper "$out/upper" "$out/upper-wall.json"
cmp "$out/upper-wall.json" explore/upper-wall.json
node --test tests/blue-hole*.test.cjs
```

Expected output is 8,439,604 bytes, SHA-256 `3b0ea9aa3b4a59b165db343690f7c40f4544a03eb2a85362bdebb6e647c0c118`. Verify the static package with the [browser replay](../tests/qa-browser/blue-hole/QA_PLAN.md). Keep the pinned exports on the exchange branch.

### Rebuild the wall colors

The model keeps its own colors. The [wall packer](../tools/pack-wall.cjs) uses Node.js 24 and Python 3 with Pillow only during the build. The [reader](../tools/read-wall.py) verifies the five detail images before decoding. The packer and [color builder](../tools/wall-tones.cjs) each verify a separate numerical input. The packer reads `explore/blue-hole.glb` in the checkout. First compare it with the separate rebuild above. Use a Python environment that provides Pillow in isolated mode, for example a virtual environment with Pillow installed. Use the repository root and an empty directory.

```sh
set -eu
out=$(mktemp -d)
git fetch --no-tags origin terrain-exchange
for part in rock-color rock-support estimate-color estimate-support
do
  name="wrap-$part-v2.png"
  git show "160810a9da163b159a8e9269d13efc93e0729e19:$name" > "$out/$name"
done
"${PYTHON:-python3}" -IB -c 'from PIL import Image'
git show f114c0a03d344e11da2c85fdbfadd33b05ed0004:wall-tone-v1.json > "$out/wall-tone-v1.json"
git show f7934854ac91fca086528604bf0e46b22d9ab245:rock-tones-v2.json > "$out/rock-tones-v2.json"
git show beb216ec870836fe26702ff8ba157443a0dcda32:wrap-detail-v3.png > "$out/wrap-detail-v3.png"
node tools/pack-wall.cjs "$out" explore/wall.bin --check
```

To generate a fresh file, give the packer a new output path and omit `--check`. The checked build used Node.js 24.22.3 on Linux with zlib `1.3.2.1-motley-285e94b`. Compression may differ on another platform. Expect one gzip member of 1,281,395 bytes, SHA-256 `ce82fb2a94c110ace91ec03936f71065d4e28f82d801b8097c3ac353aecf9382`. The 4,403,520 decoded bytes have SHA-256 `154dc3fb5484a584a4e261a6e5bc09d377ab359262fbc0b1be8267b64bd005d1`. Investigate any difference before updating the [runtime pins](../explore/wall.js). Test both the gated projection and the [fallback](../tests/qa-browser/blue-hole/QA_PLAN.md) on the rebuilt site.

### Rebuild the illustrated joins

Use a Python environment with NumPy and SciPy, and Node.js 24. The reference build used Python 3.12.16, NumPy 2.3.5 and SciPy 1.16.3. Use a little-endian host. This offline step uses the checked-in model, exclusions, guide and [three numeric controls](#pending-underwater-work). Neither Python nor a terrain service is needed in the browser.

```sh
set -eu
out=$(mktemp -d)
"${PYTHON:-python3}" tools/build-joins.py "$out/joins.bin"
cmp "$out/joins.bin" explore/joins.bin
node --test tests/blue-hole-joins.test.cjs tests/blue-hole-interior.test.cjs tests/blue-hole-rim.test.cjs
```

Expect 1,580,454 bytes with SHA-256 `203e2139de8dc312961413338a93771fba49586322840b0201c9de3198313ed3`. The [reader](../explore/joins.js) checks this digest. The BHJ2 header contains six little-endian 32-bit words giving the magic, vertex count, source vertex count, source triangle count, estimated triangle count and section point count. The remaining blocks store source vertex IDs, estimated XYZ triples, source face IDs, section YZ pairs and estimated triangle indices. IDs use unsigned 32-bit words, coordinates use 32-bit floats and the final indices use unsigned 16-bit words. Ordering estimated points and shared edges first keeps those indices small. The rendered mesh uses 32-bit indices.

If the model changes, check the original mask and controls before accepting a different fit. Verify both sides of the cut, the two loading orders and the [turn cases](../tests/qa-browser/blue-hole/QA_PLAN.md#turn-response). Keep the size and digest in the model, both paired checks in [staging](../tools/stage-explore.py) and the corresponding tests together. The previous Edition 18–19 joins had 1,485,132 bytes and SHA-256 `ee7577c1a006515dd69b43ba3c727fb3c14d754c4bf2e32cdcc50661b03c3ab0`.

### Rebuild the illustrated cliffs

Use Node.js 24 and an up-to-date local copy of the `terrain-exchange` Git history. All four transfers are numeric. No album or recording is needed. In a POSIX shell, start from the project root.

```sh
set -eu
out=$(mktemp -d)
for file in topside-east-v1.glb topside-east-v1.json topside-west-v1.glb topside-west-v1.json \
    topside-access-v1.glb topside-access-v1.json topside-crest-v1.bin topside-crest-v1.json
do
    git show "1005aa304043aeaae9d033c03dc43a56a500cc89:$file" > "$out/$file"
done
node tools/build-rim.cjs "$out" "$out/rim.bin"
cmp "$out/rim.bin" explore/rim.bin
node --test tests/blue-hole-rim.test.cjs
```

The [numeric reader](../tools/site-packet.cjs) and compiler verify descriptor and input digests, pinned edges and both adjusted position arrays. Expect 933,393 bytes with SHA-256 `155bca15496488522d5b93a4213caf4f842ce547d728350f0a141211ed301bc8`. BHR2 contains a header, historical face IDs, positions, RGB and class bytes, triangle indices and light samples. Staging also checks the model and overlay together. Run [cliffs.cjs](../tests/qa-browser/blue-hole/cliffs.cjs) against the combined local stage for arrival order, recovery and reflection.

### Rebuild the illustrated grounds

Use Node.js 24, Git and the screened `terrain-exchange` history. The following single revision contains the four matching GLBs and all six descriptors. From the repository root in a POSIX shell, run

```sh
set -eu
out=$(mktemp -d)
rev=4bd63d4ae6031b26612f3d11ac005aa9b2edf4d3
for part in plan keepclear ground center northwest picnic
do
    name="campus-$part-v1.json"
    git show "$rev:$name" > "$out/$name"
done
for part in ground center northwest picnic
do
    name="campus-$part-v1.glb"
    git show "$rev:$name" > "$out/$name"
done
node tools/build-grounds.cjs "$out" "$out/grounds.bin"
cmp "$out/grounds.bin" explore/grounds.bin
node --test tests/blue-hole-grounds.test.cjs tests/blue-hole-shades.test.cjs
```

Expect SHA-256 `30ae38c3aefb2895c49199f6b0f3ddd8e2f0fef6ddd2659c85923aad40798386`. The [reader](../explore/grounds.js) pins the data and its matching rim. Verify the [site joins](#grounds-and-buildings) and [both local maps](../tests/qa-browser/blue-hole/QA_PLAN.md#stage-and-run). A good file digest cannot establish recognition, building placement or current access.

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

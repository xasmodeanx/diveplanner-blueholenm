# Blue Hole · Terrain evidence

[Open Explore](https://xasmodeanx.github.io/diveplanner-blueholenm/) and choose a view. Most models have independent coordinate frames. The floor and rising rock share a provisional scale. The bottom point study tests one possible alignment of the ledges and slope. The viewer fits each model to the screen. Two models that look the same size may have different dimensions.

## What the views show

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

The five video surfaces come from corresponding features in overlapping frames, with adjusted vertex colors sampled from the visible material. X points right in the reference image, Y up and Z toward the camera. Each has its own arbitrary unit before any trial placement. No common gravity or north is assumed. Discarded or inconsistent observations leave holes. The static payload excludes the original recordings, people, audio and personal records.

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

[The opening view](https://xasmodeanx.github.io/diveplanner-blueholenm/?view=terrain&edition=5) collects three layers of the same partial underwater reconstruction. The morning and afternoon passes overlap on rock. Their alignment with the rim remains unknown. Gaps, discontinuities and overlapping faces can appear where the observations end. Select **Dive floor** to see only the initial afternoon study. **Morning wall** remains available in its original local coordinates.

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

[Compare the two shores](https://xasmodeanx.github.io/diveplanner-blueholenm/?view=shore&edition=5). The camera moves from **Overview** to **Entry** or **Outcrop** without stretching the pieces. The gold steps are a fit. No geometry fills the interval between steps and wall or between shores. The horizontal separation of the stonework and outcrop patch centers is roughly **25 m**. The centers depend on which faces were reconstructed. This estimate cannot establish the pool diameter, depth, a shoreline or a route.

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

Acceptance of [BH-005](engineering/VERIFICATION.md#verification-cases) also requires independent, dated checks at the rim, walls and floor. The 2016 survey cannot supply those checks for a 2026 basin. Keep unobserved surfaces, contemporary platform positions and geological interpretations open.

## Bottom alignment trial

[Bottom points](https://xasmodeanx.github.io/diveplanner-blueholenm/?view=bottom&edition=5) starts with individual observations. The 264-view reconstruction originally contained 32,028 points. The public subset of 2,021 excludes poorly supported regions and potential equipment, people and props. A second screening removed 49 points near lines and a chest before publication. Disconnected groups at the restricted boundary remain excluded. Dot colors encode relative height within this fit.

The first camera model gave incompatible motion scales. Fitting focal length and radial distortion improved agreement. Reconstructing from 127 views recovered the broad horizontal arrangement, but reversed the relative height of the two areas. Both trials reuse footage. Neither provides independent survey control. The local Y axis is approximately up. X follows the horizontal component of image right in the ledge reference. Z completes the right-handed frame. There is no established north or depth datum.

**Rocks** uses two separate similarity transforms in [terrain.js](../explore/terrain.js). Recover each original vertex from its individual viewer coordinates. Multiply the column vector by the three matrix rows, add the translation and apply the point frame’s display transform. The labels mark estimates of the two area-weighted centers. The two original triangle sets remain separate. **Slice** hides both surfaces and selects a band spanning 16% of the local X range. It does not close gaps. An empty band has no selected observations.

Checks cover non-coplanar samples, vertex means, boundary inclusion, empty bands, invalid inputs, late responses, failed surface loads and retry. These establish rendering consistency only. The sparse view has no physical distance or depth labels.

### Dive floor

[The original floor view](https://xasmodeanx.github.io/diveplanner-blueholenm/?view=floor&edition=5) shows a denser reconstruction using overlapping video observations. Two fingers pan or zoom. With the canvas focused, Shift and the arrow keys pan, the arrow keys rotate, plus and minus zoom, and Home resets. On touchscreens, use the circular reset arrow to find the floor again.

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

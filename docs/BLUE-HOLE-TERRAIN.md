# Blue Hole · Terrain evidence

[Open Explore](https://xasmodeanx.github.io/diveplanner-blueholenm/) and choose a view. Every model has its own coordinate frame. The viewer fits each model to the screen. Two models that look the same size may have different dimensions.

## What the views show

| View | Evidence | Vertices | Triangles | Use and limit |
| --- | --- | ---: | ---: | --- |
| Land survey | USGS airborne lidar, 2016-10-05 | 3,304 | 6,246 | Historical land elevations and grid distances in metres. The opening includes missing data. |
| Rock ledges | Afternoon video, 2026-06-27 | 10,269 | 17,830 | Underwater fragment |
| Rocky slope | Afternoon video, 2026-06-27 | 11,587 | 20,575 | Underwater fragment near a rectangular block |
| Morning wall | Morning video, 2026-06-27 | 7,123 | 12,025 | Underwater fragment with possible stretching near edges |
| Outcrop | Afternoon video, 2026-06-27 | 1,949 | 3,295 | Above water |
| Stonework | Morning video, 2026-06-27 | 1,482 | 2,532 | Above water near entry |
| Stairs | Morning video, 2026-06-27 | 22 | 20 | Fitted portion from wall toward center rail. Illustrative color. |
| Basin size | [June 1999 assessment, p. 22](https://www.env.nm.gov/wp-content/uploads/sites/25/2019/10/LakeWaterQualityAssessments2001.pdf#page=22) | — | — | Rings compare two approximate widths and a depth. They cannot place any fragment. |

The five video surfaces come from corresponding features in overlapping frames, with adjusted vertex colors sampled from the visible material. X points right in the reference image, Y up and Z toward the camera. Each has its own arbitrary unit. No common gravity or north is assumed. Discarded or inconsistent observations leave holes. The static payload excludes the original recordings, people, audio and personal records.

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

An independent cross-check matched all 3,304 vertices to their source coordinates and checked upward triangle winding. The retained elevations run from 1401.70 to 1408.10 m. No depth is derived from these elevations. None of the video surfaces has been registered to this survey.

## Next tests for 1:1 reconstruction

Find stable, non-collinear landmarks around the rim that appear in both the survey and recordings. Check for changes since acquisition. Fit a uniform scale, orientation and position with redundant observations and reserve separate landmarks to measure residuals. Test repeated underwater passes for consistent parallax before combining them. Compare the motion estimate against the [timing and grip observations](engineering/CONSTRAINTS.md#checking-timing) with clock and hand-position uncertainty. A wrist reading is not a camera position. Retain local models if a fit fails.

Acceptance of [BH-005](engineering/VERIFICATION.md#verification-cases) also requires independent, dated checks at the rim, walls and floor. The 2016 survey cannot supply those checks for a 2026 basin. Keep unobserved surfaces, contemporary platform positions and geological interpretations open.

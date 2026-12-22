# Blue Hole · Terrain sources

Use the [Blue Hole evidence record](BLUE-HOLE-TERRAIN.md#one-model-in-metres) for the reconstruction, [observations and estimated surfaces](engineering/CONSTRAINTS.md#terrain-preview-limits), [inspection poses](BLUE-HOLE-TERRAIN.md#inspection-poses) and [remaining underwater work](BLUE-HOLE-TERRAIN.md#pending-underwater-work). The [central section and intact model](engineering/ARCHITECTURE.md) share a metric coordinate system.

## Source references in the comparison code

The older [grid](../src/grid.js), [extraction tool](../tools/extract_grid.py) and [photo transform](../src/geography.js) still refer to this path. They use separate Colorado inputs. Neither the raster nor the aerial traces locate anything in Santa Rosa.

- [Reclamation RISE 133939](https://data.usbr.gov/catalog/4596/item/133939) supplies the five-foot grid. See the [archived extraction and coordinate notes](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/3615369c693ff86e1e0f6f9c809baed99450e48e/docs/TERRAIN.md#sources-and-reproduction).
- The 960 × 864 USGS NAIP Plus crop uses Web Mercator (EPSG:3857). Its bounds in metres are `-11661716.1172,4617622.0283,-11661410.3691,4617897.2016`. The transform maps image edges to local grid feet. The image date and water level are unresolved. See the [original crop and limitations](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/3615369c693ff86e1e0f6f9c809baed99450e48e/docs/TERRAIN.md#L33-L45).

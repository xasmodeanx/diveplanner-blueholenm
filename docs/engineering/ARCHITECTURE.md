# Blue Hole · Architecture

- **Scope** Terrain preview and proposed full-site boundaries. Planner remains inherited.
- **Status** current
- **Basis** [Operating limits](CONSTRAINTS.md), [requirements](REQUIREMENTS.md) and [Plan 4a architecture](../juniper-4a/ARCHITECTURE.md).
- **Format** 1

## Context

| Boundary | Dependencies | State ownership |
| --- | --- | --- |
| Existing checkout | [Juniper page](../../index.html), classic scripts, optional scene imports and local vendors | The browser document owns the plan and presentation. Existing site data describes Pueblo. |
| Research to distributed content | Dated site evidence, rights and a recorded interpretation | Source recordings remain private. Public assets must stand on their own. |
| Static site to visitor | Distributed resources only for the planner | A connection to the site's own host may be needed for initial delivery. No agreement yet on an offline first launch. |

## Components and interfaces

| Element | Responsibility | Inputs | Outputs | Failure behavior | Check |
| --- | --- | --- | --- | --- | --- |
| Adventure and characters | Present the guest's clear-day view | [Buddy art](../../assets/divers.webp), supported site features, viewpoint | Surface sightline and accessible description | Preserve descriptions when graphics fail. Review the visual effect independently. | BH-001, BH-002 |
| Basin and landmarks | Relate the same place to both views | Dated observations, independent controls, scale and uncertainty | Rim, walls, floor, platform positions and restricted boundary | Keep unsupported geometry unresolved. Reject invented precision. | BH-005, BH-006, BH-007, BH-009 |
| Explorer | Distinguish the intact site and the explanatory section | Basin references, cut position, orientation and visible features | Full 3D and central cutaway | Keep cut surfaces distinguishable from physical openings. | BH-003, BH-004, BH-007 |
| Distribution | Serve a complete site | Reviewed assets and [Explore staging](../../tools/stage-explore.py) or [inherited staging](../../tools/stage.py) | Static package | Identify missing resources locally. Never substitute a remote tile. | BH-008 |
| Explore preview | Inspect one proportionally scaled model | [Model builder](../../tools/build-model.py), numeric GLB, Three.js r128 and OrbitControls | One scene, orbit target and central section | Reject invalid data before display. Provide notes and reload when graphics fail. | BH-010, BH-011, BH-018, BH-019, BH-020, BH-021, BH-022 |
| Wall detail | Follow rock color as the camera turns | [Screened tiles](../../tools/pack-wall.cjs), [local decoder](../../explore/wall.js) and site coordinates | One optional color layer shared by both views | Keep the original vertex colors on missing, late, invalid or unsupported data. Hatching identifies estimates throughout. | BH-008, BH-018, BH-023 |

## Decisions

| Decision ID | Choice | Alternatives | Tradeoff | Revisit when |
| --- | --- | --- | --- | --- |
| BH-D1 | Agreed · Standalone runtime | Live imagery, map or elevation services | Local assets need explicit refresh and rights review. Visitors see a stable edition. | A source date changes or a dependency is proposed |
| BH-D2 | Agreed · Full 3D plus a central natural-history cutaway | Either view alone | The section explains depth while the uncut view preserves orientation. Both need independent checks. | Choosing the center, section bearing and interaction |
| BH-D3 | Agreed · Keep one persistent site model, one camera and a fixed central cut | Earlier selectable studies | A common frame preserves landmarks but can make uncertain placement look exact. Keep evidence and illustration visually distinct. | Better alignment or a clearer controlled section |

### One model and camera

[Explore](../../explore.html) uses the [shared frame](../BLUE-HOLE-TERRAIN.md#one-model-in-metres). [Staging](../../tools/stage-explore.py) copies one GLB, local code, the character assets and licenses. Old query values cannot select a file or study. The old script path offers a route to the current site for cached HTML. Use `--studies` only for the [archived regression fixture](../../tests/qa-browser/blue-hole/QA_PLAN.md).

[Model input](../../explore/model.js) accepts one reviewed digest and length. The GLB contains one index array of 32-bit integers, float positions in metres and opaque vertex colors. Its [builder](../../tools/build-model.py) adds index offsets, preserves vertex colors and applies one [translation to two shelf inputs](../BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings). It appends [two estimated frames and eight floats](../BLUE-HOLE-TERRAIN.md#training-frames) and the [fitted grate and its backing](../BLUE-HOLE-TERRAIN.md#closed-grate) to that primitive. Asset metadata separates the first 200,506 vertices and 319,485 triangles from the equipment and closure. Preserve this boundary in the decoder, tests and export. A rigid quarter turn into display axes preserves distances. No per-part recentering, vertical multiplier or seam welding occurs. Keep the full review geometry in the GLB and limit the land in the section to a 19.5 m radius around the plan center. In the intact view [landscape](../../explore/landscape.js) adds an original illustration tied to the [coarser ground grid](../../tools/build-context.py). Keep this context outside the GLB.

[Rendering](../../explore/scene.js) retains one site mesh. A display attribute distinguishes its equipment from the rock. Corner and float centers come from the same vertex array. Depth-tested strokes help visitors see the thin frames at phone size. A fine line pairs each corner with a float. Exclude the equipment from terrain interpolation, rock intersections and camera depth limits. The cut clips the site, waterline and underlay at the same vertical plane through the centroid of the reference opening. Refining the drawn eastern edge moves the centroid by about 5 cm. Preserve the original plane for comparisons. Gold lines intersect only observed or fitted terrain triangles. The water surface, hatched outline, brown section face and striped ground fill are explanatory graphics. Exclude them from observations and measurements. Derive the outline from the estimated opening and angular samples of rock. Retain missing coverage in the source. The full display removes the clipping and section graphics. The central cut always keeps the stair side, including the east slab, even after orbiting to the opposite side.

[Descent gear](../BLUE-HOLE-TERRAIN.md#descent-line) comes from separate observations. Place the centers and the top and bottom junction of each bridle along one straight segment between the two estimated ends. Keep the bars horizontal at their individual heights and headings. From the estimated contact draw only the short fitted bend visible at the slab. Recess the nearby hatched floor to keep the bend visible. A sighting can constrain a bar without fixing its position at another moment. Keep one buoy, three bars and the cords in one batch with two fine strokes for visibility. Use the same cut plane and exclude these drawing elements from all terrain counts.

For [Rock by the line](../BLUE-HOLE-TERRAIN.md#rock-by-the-line), add the slab and separate rubble as terrain before the equipment. Keep the existing floor reference. Project these observations onto the local chart at the line, refine shared edges and move only the hatched backing behind them. Moving the whole floor with a new median hid part of the rubble. The new marker follows a real triangle beside the bend and stays separate from the rope.

The model generates a [landing and an east slab](../BLUE-HOLE-TERRAIN.md#entry-landmarks) separately from the measured triangles. The V targets a filmed vertex. Only its estimated backing uses rescue footage. [Places](../../explore/places.js) shares stop names, projected anchors and the choice of view. The [atlas](../../explore/atlas.js) reads the same frame positions. Closing the note keeps the active camera. Choosing a stop that needs a hidden estimate restores the estimate.

The [preview controls](../../explore/site.js) use a single [camera and orbit target](../../explore/controller.js). The model and labels share a gesture surface so a rotation can start on a label. A stationary tap visits that place. The slider moves through the depth range and preserves horizontal pan. Its readout rounds the vertical distance from the waterline to the focus in feet or metres. The camera can be above or below that focus. Surface and Floor center the target at the opening or near the deepest supported rock. Estimated fill hides the underlays, drawing and dashed profile without changing the projected observations. A gesture or Reset cancels travel. Reduced motion skips the transition. Resizing preserves relative zoom. The cut leaves the camera and geometry unchanged. State belongs to the open document. No outing, storage or device data is required. Reject failed checks, a stalled model, missing shader capabilities and lost graphics with an explicit retry.

### Geometry exchange

Review the original lens footage and perform dense reconstruction on the machine that holds the source. Exchange compact geometry and supporting measurements for inspection. The public preview uses checked numeric derivatives. The planner has no dependency on either workstation, a cloud player or a modeling package.

Use a color GLB for comparing landmarks visually. Keep the source point positions and quality information when available. An STL can carry a shape for comparison but does not document its physical units, waterline, orientation or evidence. Accompany any candidate with the source time range and clock origin, coordinate axes, scale basis, alignment controls, coverage gaps and error measured against independent checks. Mark arbitrary units explicitly. Preserve gaps where observations disagree.

For [texture studies](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall), the unrolled view indexes color by angle around the basin and distance below the waterline. Keep the contributing surface and visible depth at each sample. Several faces can share an angle and height. The shell and those faces retain their own geometry. A texture cannot create an intersection, close a gap or replace a terrain measurement.

An early local rock patch used arbitrary scale. Such a patch tests correspondence across views. It cannot establish basin bathymetry. Account for [timing and sensor position](CONSTRAINTS.md#checking-timing) before assigning heights. Reserve separate measurements for BH-005 and BH-009.

The [far wall](../BLUE-HOLE-TERRAIN.md#the-far-wall) uses the fixed coordinate frame as supplied. The stored colors come from screened observations at the fitted distances. Project both sides of a 360° recording through the same camera poses. A change of direction at one position can reveal an image. Only motion or a known physical constraint adds distance information. Check where an uncorrected rotation or a competing depth also agrees. Keep overlapping solutions apart until they can be reconciled. The estimated shell uses separate angular charts for opposing faces, shares one bottom vertex and leaves the rim and stair attachment intact. Build its section plate and dashed path from the same refined edges. Keep the rock intersections separate.

The Far wall stop restores the intact basin and faces a recorded triangle. Its solid leader must end on visible rock. The cut discards this face and explains how to reveal it. Estimate a backing on the existing radial grid, subdividing just the neighborhood of the new wall and moving the illustrated surface outward where it covered measured rock. That displacement never updates the observations, model colors, depths or coverage. Where a new wall bin has four or more samples, omit any overlapping pull from a sparse track. Replay the prior fit with the new observations removed. Lighting analysis stays outside the runtime. A rendered shadow cannot verify the surface that produced it.

The [wall colors](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall) follow direction and depth in the fixed site frame. The [builder](../../tools/wall-projection.cjs) assigns a radius, local slopes and a surface class before packing. Reject ambiguous depth layers across the whole footprint. Restrict detail to the inward side of the intended surface. The lower-resolution wash applies only to estimated walls under the stripes. The optional data loads after the model and updates only shared material inputs. If the optional script misses scene creation, retain the base appearance until reload. About reports loading, success or fallback, and hides that status on graphics failure. Ignore late completions after release. Keep selection, measurement, section, geometry and focus independent of both textures. Test both sides of the seam with distinct colors.

### Inheritance

- **Preserve the experience.** The [script](../../src/adventure.js), [character rendering](../../src/pixels.js), [audio](../../src/sound.js) and [crew](../../src/crew.js) offer reusable behavior. The cove shots, seasonal cues and navigation landmarks need a Santa Rosa basis.
- **Reconsider the spatial model.** [Terrain](../../src/terrain.js) returns one bed elevation per horizontal position. An undercut can have several intersections. Before choosing a mesh or other representation, check [movement](../../src/lens.js), [compass](../../src/compass.js), measurements and camera behavior against the same evidence. A visual cut must never create a swim opening.
- **Keep the workflow available for review.** [Invitations](../../src/outing.js) lack explicit site identity. [Timed routes](../../src/itinerary.js) assume seven legs. The [alternate route fixture](../../tests/workshop.test.cjs) leaves the invitation unchanged. Resolve wrong-site links, proof versus recipient, privacy, interrupted copy and recovery before reuse.
- **Reopen field assumptions.** [Pro clearance](../../src/clearance.js) fixes Pueblo elevation, pressure and a depth cap. [Free swim](../../src/instrument.js) holds its own pressure assumption. Review units, gas, exposure, example, briefing, site codes and emergency guidance separately. Visible depth says nothing about the authorized dive profile.
- **Keep delivery separate.** The [release guide](../RELEASE.md), [comparison generator](../../tools/compare.cjs) and existing commands describe Juniper. The Blue Hole Pages preview has its own static branch and no planner actions.

### Exterior grate

Show the visible metalwork at the open-water boundary. Derive its marker from the same geometry and keep the same coordinate transformation, camera and cut as the basin. Using the minimum rock height as a marker could put the grate on the wrong part of the floor. A separate detail model could lose the connection to the surrounding rock. Keep terrain evidence, estimated support and equipment distinct. Inspect the exterior from open water. A dashed locator can cross intervening rock in the starting section. Use a solid marker only if the exposed strip is visible. Test the ray against the clipped mesh and the opaque side of the lined surface. Group indexed faces under bounding boxes to skip unrelated triangles when the camera turns. Reset the view description if the scene is released. Do not supply an interior, passage, route or clearance. See [BH-007 and BH-022](VERIFICATION.md#verification-cases).

### Sister site

The Blue Hole page keeps Juniper’s design system, character art and general planning components. Blue Hole owns its site content, invitation identity, story, 3D controller and distribution inventory. Keep the inherited site runnable in its own stage. One scene supplies the map, section, guided story and simulated swim. A missing renderer must leave a readable guide. Keep the illustrated gap fill separate from the checked rock buffer and exclude it from coverage calculations.

An incoming guest link starts its own visit. Validate its site and complete payload before accepting it. An organizer’s in-page preview has a different lifetime. A changed URL must retire drafts, scanner results, briefing position and pending status. The two Pages projects can share one origin, so coordinate pending clipboard operations across tabs.

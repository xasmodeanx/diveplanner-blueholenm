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
| Distribution | Serve a complete site | Reviewed assets and [staging inventory](../../tools/stage.py) | Static package | Identify missing resources locally. Never substitute a remote tile. | BH-008 |
| Terrain preview | Inspect individual surfaces and trial placements | Local checked numeric exports, Three.js r128 and OrbitControls | Camera-relative surface, triangles and illustrative slice | Stop on bad data or unavailable graphics and offer reload. | BH-010 |

## Decisions

| Decision ID | Choice | Alternatives | Tradeoff | Revisit when |
| --- | --- | --- | --- | --- |
| BH-D1 | Agreed · Standalone runtime | Live imagery, map or elevation services | Local assets need explicit refresh and rights review. Visitors see a stable edition. | A source date changes or a dependency is proposed |
| BH-D2 | Agreed · Full 3D plus a central natural-history cutaway | Either view alone | The section explains depth while the uncut view preserves orientation. Both need independent checks. | Choosing the center, section bearing and interaction |
| BH-P1 | Proposed · Derive both views from one evidenced shape | Author a separate illustrated plate tied to the same controls | Shared geometry reduces drift. A separate illustration gives more control of composition. Neither guarantees accuracy. | Compare readability, supported geometry and phone performance before design approval |

### Terrain preview

[Explore](../../explore.html) uses [validated geometry](../../explore/terrain.js), a [touch viewer](../../explore/view.js) and a separate [historical size diagram](../../explore/size.js). The original lake grid has one bed elevation per horizontal position. Indexed triangles allow overhangs without inheriting a Pueblo datum. The preview duplicates no planning state. It can be deployed separately with the [preview staging tool](../../tools/stage-explore.py). See the [phone checks](../../tests/qa-browser/blue-hole/QA_PLAN.md).

Mesh files contain XYZ positions, zero-based triangle indices and RGB bytes in vertex order. The bottom point file contains XYZ positions alone. The manifest selects the parser and pins the digest. [Trial registration](../BLUE-HOLE-TERRAIN.md#bottom-alignment-trial) uses the common display transform for samples, labels and two optional rock meshes. Both meshes load on request. A late result cannot override a subsequent mode selection. A failure restores the points and offers retry. The denser floor uses the same local axes, with its own display fit. The floor, combined view and rim permit panning. Orbit and zoom preserve the current target. Reset restores the initial framing. Video surfaces use right-handed local reconstruction units, with X right, Y up in the reference view and Z toward the camera. The [terrain record](../BLUE-HOLE-TERRAIN.md) specifies separate frames for historical ground and fitted stairs. A reversible uniform display transform preserves proportions and maps the 10 m key with the land. Whole-metre contours stop at triangle boundaries and disappear in Mesh and Slice. Independent views have no common scale. Recheck the file digest, limits, indices and color lengths before rendering. Rock uses adjusted vertex colors. Mesh and Slice use illustrative lighting. Ground colors track elevation in every mode. A grouped picker navigates between explicit view URLs. Versioned scripts and a reload link handle a stale page during deployment. Slice clips at a fraction of local X and highlights the cut without closing holes.

The [rim](../BLUE-HOLE-TERRAIN.md#rim-overview) loads three existing meshes together. All digests must pass before the combined view appears. A failure offers reload and other views. The rim and floor have different transform tables. Recover each source coordinate from its display transform, then apply the registration and common scale exactly once. Change the camera for the overview or either detail. Independent magnification of each object would lose relative size. A cut through the gap would conceal both shores. Keep the individual views for slicing. The rim scale is an estimate without a depth reference.

[Floor and wall](../BLUE-HOLE-TERRAIN.md#floor-and-wall) loads three checked meshes. Restore their common coordinates, take the union of the raw bounds and apply one uniform display transform to positions and labels. Separate 16-bit index buffers avoid overflow above 65,535 vertices. Recentring each input independently would move the rock. One plane cuts all layers at the same X. The combined view retains the rising side, while the original views keep their cutting direction. Never join across a seam. Display a rounded span for the full X range in the information panel. Keep it independent from the shore trial. This is a coverage check with no depth datum.

### Geometry exchange

Review the original lens footage and perform dense reconstruction on the machine that holds the source. Exchange compact geometry and supporting measurements for inspection. The public preview uses checked numeric derivatives. The planner has no dependency on either workstation, a cloud player or a modeling package.

Use a color GLB for comparing landmarks visually. Keep the source point positions and quality information when available. An STL can carry a shape for comparison but does not document its physical units, waterline, orientation or evidence. Accompany any candidate with the source time range and clock origin, coordinate axes, scale basis, alignment controls, coverage gaps and error measured against independent checks. Mark arbitrary units explicitly. Preserve gaps where observations disagree.

An initial reconstruction from roughly one second of footage around 16:21 covers a rocky slope beside a rectangular block. It is separate from the grate sequence. Its coordinates are camera-relative with arbitrary scale. A local rock patch can test whether several views describe the same feature. It cannot establish basin bathymetry. The [playback offset](CONSTRAINTS.md#checking-timing) associates a frame with nearby right-wrist samples. Record timing uncertainty and the camera’s height relative to the wrist before using any depth as a control. Reserve separate measurements for BH-005 and BH-009.

### Inheritance

- **Preserve the experience.** The [script](../../src/adventure.js), [character rendering](../../src/pixels.js), [audio](../../src/sound.js) and [crew](../../src/crew.js) offer reusable behavior. The cove shots, seasonal cues and navigation landmarks need a Santa Rosa basis.
- **Reconsider the spatial model.** [Terrain](../../src/terrain.js) returns one bed elevation per horizontal position. An undercut can have several intersections. Before choosing a mesh or other representation, check [movement](../../src/lens.js), [compass](../../src/compass.js), measurements and camera behavior against the same evidence. A visual cut must never create a swim opening.
- **Keep the workflow available for review.** [Invitations](../../src/outing.js) lack explicit site identity. [Timed routes](../../src/itinerary.js) assume seven legs. The [alternate route fixture](../../tests/workshop.test.cjs) leaves the invitation unchanged. Resolve wrong-site links, proof versus recipient, privacy, interrupted copy and recovery before reuse.
- **Reopen field assumptions.** [Pro clearance](../../src/clearance.js) fixes Pueblo elevation, pressure and a depth cap. [Free swim](../../src/instrument.js) holds its own pressure assumption. Review units, gas, exposure, example, briefing, site codes and emergency guidance separately. Visible depth says nothing about the authorized dive profile.
- **Keep delivery separate.** The [release guide](../RELEASE.md), [comparison generator](../../tools/compare.cjs) and existing commands describe Juniper. The Blue Hole Pages preview has its own static branch and no planner actions.

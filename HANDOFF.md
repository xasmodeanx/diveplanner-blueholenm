# Blue Hole · Engineering handoff

**Phone review · 21 December 2026.** Work in `xasmodeanx/diveplanner-blueholenm` on **`feature/blue-hole-explore`**. Read the [engineering guide](docs/engineering/index.md) and follow the scenarios, evidence limits, checks and [open findings](docs/engineering/VERIFICATION.md#findings-and-gaps). Compare the local edits, branch tips, [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) and deployed tree before writing. Preserve both main branches. The inherited root is Juniper Plan 4a. Use Juniper Shore 1 at `862aa74` as a visual reference.

[Adventure, Explore and Plan](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=16-plan) · [Focused model](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=16-map) · [Build and review](docs/BLUE-HOLE.md) · [Release record](docs/RELEASE.md#blue-hole-review)

## Next work

1. **Complete the setting.** Preserve the clear day, Bubbles and Wink, one continuous model, real scale, a central cut on the same scene and locally distributed assets. Prefer plausible illustrated surfaces where the evidence ends. Resume source analysis only when a particular observation would materially improve the drawing. Keep estimates identifiable and removable. Measure and count only the supported geometry.
2. Check `origin/terrain-exchange` after `99f684e`. The [west bluff packet](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/99f684e979207bc348413b36ff5791ddca5a4711) is next to integrate. Its 106 boundary edges match the original surround. Replace only surround faces [1440, 2580) after validation. Convert site XYZ to display (Z, Y, −X) once. Check the 115 ground contacts, reflection and restoration when estimates are hidden. The last incorporated geometry was `f9d54d9`. Screen each new transfer separately.
3. Windows owns the heavy geometry for the cliff, railings, east entry, steps and grounds. From the **southern street and parking lots** reach the top of the cliff. With north up, the bathrooms lie northwest and Blue Hole Convention Center southwest. Keep the three blue shades and a separate large open roof just south of them, covering picnic tables on dirt. Windows supplies their locations and building clearances. Linux owns the three shade meshes, planting, shared light and water, integration, app, checks and publication. See [BH-025](docs/engineering/VERIFICATION.md#verification-cases).
4. Preserve the raised east slab, the thickness and **both wings** of the waist-deep landing, the reported upper ledge at about 12 ft and the lower V tip. Keep the reported 20 and 25 ft freshwater training frames and the exterior grate at the deepest landmark. The cave is closed to entry. A drawing cannot establish clearance, true depth or today's conditions.

## Under the ledge

Edition 16 adds 27 interior sightlines in the [range builder](tools/joins-ranges.cjs), 1,008 more returning edges and a correction to the order of the wall and returns. A hidden far wall could block a nearer join. Shared lighting and rock grain now continue across the pieces. All eight inspected edges have full strips. There are 21,144 bridges, 54,530 returning pairs and 230,618 estimated faces in [joins.bin](explore/joins.bin). The GLB and wall colors are unchanged. A further 109 strips still have only the near band and 648 are partial. Preserve recesses and hardware. See [the model and rebuild](docs/BLUE-HOLE-TERRAIN.md#closing-the-visible-gaps).

### Inspection poses

Reproduce these geometric probes using display metres, a 390 × 742 canvas and 39° vertical field of view. The edge pairs use original vertex IDs. Run [depth.cjs](tests/qa-browser/blue-hole/depth.cjs) for the rendered checks.

| View | Eye → target | Edge pairs |
| --- | --- | --- |
| Above the V | (8.5, −0.12, −3.7) → (3, −3.9, −2) | 120862–120845, 105532–105534 |
| Side of the V | (6.2, −3.9, 1.4) → (4, −4, −2.7) | 120853–120854, 105477–105463 |
| Below the V | (8, −6.6, −3.3) → (2.9, −3.7, −1.9) | 105265–105275 |
| Left lip | (7, −6, 2.9) → (2.5, −3, 2.9) | 236249–236252 |

Inspect the end of the landing, the underside of the V and texture changes across the floor at grazing angles. Compare motion, intact and cut views with estimates on and off. Preserve the line, fixtures and holes supported by evidence. See [BH-T024](docs/engineering/VERIFICATION.md#verification-cases). A successful center count does not establish continuity.

## One descent line

Both recordings favor the short bend by the slab. The [two-stroke review](docs/BLUE-HOLE-TERRAIN.md#round-lid-and-loop) distinguishes a separate round object. Preserve the buoy (11.530, 0, −5.750), all three horizontal bars, straight span to (10.977, −22.040, −4.947) and final visible bend to (10.852, −22.273, −4.918) in display metres. The diver reports a bucket-shaped concrete anchor. Illustrate a partly buried end under this lip. The fastening is unknown. Keep the other tether and round lid at (14.944, −22.016, −3.644) independent, about 4.29 m away horizontally. Do not connect them through the rock. Retest [the slab](tests/blue-hole-slab.test.cjs) and [fixture](tests/blue-hole-fixture.test.cjs).

## Checks and recovery

- Edition 16 also adds local reflections, moving water and a turn between the floor and both training frames. Late scenery repaints a held Adventure beat. The paired camera turns and fill-off view need continued phone review. Run the [browser plan](tests/qa-browser/blue-hole/QA_PLAN.md) on the combined stage and portable file. Keep screenshots, private sources and invitations outside Git.
- Local checks covered 11 angled views, delayed and absent water, a failed shader, held and moving Adventure, a decoder timeout, the focused map, walls, recovery, ruler and free swim. The four sizes use desktop Chromium with emulated screens. Check [individual results](docs/engineering/VERIFICATION.md#results-and-evidence) before relying on a previous pass.
- The previous verified deployment was source `238053d`, Pages `e3a4d42`. A handoff revision alone does not prove deployment. Verify the current source and delivered pair in PR 1. Only the reviewed Pages tree belongs in `gh-pages`. Preserve the hosted planner, `terrain/` and the local `review/` link.
- Before initial release exercise guide and guest in separate profiles, meeting changes, copy interruption, briefing, comparison and offline recovery. Preserve the [Juniper checks](docs/juniper-4a/VERIFICATION.md). Physical phone, spoken accessibility, first-time visitor, local planning review and independent accuracy checks remain open.

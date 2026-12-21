# Blue Hole · Engineering handoff

**Phone review · 21 December 2026.** Work in `xasmodeanx/diveplanner-blueholenm` on **`feature/blue-hole-explore`**. Read the [engineering guide](docs/engineering/index.md) and follow the scenarios, evidence limits, checks and [open findings](docs/engineering/VERIFICATION.md#findings-and-gaps). Compare the local edits, branch tips, [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) and deployed tree before writing. Preserve both main branches. The inherited root is Juniper Plan 4a. Use Juniper Shore 1 at `862aa74` as a visual reference.

[Adventure, Explore and Plan](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) · [Focused model](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map) · [Build and review](docs/BLUE-HOLE.md) · [Release record](docs/RELEASE.md#blue-hole-review)

**Edition 19.** In Explore open **Spring guide → Explore the grounds**. Start north up. Choose a pin or the view menu. Check the south street, both lots, the Convention Center, bathrooms, three shades, open pavilion over dirt, steps and cliff. **Pool** returns to the spring. Ground, planting and buildings are estimates. Check the short landscape layout, labels on return, the cliff view above the controls and a late load on a real phone. See [ground assembly](docs/BLUE-HOLE-TERRAIN.md#grounds-and-buildings).

## Next work

1. **Complete the setting.** Preserve the clear day, Bubbles and Wink, one continuous model, real scale, a central cut on the same scene and locally distributed assets. Prefer plausible illustrated surfaces where the evidence ends. Resume source analysis only when a particular observation would materially improve the drawing. Keep estimates identifiable and removable. Measure and count only the supported geometry.
2. Windows stopped with the [underwater handoff](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/df5d762d3c12dccb2d411f30e38653870fcc3e58/windows-handoff-bh024.md). Check `origin/terrain-exchange` after `df5d762`. The crown, landing and reverse wall fits, V visibility study and partly buried bucket remain **unpublished**. Recheck the three disjoint coordinate sets against the final illustrated guide and inspect both faces, the low interior, all six partials and fallback before integrating. Preserve the recorded mesh, joins, equipment and ruler.
3. Windows supplied the site geometry. Linux integrated `0bc18f6`, `7c25540`, `5c90acb`, `af26ece` and `4bd63d4` with the small roofs, planting, light and water. The shared bank closes all 192 joins. Keep the simpler surroundings as a reversible fallback. See [BH-025](docs/engineering/VERIFICATION.md#verification-cases).
4. Preserve the raised east slab, the thickness and **both wings** of the waist-deep landing, the reported upper ledge at about 12 ft and the lower V tip. Keep the reported 20 and 25 ft freshwater training frames and the exterior grate at the deepest landmark. The cave is closed to entry. A drawing cannot establish clearance, true depth or today's conditions.

## Across the pool

Edition 18 brings the [continuous bank](docs/BLUE-HOLE-TERRAIN.md#above-the-water) through the entry and the cut. It integrates `bb234c0` and corrects the crest with `1005aa3`. All 631 ledge and 446 masonry edges meet the illustration. Hide the 2,105 competing historical faces only while this layer is active. Restore the old index, light, section and simpler entries together on fallback. The first wet tread now meets the next riser and both jambs. Four dry rises and three rails lead down to the broad landing. Follow the new waterline bends and check that a turn in the wall cannot hide it. The renderer, picker and join builder keep the inside face at bends. For rays through the outside of the near bank they also check the surrounding wall. In the phone map choose East entry and press Down three times. No mint-colored strip should hang above the marker.

Look from the entry at (2.34, 1.94, −2.8) toward (21.7, 0.92, −2.4) at 49°, then from water level at (15.2, 0.78, 0.56) toward (18.7, 1.67, 4.15) at 69°. Use an 830 × 518 viewport. Check the yellow rail, stair notch, undersides, hanging shrubs, waterline and reflection. Compare an intact view with fill hidden. The surrounding grounds still use the earlier drawing. Prioritize shadows along the bank and keep the shallows clear. A second check looks from (1.75, 1.46, 2.27) toward (−1.69, 0.31, −1.61) at 64° in 820 × 512. The wet stairwell must cover pixel (433.5, 482.5). Check under the east entry from (6.02, 0.15, 3.04) toward (5.7, 0.67, 6.25) at 54°.

## Under the ledge

Edition 16 added 27 interior sightlines in the [range builder](tools/joins-ranges.cjs), 1,008 more returning edges and a correction to the order of the wall and returns. A hidden far wall could block a nearer join. Shared lighting and rock grain now continue across the pieces. All eight inspected edges have full strips. After the shoreline and visibility updates there are 21,142 bridges, 54,528 returning pairs and 230,608 estimated faces in [joins.bin](explore/joins.bin). The GLB and wall colors are unchanged. A further 109 strips still have only the near band and 648 are partial. Preserve recesses and hardware. See [the model and rebuild](docs/BLUE-HOLE-TERRAIN.md#closing-the-visible-gaps).

### Inspection poses

Reproduce these geometric probes using display metres, a 390 × 742 canvas and 39° vertical field of view. The edge pairs use original vertex IDs. Run [depth.cjs](tests/qa-browser/blue-hole/depth.cjs) for the 13 rendered checks. Also inspect the pale blade from (13.8, 10.2, −4.45) toward (20, 2, −3.7) at 64° in 820 × 512. A diagnostic eye at (4.1, −6.35, −2.5) looking at (3.1, −4.01, −1.04) lies behind the illustrated wall. Check whether ordinary controls can strand the visitor there.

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
- Local checks covered 13 angled views, delayed and absent water, a failed shader, held and moving Adventure, a decoder timeout, the focused map, walls, recovery, ruler and free swim. The four sizes use desktop Chromium with emulated screens. Check [individual results](docs/engineering/VERIFICATION.md#results-and-evidence) before relying on a previous pass.
- The previous verified deployment was source `c8e7605`, Pages `cd1f512`. A handoff revision alone does not prove deployment. Verify the current source and delivered pair in PR 1. Only the reviewed Pages tree belongs in `gh-pages`. Preserve the hosted planner, `terrain/` and the local `review/` link.
- Before initial release exercise guide and guest in separate profiles, meeting changes, copy interruption, briefing, comparison and offline recovery. Check the stale example notice after replacing a damaged invitation and resume a partly read gas card after a change of units. Use a real marker in the synthetic comparison. Inspect the outgoing message itself. Preserve the [Juniper checks](docs/juniper-4a/VERIFICATION.md). Physical phone, spoken accessibility, first-time visitor, local planning review and independent accuracy checks remain open.

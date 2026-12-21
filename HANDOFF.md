# Blue Hole · Engineering handoff

**Paused 21 December 2026 · Santa Rosa, New Mexico.** The full phone review is live. The next work is to identify the descent line’s concrete anchor and fix the impression of floating textured rock across the basin. Neither correction has shipped. The initial production release remains open.

[Open the full app](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=15-plan-a) · [Open only the map](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=15-map-a) · [Source PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) · [Visitor walkthrough](docs/BLUE-HOLE.md)

## Resume here

1. Start in `xasmodeanx/diveplanner-blueholenm` on **`feature/blue-hole-explore`**. Read [the engineering guide](docs/engineering/index.md), [scenarios](docs/engineering/CONOPS.md), [constraints](docs/engineering/CONSTRAINTS.md), [requirements](docs/engineering/REQUIREMENTS.md) and [architecture](docs/engineering/ARCHITECTURE.md). Use [audience](docs/engineering/AUDIENCE.md) and [voice](docs/engineering/VOICE.md) for experience changes. Compare the live branch tips, local edits and any commits since this note before writing.
2. Check for new work on `origin/terrain-exchange` after `f9d54d9`. Windows has the original recordings and does the heavy reconstruction. The app team integrates reviewed derivatives on the feature branch. **Receipt of the new anchor request is unconfirmed.** Check for a reply or new export before resending. Use the [reconstruction request](#reconstruction-request) if outstanding. A pushed handoff alone does not establish that the other workstation read it.
3. Review [the open findings](docs/engineering/VERIFICATION.md#findings-and-gaps) and [decision history](docs/engineering/ROADMAP.md#decision-record). The anchor report arrived after the existing BH-T021 check. Carry the revised expectation into BH-021, its scenario, check and result when work resumes. Keep BH-024 and BH-F7 open. The priorities below supersede any impression that the old line and wall checks settled these questions.

| Reference at pause | Purpose |
| --- | --- |
| [`238053d`](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/238053d0a3e5091ca11f2814bd212552fc911e5c) | Last application source. The full app landed in `b747803`. The follow-up preserves canvas warnings and mode-specific controls. This handoff changes documentation only. |
| [`e3a4d42`](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/e3a4d42e63b44da46fcbaefa643c1b1e374e1734) | Verified `gh-pages` review, superseding `11085b3`. The PR description and full app history may still lead with the first combined build. |
| [`f9d54d9`](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/f9d54d98036da35e93fbfa8f7e1425cfe0b68ff2) | Last integrated exchange, the lip at the entry. Screen newer files individually. Do not merge the exchange branch wholesale. |
| [`3615369`](https://github.com/xasmodeanx/diveplanner/tree/3615369c693ff86e1e0f6f9c809baed99450e48e) | Shared Juniper Breaks Plan 4a baseline at last comparison. Preserve both main branches. The inherited root page and its build are still Juniper. |

## What is working

The goal is one continuous, metre-scale Blue Hole from the rim to the bottom. On a clear day the visitor should feel suspended in air, with the platforms, other divers and floor visible below. Keep Juniper’s characters, visual language, interaction and planning features. Give this spring its own story, entrance, geology, directions and constraints.

- **Adventure with Bubbles** follows Bubbles and Wink through 15 story beats. **Explore** shares the same scene with an intact view, central cutaway, turns, depth focus, guide, Measure, estimated fill and free swim. **Plan** includes the example, units, Pro Mode, meeting, equipment, comparison, guest preview, invitation, briefing and replay. Use synthetic guest data. Hosted sharing and the portable file have different capabilities.
- [`blue-hole.html`](blue-hole.html) becomes the full Pages root. [`explore.html`](explore.html) becomes `terrain/index.html`. The previous `review/` address forwards locally. Both builds use local assets. Do not swap in the old study picker, legacy imagery service or the inherited root.
- [`explore/model.js`](explore/model.js) owns the drawing and equipment. [`scene.js`](explore/scene.js) draws them, [`controller.js`](explore/controller.js) handles interaction and picking, [`places.js`](explore/places.js) locates landmarks and [`swim.js`](explore/swim.js) handles movement. The [model record](docs/BLUE-HOLE-TERRAIN.md#one-model-in-metres) explains the source pieces, coordinates, exclusions and reproducible builds.
- The model combines historical ground, above-water detail, the submerged shelf, wall and floor patches from both recordings, two training frames, the isolated buoy and bars, entries, the V and the closed exterior grate. The cutaway and full view use the same geometry. Preserve the cave warning in visual, textual and accessible presentations. The deepest reported landmark, lowest recorded rock, view focus and illustrated floor are distinct.
- The stairs end on a shallow concrete standing platform with room on **both** sides and a visible front face. The reported **12 ft** is the upper ledge near the V. The **V tip** pin is lower. The raised concrete east entry is separate. Preserve the [two differing landing fits](docs/BLUE-HOLE-TERRAIN.md#the-landing-and-the-v). The training platforms have reported references of 20 and 25 feet of fresh water. Their exact positions remain uncertain.

## Reconstruction request

**Windows, please trace the single red buoy through all three bars to its bottom attachment in both original 360° recordings.** The site diver reports that the line ends at a concrete bucket-shaped object. Determine whether this is the object currently labeled Round lid, a separate anchor near the slab, or a feature split between registrations. Use multiple viewpoints around the whole sphere, including the opposite pass. Follow the cord through occlusions, distinguish it from neighboring strands and register against fixed rock. Report what is visible, what is inferred and what contradicts the fit.

Return a compact, screened comparison on `terrain-exchange` with the base revision, coordinate convention, endpoint, dimensions, orientation, connection, confidence, held-out checks and any changed vertex ranges. Keep raw recordings, frames, log data, source links and identifying details private. Leave app integration and Pages to the app branch.

| Edition 15 drawing | Display coordinates in metres |
| --- | --- |
| Single buoy at the waterline | (11.530, 0, −5.750) |
| Straight span meeting the slab | (10.977, −22.040, −4.947) |
| End of visible short bend | (10.852, −22.273, −4.918) |
| Round object, center of top | (14.944, −22.016, −3.644), estimated radius 0.256 m and exposed height 0.31 m |

Display coordinates are **(site Z, site Y, −site X)** with Y up. The last two locations are about **4.29 m apart horizontally**. The current `descent()` stops beneath a lip. The separate `fixture()` has a loop and rising strand. Neither the round shape nor the old wording proves identity. Avoid drawing a long diagonal between fits. Compare the [descent line](docs/BLUE-HOLE-TERRAIN.md#descent-line), [rock at the bend](docs/BLUE-HOLE-TERRAIN.md#rock-by-the-line) and [round lid](docs/BLUE-HOLE-TERRAIN.md#round-lid-and-loop). Preserve the taut spans, three bridles and observed motion. The older kink came from joining observations made at different times.

The [timing and motion constraints](docs/engineering/CONSTRAINTS.md#camera-position) matter. Compare several depth changes and drift separately for each recording. The deepest camera movement is a useful clue. Pole angle, grip, hand changes and reach vary relative to the pressure sensor. Full panoramas, light and accumulated wall color can support a match. Confirm shape from different camera positions and fixed landmarks.

Windows was also evaluating two older morning wall patches with different calibrations. Better agreement in withheld images still left intersecting triangles. No new registration from that experiment is part of this build. Request the overlap decision, neighboring checks and exact affected ranges before applying it.

## Floating rock and texture

The site diver still sees textured triangles suspended throughout the water. Treat this as a visible defect. Inspect the whole basin, with particular attention to the first 15 ft, both stair wings, the V and the recessed rock below it. Filling every opening in a center projection is insufficient.

**Current evidence.** The GLB holds 238,977 vertices and 384,562 triangles, including 238,094 terrain vertices and 382,876 terrain faces before visibility exclusions. The 0–26 m reference grid intersects recorded terrain in 41,176 of 187,200 directions. That count measures sampled directions. Surface coverage remains unknown. Keep the screened color transfer (`wall.bin`), illustrated joins (`joins.bin`) and recorded geometry (`blue-hole.glb`) separate.

The [join builder](tools/build-joins.py) currently produces 21,144 short bridges and 53,522 returning edges, adding 226,526 illustrated triangles. From the center, 56,523 of 56,588 candidate edges have some attachment. A strip may stop short. A side view can expose an edge the center misses. In the current data 109 returns have only a near band and 648 have a partial far band. Some gaps intentionally protect the grate, lid or line. Avoid bridging through equipment or sealing real recesses.

### Inspection poses

Reproduce these geometric probes using display metres, a 390 × 742 canvas and 39° vertical field of view. The pairs are terrain vertex indices in the shipped mesh. They locate edges for investigation. They do not establish what a visitor sees in a rendered frame.

| View | Eye → target | Edge pairs |
| --- | --- | --- |
| Above the V | (8.5, −0.12, −3.7) → (3, −3.9, −2) | 120862–120845, 105532–105534 |
| Side of the V | (6.2, −3.9, 1.4) → (4, −4, −2.7) | 120853–120854, 105477–105463 |
| Below the V | (8, −6.6, −3.3) → (2.9, −3.7, −1.9) | 105265–105275 |
| Left lip | (7, −6, 2.9) → (2.5, −3, 2.9) | 236249–236252 |

### Proposed next experiment, still unimplemented

1. Capture the same approaching, grazing and reversing turns with estimated fill off and on, section open and closed. Hold back an opposite-side approach and a moving sequence. Distinguish disconnected geometry, real silhouettes, texture discontinuities, exposed backs and depth or stencil ordering. Inspect the recorded rock and estimated drawing separately before changing either.
2. For missed edges, try a bounded side-view fallback in [`joins-ranges.cjs`](tools/joins-ranges.cjs) and the builder. Require a clear interior sightline to the rock and a finite, visible support behind it. Stop at the first intervening surface in the same direction. Respect the renderer’s facing rules, protected features and the underside of the V. Keep the existing short bridges and compare neighboring joins by original edge after decoding. The proposed method still needs validation.
3. Match local color, light and surface direction through each transition. Preserve the visible estimate convention and the ability to hide it. A textured estimate cannot increase recorded coverage or become a ruler target. Free swim **does** include joins in collision checks. Test approaches, rapid taps, delayed or missing assets, cut lines, the descent cord and the closed grate.
4. Keep regression cases for a missing strip, a dangling stub, a sheet that seals the recess and a genuine silhouette that must survive. Inspect the upper wall and floor in portrait and short landscape. A static center count cannot close BH-T024.
5. If the asset changes, update the [decoder](explore/joins.js), model size and digest as applicable, [staging pair check](tools/stage-explore.py), [join tests](tests/blue-hole-joins.test.cjs) and terrain record together. Preserve the old observations. Recheck [entry](tests/blue-hole-entry.test.cjs), [slab](tests/blue-hole-slab.test.cjs) and [fixture](tests/blue-hole-fixture.test.cjs) cases when changing the line or nearby exclusions.

## Rebuild and verification

Use [local review](docs/BLUE-HOLE.md#local-review) and the [browser recipe](tests/qa-browser/blue-hole/QA_PLAN.md#stage-and-run) with Node.js 24, Python 3 and a fresh directory outside the checkout. The normal app uses the checked assets. Regeneration also needs the individual screened transfers and dependencies in the [GLB](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-published-glb), [wall color](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-wall-colors) and [illustrated join](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-illustrated-joins) recipes. Preserve input order. Apply the [shelf registration](docs/BLUE-HOLE-TERRAIN.md#reconciling-the-shelf) once to its three ranges. Later transfers at `ed8a393`, `7a7cc6c`, `cf96db5` and `f9d54d9` already share the model frame.

| Check | Result at pause |
| --- | --- |
| Source `238053d` | All 213 Node tests passed. The model rebuild, comparison page, inherited build, combined stage and standalone file were checked. |
| Browser evidence | Local checks covered the 15-part offline story, Measure, free swim, the V tip after redraw, synthetic changed meetings and recovery from two earlier viewer documents. Keep screen-reader speech, physical phone behavior and field validation open. |
| Pages `e3a4d42` | GitHub reported built. All 90 HTTP comparisons matched staging twice, with and without a query. The 89-file tree contains 64 planner files, 24 focused-view files and one redirect. The HTTP check covers 87 public files and three directory responses. |
| Interrupted or pending | The live WebGL visitor replay stopped at the requested pause. Repeat it and the focused viewer and wall replays. A welcome capture and matching file hashes do not prove the full interaction. The earlier live no-graphics check was on `11085b3`. |

SHA-256 of the combined staging manifest for `238053d` was `b00d5216001ab96188eb1089ed1789592d6e86e6c4a3bd7ded82a1492f20c492`. The prior planner source and Pages pair were `b747803` and `11085b3`. The last focused-only pair was `39e809c` and `93e6ad5`. Restoring that older site would remove the hosted planner.

## Before initial release

- Review the anchor and wall findings with a diver familiar with the site. Revisit the stair profile and the difference between filmed surfaces and illustrated fill. Check whether a first-time visitor feels the depth and recognizes the two platforms, single buoy, bottom and closed grate. Get independent scale and placement evidence before claiming 1:1 accuracy.
- Check a real phone, keyboard and assistive technology. Exercise the complete invitation lifecycle with independent profiles, changed meetings, invalid input, interrupted copying and missing graphics. Verify that private equipment, earlier edits and briefing state stay isolated. Keep the comparison generator and inherited [Juniper checks](docs/juniper-4a/VERIFICATION.md) intact.
- Have a qualified local reviewer check Blue Hole planning assumptions, altitude, units, logistics and procedures. The example is for discussion. The model cannot establish a route, clearance or current site conditions. Keep [open results](docs/engineering/VERIFICATION.md#results-and-evidence) separate from automated passes.
- Update the affected decisions, individual checks, limitations, [release history](docs/RELEASE.md#blue-hole-review) and PR evidence. Inspect the exact staged tree before a future publication. Exclude personal material, browser profiles, captures and invitations. Keep production promotion separate from phone review.

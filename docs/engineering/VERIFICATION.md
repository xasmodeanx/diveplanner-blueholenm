# Blue Hole · Verification and validation

- **Scope** Terrain preview plus planned checks for the complete experience.
- **Status** current
- **Basis** [Requirements](REQUIREMENTS.md), [scenarios](CONOPS.md#scenarios) and [evidence limits](CONSTRAINTS.md).
- **Format** 1

## Verification matrix

| ID | Scenario and origin | Verification cases | Responsible component | Evidence |
| --- | --- | --- | --- | --- |
| BH-001 | S1 · [Discovery](ROADMAP.md#decision-record) | BH-T001 | Surface scene | [BH-R001](#results-and-evidence) |
| BH-002 | S1 · [Discovery](ROADMAP.md#decision-record) | BH-T002 | Characters | [BH-R002](#results-and-evidence) |
| BH-003 | S2 · [Discovery](ROADMAP.md#decision-record) | BH-T003 | Full view | [BH-R003](#results-and-evidence) |
| BH-004 | S2 · [Discovery](ROADMAP.md#decision-record) | BH-T004 | Central section | [BH-R004](#results-and-evidence) |
| BH-005 | S2 / S3 · [Discovery](ROADMAP.md#decision-record) | BH-T005 | Basin geometry | [BH-R005](#results-and-evidence) |
| BH-006 | S2 / S3 · [Discovery](ROADMAP.md#decision-record) | BH-T006 | Geology and labels | [BH-R006](#results-and-evidence) |
| BH-007 | S2 · [Discovery](ROADMAP.md#decision-record) | BH-T007 | Boundary presentation | [BH-R007](#results-and-evidence) |
| BH-008 | S4 · [Discovery](ROADMAP.md#decision-record) | BH-T008 | Static distribution | [BH-R008](#results-and-evidence) |
| BH-009 | S1 / S2 / S3 · [Discovery](ROADMAP.md#decision-record) | BH-T009 | Landmarks | [BH-R009](#results-and-evidence) |
| BH-010 | S5 · [Preview](ROADMAP.md#decision-record) | BH-T010 | Explore preview | [BH-R010](#results-and-evidence) |

## Verification cases

| Case | Requirement | Condition and procedure | Expected result |
| --- | --- | --- | --- |
| BH-T001 | BH-001 | Inspect the clear-day view from the surface at phone and desktop widths. Repeat with motion paused and labels hidden. Reject a montage or a view from halfway down. | Bottom, training platforms and divers below are discernible together from the surface. |
| BH-T002 | BH-002 | Compare each buddy at actual display size with the original sprite poses. Include a rear view and a paused gesture. Try a swapped identity as a negative example. | Both buddies remain distinguishable by their own silhouettes, gear and signals. |
| BH-T003 | BH-003 | Change the viewing angle around the intact basin. Return from the cutaway and repeat. Reject a fixed illustration or a missing wall. | The intact rim, walls and floor retain their spatial relationships across viewpoints. |
| BH-T004 | BH-004 | Locate the section on the approved plan view. Check both wall intersections, waterline and bottom against the approved section. Try an offset slice. | The section passes through the documented center and shows the entire vertical extent. An offset slice alone fails. |
| BH-T005 | BH-005 | Before fitting, establish reference points, units, tolerances and withheld checks across the rim, walls and floor. Compare both views with those checks. Shift one wall beyond tolerance in both. | Every supported region meets the prior limits. A common error fails. Missing controls leave accuracy open. |
| BH-T006 | BH-006 | Trace the geological explanation and each depicted rock boundary to evidence at its stated scale. Try a blank face and an exact layer contact inferred only from regional geology. | At least one supported feature explains the site. Every factual claim has specific support. A blank section fails. Missing evidence leaves acceptance open. |
| BH-T007 | BH-007 | Inspect each depiction and description of the boundary, including without color. Check any route or movement offered there against BH-C3. If the boundary is absent, record that coverage gap. | Each depiction communicates that entry is forbidden. Absent depictions earn no pass. Check movement exclusions separately under BH-C3. |
| BH-T008 | BH-008 | Start a clean browser against a fresh staged site. Block and log all other origins. Exercise the guide, clear-day scene, both views and available planning actions. Repeat with a deliberately missing local image. | All normal tasks work with no external resource requests. The missing file is detected without remote substitution. A text fallback earns no visual pass. |
| BH-T009 | BH-009 | Check each platform against independent depth and lateral references for the selected date, with tolerances set in advance. Shift one in both views and test an off-plane platform. | Supported positions agree within tolerance. A shared displacement fails. An off-plane object is distinguished from a cut intersection. |
| BH-T010 | BH-010 | Run the [phone replay](../../tests/qa-browser/blue-hole/QA_PLAN.md) against staged and published contents. Rotate with touch, zoom, reset and repeat for each fragment. Check the combined floor, stand-alone parts, shared slice and rim presets. Try missing members, a delayed request and retry. | Each view changes with input. The trial fit warns of the height disagreement and late surfaces cannot override Slice. Each three-part view loads all its pieces or offers recovery. Scale estimates stay within their own coordinate frames. Known geometry loads without third parties. Errors leave a recovery path. |

## Validation cases

| Case | Scenario | Participant and setting | Task | Observable success |
| --- | --- | --- | --- | --- |
| BH-V01 | S1 | First-time visitor on a phone, without prior explanation | Join the buddies. What caught your eye? How did it feel? | Record the first words and cues before prompting. Look for a sense of suspension over visible depth. No particular phrase is required. |
| BH-V02 | S2 | Visitor unfamiliar with the site | Show someone how the opening and bottom relate. Relate a platform to the cut. What does the rock tell you? Explain where you could go. | They relate rim, floor and the same platform across views, including its position relative to the cut. They describe a supported geological feature and its limits. They distinguish the cut from the wall and recognize any depicted cave boundary as closed. Repeat with a nonvisual reader. |
| BH-V03 | S3 | Local diver and independent geological reviewer | Challenge one shape and one geological claim against the evidence. | Each identifies the date, degree of support and an unresolved limit without relying on visual polish. |
| BH-V04 | S4 | Visitor on a clean device with only the staged origin available | Open the guide, explore both views and use the available planning workflow. | They finish without enabling an outside service. Confirm the actual network requests separately. |
| BH-V05 | S5 | First-time reviewer using a phone | Show someone the entry, move to the other side and explain what you can tell about the space between them. Find the floor again. | They can return to the overview, distinguish a fitted stair section from sampled rock, interpret the approximate separation horizontally and identify unmapped space. Record their first interpretation before showing the information panel. |

## Results and evidence

| Result ID | Case | Method and entry point | Target, revision and environment | Expected | Observed | Result | Evidence, limits and next check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BH-R001 | BH-T001 | Surface scene · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T001](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R002 | BH-T002 | Characters · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T002](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R003 | BH-T003 | Full view · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T003](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R004 | BH-T004 | Central section · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T004](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R005 | BH-T005 | Basin geometry · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T005](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R006 | BH-T006 | Geology and labels · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T006](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R007 | BH-T007 | Boundary presentation · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T007](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R008 | BH-T008 | Static distribution · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T008](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R009 | BH-T009 | Landmarks · [procedure](#verification-cases) | Future Blue Hole candidate | [BH-T009](#verification-cases) | No candidate | not-run | Run on first applicable build. Record revision, environment and actual observations. |
| BH-R010 | BH-T010 | [Browser test](../../tests/qa-browser/blue-hole/preview.cjs) and [input checks](../../tests/blue-hole.test.cjs) | Blue Hole terrain preview · Chromium phone emulation | [BH-T010](#verification-cases) | First release 566d386 passed locally and on Pages on 2026-12-20. All 14 served files matched. Seven-model follow-up c7549e0 passed locally and on Pages with all 18 served hashes matched. The floor and bottom release abd3ecb passed live replay with all 20 served files matched. The rim release c50d9f4 passed live replay with 20 served hashes matched. A longer test allowance resolved a software rendering timeout. Combined checks cover three terrain layers, both older views and all rim presets, missing and damaged parts, late responses, pan, touch, zoom, keyboard, reset, slice, history, narrow and landscape layouts, stale HTML and retry. | pass | Compare each update to staging and retain physical phone validation separately. |

### Assurance by obligation

For BH-T005, [historical ground checks](../BLUE-HOLE-TERRAIN.md) verified datum, coordinate recovery, uniform scaling and open gaps in the survey mesh. The current basin still lacks independent controls.

As of 2026-12-20 the original nine obligations remain unverified. Evaluate BH-010 separately from the complete site. S1–S5 participant observations are pending. The owner's account establishes the desired experience. It cannot validate a future rendering.

### Participant procedure

Use [the tasks above](#validation-cases) without revealing the intended response. Record the first interpretation before follow-up. Report visual, nonvisual, device and field evidence separately. For Pueblo see the [original procedure](../juniper-4a/VERIFICATION.md#participant-procedure).

## Findings and gaps

| Finding | Affected IDs | Severity and impact | Counterexample | Cause | Disposition and owner | Retest | Status and next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BH-F1 | BH-004, BH-005, BH-006, BH-009 | High · False spatial precision | Both views can agree on the same invented wall or platform. | Historical dimensions cannot locate current features. Neither the [rim comparison](../BLUE-HOLE-TERRAIN.md#rim-overview) nor the [floor coverage](../BLUE-HOLE-TERRAIN.md#floor-and-wall) has a 2026 accuracy bound. | Site reviewer · keep accuracy open | BH-T004, BH-T005, BH-T006, BH-T009 | [2026 footage sampled](CONSTRAINTS.md#the-2026-recording). The [playback estimate](CONSTRAINTS.md#checking-timing) aligns wrist samples approximately. Vary the offset by at least two seconds each way and check wrist-to-camera separation before using depths. Check all six faces, projection, independent measurements, center and tolerances before fitting. |
| BH-F2 | BH-007 | High · Misleading access | A section may appear to open a passage. | An illustrative cut removes real material. | Experience reviewer · separate cut and physical boundary | BH-T007, BH-V02 | Check every depiction before accepting it. |
| BH-F3 | BH-008 | High · Hidden network dependency | A cached remote tile survives an offline demo. | The legacy viewer fetched outside assets. | Maintainer · check distribution | BH-T008 | Inspect requests from a fresh profile. |
| BH-F4 | BH-001, BH-002, BH-003 | Experience · Loss of depth or recognition | Visibility is high but the scene looks flat. | No scale cues or recognizable companions. | Experience reviewer · observe a new visitor | BH-T001, BH-T002, BH-T003, BH-V01 | Validate on a phone without leading the guest. |

### Owner acceptance

[Plan 4 owner review](../juniper-4a/VERIFICATION.md#owner-acceptance) applies to Pueblo only. No Blue Hole acceptance, dive clearance or release follows.

### Browser replay

[Juniper browser commands](../juniper-4a/VERIFICATION.md#browser-replay) still exercise the inherited application.

### Correction replay

[Juniper corrections](../juniper-4a/VERIFICATION.md#correction-replay) preserve the original counterexamples and their limits.

### Replay notes

[Juniper replay notes](../juniper-4a/VERIFICATION.md#replay-notes) belong to the original application.

### Numeric replay

[Juniper numerical checks](../juniper-4a/VERIFICATION.md#numeric-replay) give no operational credit here. Keep the [original open findings](../juniper-4a/VERIFICATION.md#findings-and-gaps) in scope for reuse review.

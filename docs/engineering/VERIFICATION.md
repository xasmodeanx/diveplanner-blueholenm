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
| BH-011 | S2 / S5 · [Continuity](ROADMAP.md#decision-record) | BH-T011 | Shared model and camera | [BH-R011](#results-and-evidence) |
| BH-012 | S6 · [Sister site](ROADMAP.md#decision-record) | BH-T012 | Welcome and workspace | [BH-R012](#results-and-evidence) |
| BH-013 | S1 / S6 · [Sister site](ROADMAP.md#decision-record) | BH-T013 | Adventure | [BH-R013](#results-and-evidence) |
| BH-014 | S2 / S6 · [Sister site](ROADMAP.md#decision-record) | BH-T014 | Explore tools | [BH-R014](#results-and-evidence) |
| BH-015 | S7 · [Sister site](ROADMAP.md#decision-record) | BH-T015 | Visitor plan | [BH-R015](#results-and-evidence) |
| BH-016 | S7 / S8 · [Sister site](ROADMAP.md#decision-record) | BH-T016 | Editor and invitation | [BH-R016](#results-and-evidence) |
| BH-017 | S8 · [Sister site](ROADMAP.md#decision-record) | BH-T017 | Review and briefing | [BH-R017](#results-and-evidence) |
| BH-018 | S3 / S5 · [Sister site](ROADMAP.md#decision-record) | BH-T018 | Terrain evidence | [BH-R018](#results-and-evidence) |
| BH-019 | S2 / S3 / S5 · [Landing and V](ROADMAP.md#decision-record) | BH-T019 | Stair landing and guide | [BH-R019](#results-and-evidence) |
| BH-020 | S2 / S3 / S5 · [East entry](ROADMAP.md#decision-record) | BH-T020 | Bank and guide | [BH-R020](#results-and-evidence) |
| BH-021 | S2 / S3 / S5 · [Descent line](ROADMAP.md#decision-record) | BH-T021 | Suspended equipment | [BH-R021](#results-and-evidence) |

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
| BH-T010 | BH-010 | Run the [phone replay](../../tests/qa-browser/blue-hole/QA_PLAN.md) against staged and published contents. Turn, tilt, zoom, pan, inspect the floor and try Reset. Test lost graphics, missing, corrupt and stalled data, an old link and retry. | Each operation changes the same scene. The notes and recovery link remain available when rendering fails. No request leaves the site. Keep the earlier checks on their own study fixture. |
| BH-T011 | BH-011 | Check the source coordinates, every triangle index and proportional display transform. On one page travel from surface to floor, change the zoom and target, turn past the section, rotate the phone and toggle Cutaway twice. Inspect the actual rendered scene, camera and request count. Try interrupted travel and a shifted layer. | A single request supplies one mesh. The same camera, scale and coordinates survive the cut and the original image returns. The floor endpoint is near the lowest recorded rock. A shifted layer fails the coordinate comparison. |
| BH-T012 | BH-012 | Compare fresh phone and desktop visits to the Juniper main edition. Try each home choice, the header, units, light, sound, QR and Pro Mode. Return home by keyboard. | The order, hierarchy, character identities and intent agree. Place names, copy, destinations and artwork belong to Blue Hole. |
| BH-T013 | BH-013 | Advance, go back and exit during the story. Repeat with reduced motion and without graphics. | The story works at the guest’s pace. The visual route uses the shared landmarks, and the guest can always reach the guide. |
| BH-T014 | BH-014 | Find both squares and the entry, change layers, measure between points, try a missing hit, enter free swim and exit. Repeat by keyboard, touch and with different units. | Landmark and distance readouts describe the displayed model. A section cannot become a physical route. Navigation remains recoverable. |
| BH-T015 | BH-015 | Open a current synthetic invitation after the example. Change the meeting from the site to the shop. Try an incomplete, damaged and Juniper link. | The guest can distinguish the invitation from an example and identify the meeting, site and shared details. Invalid input cannot activate an outing. |
| BH-T016 | BH-016 | Edit a meeting and custom profile, check the guest preview in a second profile and interrupt the copy. Change the incoming URL during a scan, copy and briefing. Check reload and back navigation. | The clean guest receives the intended fields. An arrival retires old edits and feedback. Clipboard work follows an explicit request for that invitation. |
| BH-T017 | BH-017 | Compare US and metric inputs. Change a leg, gas, cylinder and pressure. Review the profile, comparison, briefing, changes and rejection of invalid entries. | Displayed calculations agree with unit checks and the active proposal. The model, sample pressure and review cannot authorize a dive. |
| BH-T018 | BH-018 | Remove the illustration, inspect the full and cut surfaces, compare original and current angular samples, then add a duplicate in a test. | Measured samples stay fixed, estimates can be identified, and duplicate rock adds no new directions. Evidence remains separate from accuracy and field validation. |
| BH-T019 | BH-019 | Compare the two filmed edges, last riser and waist-deep standing area in the model. Check crossings, the backing under the filmed V and the two viewpoints on a phone. | The landing reaches the last step and runs along the wall above the separate rock point. The drawn wall stays clear of the treads and the recorded V can be seen through the water. |
| BH-T020 | BH-020 | Check the corners against the fit, the back joint with the bank and the open projection above the water. Compare the masonry with the two sets of sightings. Locate the east entry in both views and hide estimates. | The concrete projects above the water in the wall opening, stays on the retained side, has a connection to land and disappears with the other estimates. The text distinguishes past use from access today. |
| BH-T021 | BH-021 | Identify the isolated buoy in both recordings. Compare bar positions with the afternoon estimates. Check the line, three bars and their supports before and after clipping. | The line stays separate from both foursomes. The cut removes the buoy and upper bar. The two deeper bars remain. The guide makes clear that their positions can change. |

## Validation cases

| Case | Scenario | Participant and setting | Task | Observable success |
| --- | --- | --- | --- | --- |
| BH-V01 | S1 | First-time visitor on a phone, without prior explanation | Join the buddies. What caught your eye? How did it feel? | Record the first words and cues before prompting. Look for a sense of suspension over visible depth. No particular phrase is required. |
| BH-V02 | S2 | Visitor unfamiliar with the site | Show someone how the opening and bottom relate. Relate a platform to the cut. What does the rock tell you? Explain where you could go. | They relate rim, floor and the same platform across views, including its position relative to the cut. They describe a supported geological feature and its limits. They distinguish the cut from the wall and recognize any depicted cave boundary as closed. Repeat with a nonvisual reader. |
| BH-V03 | S3 | Local diver and independent geological reviewer | Challenge one shape and one geological claim against the evidence. | Each identifies the date, degree of support and an unresolved limit without relying on visual polish. |
| BH-V04 | S4 | Visitor on a clean device with only the staged origin available | Open the guide, explore both views and use the available planning workflow. | They finish without enabling an outside service. Confirm the actual network requests separately. |
| BH-V05 | S5 | First-time reviewer using a phone | Show how to look at the rim and the floor, inspect one feature in the section and return to the whole place. Find the two concrete surfaces and the V. Tell a buddy where the steps end. Explain the stripes, a depth label and what happens to each training frame. Recover the starting position. | The reviewer retains their bearings and recognizes estimates, including uncertain positions of the captured rock. |
| BH-V06 | S6 | A Juniper visitor on a phone | Find the same controls here and show someone something distinctive about this place. | The visitor can move between the three journeys and explain where the companions are. |
| BH-V07 | S7 | A recipient without the organizer present | Open a changed invitation. Show where the group will meet and where it will dive. | The recipient distinguishes the two places and notices a damaged or stale invitation. |
| BH-V08 | S8 | A guide and listener | Prepare and review a synthetic outing and brief the listener. Interrupt one copy. | They can tell the intended plan, limits, private inputs and copy result apart. |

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
| BH-R009 | BH-T009 | [Landmark evidence](../BLUE-HOLE-TERRAIN.md#training-frames) and [geometry](../../tests/blue-hole-model.test.cjs) | Edition 9 · June 2026 estimates | [BH-T009](#verification-cases) | The central cut crosses only the frame under the red floats. Separate sightings support the approximate sizes, placement and depth order. Red and white use nominal depths of 20 and 25 feet of fresh water, respectively. The change moved only the vertical coordinates of 48 vertices per frame. The shared controls cannot establish absolute accuracy. | not-run | The independent field comparison and displaced control test need dated positions and tolerances. |
| BH-R010 | BH-T010 | [Phone replay](../../tests/qa-browser/blue-hole/preview.cjs) and [study regression](../../tests/qa-browser/blue-hole/studies.cjs) | Edition 9 · Model ee94d579a044 · Chromium touch emulation | [BH-T010](#verification-cases) | Staged phone and desktop replay passed with touch rotation, two-finger pan, pinch, tilt, keyboard, notes, recovery and Reset. [Earlier public checks](../RELEASE.md) include Edition 6 at ef5d03e. | not-run | The public Edition 9 check is pending. Rerun the exact deployed contents and confirm recovery. Keep physical phone validation separate. |
| BH-R011 | BH-T011 | [Geometry](../../tests/blue-hole-model.test.cjs) and [browser replay](../../tests/qa-browser/blue-hole/preview.cjs) | Edition 9 · Model ee94d579a044 · Node.js 24 and Chromium | [BH-T011](#verification-cases) | The 167,361 vertices and 266,925 triangles share one frame. One load, one camera and the same site mesh survived cut, orbit, opposite-side turn, resize and travel. Reopening the section restored the same visible pixels away from the controls, including narrow overhead views. | pass | Repeat on updates. A shared placement error remains possible under BH-005. |
| BH-R012 | BH-T012 | Welcome and workspace | Sister site · candidate | [BH-T012](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R013 | BH-T013 | Adventure | Sister site · candidate | [BH-T013](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R014 | BH-T014 | Explore tools | Sister site · candidate | [BH-T014](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R015 | BH-T015 | Visitor plan | Sister site · candidate | [BH-T015](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R016 | BH-T016 | Editor and invitation | Sister site · candidate | [BH-T016](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R017 | BH-T017 | Review and briefing | Sister site · candidate | [BH-T017](#verification-cases) | Awaiting replay | not-run | Keep participant and field validation separate. |
| BH-R018 | BH-T018 | [Wall sampling](../../tests/blue-hole-coverage.test.cjs) and [replay](../../tests/qa-browser/blue-hole/preview.cjs) | Edition 9 · Node.js 24 and Chromium | [BH-T018](#verification-cases) | New rock adds 2,426 directions after aligning the shelf, including 139 since Edition 8. A duplicated test wall added none. Hiding fill left the same pose, rock and cut and restoring it restored the original pixels. | pass | The test includes sloping floor. [Gaps and positional uncertainty](../BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings) remain. |
| BH-R019 | BH-T019 | [Entry tests](../../tests/blue-hole-entry.test.cjs) and [phone replay](../../tests/qa-browser/blue-hole/preview.cjs) | Edition 9 · Node.js 24 and Chromium | [BH-T019](#verification-cases) | Treads and standing area meet without wall crossings. The assigned phone view has no intervening guide face at 1,144 recorded vertices within a metre of the V. The two stops have separate views. | pass | The horizontal extent and depth are estimates. Confirm the far end and water reference independently. |
| BH-R020 | BH-T020 | [Entry tests](../../tests/blue-hole-entry.test.cjs) and [phone replay](../../tests/qa-browser/blue-hole/preview.cjs) | Edition 9 · Node.js 24 and Chromium | [BH-T020](#verification-cases) | All four fitted corners match within 2 mm in the drawing. The front projects over water. Three rear probes cross the bank. Nineteen of 20 comparisons are within 13 cm of a drawn face. One of those 19 is a weak rear observation. The stop survives the cut. Fill controls visibility. | pass | These are checks of the illustration against its inputs. Independent field control, access and underside clearance remain unknown. |
| BH-R021 | BH-T021 | [Geometry and render checks](../../tests/blue-hole-entry.test.cjs) and [phone replay](../../tests/qa-browser/blue-hole/preview.cjs) | Edition 9 · Node.js 24 and Chromium | [BH-T021](#verification-cases) | Both buoy fits are within 0.15 m of each other. Three bar centers match the selected views. Sixteen rope segments share their junctions. The model, bars and strokes clip together. | pass | Placement and motion remain uncertain. The bottom fastening is unresolved. |

### Assurance by obligation

The [model checks](../BLUE-HOLE-TERRAIN.md#one-model-in-metres) verify registered coordinates, metre proportions and a center plane. All 166,577 terrain vertices and 265,389 terrain triangles match the registered arrays. The 784 estimated equipment vertices remain outside the terrain calculations. The section intersects 1,323 underwater rock triangles. BH-T003–BH-T006 still need complete coverage, an approved site section and independent control. The text names the restricted cave but the boundary has no verified position. The current site loads its own resources. BH-T008 also covers the future planner.

The first nine complete-site obligations remain open. Evaluate BH-010 and BH-011 at preview scope. S1–S5 participant observations are pending. Earlier screenshot readings recognized the single model, cut switch and estimated areas. A later reading identified the two squares only after opening About and suggested that the last 20 m tick could be mistaken for the floor. The cut now names the hidden frame. Field notes sit clear of the entry in the portrait view. The slider shows the approximate depth of the focus in the selected units. Check these cues on a physical phone. Screenshot reviews cannot establish participant or field acceptance.

### Participant procedure

Use [the tasks above](#validation-cases) without revealing the intended response. Record the first interpretation before follow-up. Report visual, nonvisual, device and field evidence separately. For Pueblo see the [original procedure](../juniper-4a/VERIFICATION.md#participant-procedure).

## Findings and gaps

| Finding | Affected IDs | Severity and impact | Counterexample | Cause | Disposition and owner | Retest | Status and next action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BH-F1 | BH-004, BH-005, BH-006, BH-009 | High · False spatial precision | Both views can agree on the same invented wall or platform. | Historical dimensions cannot locate current features. Neither the [rim comparison](../BLUE-HOLE-TERRAIN.md#rim-overview) nor the [floor coverage](../BLUE-HOLE-TERRAIN.md#floor-and-wall) has a 2026 accuracy bound. | Site reviewer · keep accuracy open | BH-T004, BH-T005, BH-T006, BH-T009 | [2026 footage sampled](CONSTRAINTS.md#the-2026-recording). Assess [time alignment](CONSTRAINTS.md#checking-timing) and sensor separation independently. Check all six faces, projection, independent measurements, center and tolerances before fitting. |
| BH-F2 | BH-007 | High · Misleading access | A section may appear to open a passage. | An illustrative cut removes real material. | Experience reviewer · separate cut and physical boundary | BH-T007, BH-V02 | Check every depiction before accepting it. |
| BH-F3 | BH-008 | High · Hidden network dependency | A cached remote tile survives an offline demo. | The legacy viewer fetched outside assets. | Maintainer · check distribution | BH-T008 | Inspect requests from a fresh profile. |
| BH-F4 | BH-001, BH-002, BH-003 | Experience · Loss of depth or recognition | Visibility is high but the scene looks flat. | No scale cues or recognizable companions. | Experience reviewer · observe a new visitor | BH-T001, BH-T002, BH-T003, BH-V01 | Validate on a phone without leading the guest. |
| BH-F5 | BH-010, BH-011 | Experience · Lost orientation or recovery | A pan put the focus beyond the slider. Reopening a cut after orbit could hide a floor target. Closing notes required reaching an offscreen button. | Unbounded pan, camera-dependent retained side and an exit at the end of the dialog | Maintainer · corrected in Edition 6 | BH-T010, BH-T011 | Repeated turn through 180°, opposite-side round trip, recenter, interruption and visible Close at narrow sizes. Preserve gesture and error tests. |

### Owner acceptance

[Plan 4 owner review](../juniper-4a/VERIFICATION.md#owner-acceptance) applies to Pueblo only. No Blue Hole acceptance, dive clearance or release follows.

### Browser replay

Run the [Blue Hole replay](../../tests/qa-browser/blue-hole/QA_PLAN.md) against a separate stage. [Juniper browser commands](../juniper-4a/VERIFICATION.md#browser-replay) still exercise the inherited application.

### Correction replay

[Juniper corrections](../juniper-4a/VERIFICATION.md#correction-replay) preserve the original counterexamples and their limits.

### Replay notes

[Juniper replay notes](../juniper-4a/VERIFICATION.md#replay-notes) belong to the original application.

### Numeric replay

[Juniper numerical checks](../juniper-4a/VERIFICATION.md#numeric-replay) give no operational credit here. Keep the [original open findings](../juniper-4a/VERIFICATION.md#findings-and-gaps) in scope for reuse review.

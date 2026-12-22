# Blue Hole · Requirements

- **Scope** Intended experience for the Blue Hole viewer and the full planner. See [verification](VERIFICATION.md) for the limits of each build.
- **Status** current
- **Basis** [Owner decisions](ROADMAP.md#decision-record), [scenarios](CONOPS.md#scenarios) and [constraints](CONSTRAINTS.md).
- **Format** 1

## Requirements

| ID | Requirement | In plain English | Why it matters |
| --- | --- | --- | --- |
| BH-001 | In the clear-day example, a guest looking down from the surface shall be able to see the bottom, training platforms and other divers together. | One look conveys the open water between the guest and the floor. | Seeing all three at once gives the depth a human scale. |
| BH-002 | The visit shall retain Bubbles and Wink as the guest’s recognizable pixel-art dive buddies. | The same two friends join the guest at Blue Hole. | Their identity connects the two adventures. |
| BH-003 | An explorer shall be able to inspect the intact Blue Hole basin in three dimensions. | Look around the complete site with the walls in place. | The intact view shows how the site surrounds a diver. |
| BH-004 | An explorer shall be able to inspect a vertical cutaway through the middle of Blue Hole from rim to floor. | See the inside shape in a single explanatory section. | The small opening obscures the full shape from above. |
| BH-005 | Each view shall represent the basin shape within independently established limits for the depicted site date. | Check the rim, walls and floor against evidence for the same period. | Two matching views can share a false shape. |
| BH-006 | The central cutaway shall explain Blue Hole’s geology using features supported by site-specific evidence. | Explain at least one supported feature and distinguish interpretation from known rock structure. | Visible rock texture alone cannot locate a buried layer. |
| BH-007 | The cave boundary shall be recognizable as closed to entry wherever depicted. | A visible opening is no invitation to enter. | A cutaway could otherwise suggest a route. |
| BH-008 | The planner shall operate using only resources distributed with the site. | A visitor can use the planner without live imagery, data or software from other providers. | An external provider can fail or silently change the place shown. |
| BH-009 | Each depicted training platform shall occupy a position supported by dated site evidence in both views. | Relate each platform in the intact site to its position relative to the cut. | A misplaced platform changes the diver’s sense of depth and orientation. |
| BH-010 | A reviewer shall be able to inspect each published Blue Hole terrain fragment from multiple angles on a phone. | Rotate and zoom the reconstruction from the shared link. | Check early geometry while full basin coverage is still open. |
| BH-011 | An explorer shall be able to move from the water surface to the lowest reconstructed rock and inspect the central cut without leaving a single proportionally scaled model. | Travel, rotate and zoom in one place. The cut preserves the camera and the relative positions of landmarks. | Separate displays gave no continuous sense of where the rim and floor belonged. |
| BH-012 | A visitor familiar with Juniper shall be able to find the adventure, independent exploration, plan and personal display choices at Blue Hole. | Return to familiar controls while recognizing a different place. | The separate viewer hid Juniper’s main journeys. |
| BH-013 | A guest shall be able to take a reader-paced adventure with both buddies and resume independent inspection of the same basin. | Discover the depth through a buddy’s eyes and look for the same features afterwards. | A second scenic model would undermine continuity. |
| BH-014 | A visitor shall be able to locate landmarks, change map layers, inspect a distance and swim freely within the illustrated basin. | Use Juniper’s exploration tools at this site. | Free swim and measurement give scale in a small opening. |
| BH-015 | An invited diver shall be able to identify the Blue Hole outing, meeting, site destination, proposed dive and shared logging information. | Read the current proposal and tell a meeting at the shop from the dive destination. | A correct invitation for another site or time could send someone to the wrong place. |
| BH-016 | A guide shall be able to prepare, review and share a Blue Hole invitation containing only the intended guest details. | Use Pro Mode without disclosing private equipment, drafts or extra buddy details. | A shared device or an interrupted write can mix outings. |
| BH-017 | A guide shall be able to review an example or proposed dive with its units, time profile, gas comparisons and briefing, including the limits of those estimates. | Review an outing with the team and discuss changes before sharing. | Juniper’s equipment tools are useful here. Pueblo limits and examples can be misleading. |
| BH-018 | A reviewer shall be able to distinguish recorded underwater rock from the estimated surface between observations. | Find which areas gain real coverage after processing the two recordings again. | Filling the outline could hide a duplicate patch or a large unobserved sector. |
| BH-019 | A visitor shall be able to follow the stairs onto concrete standing areas on both sides and trace the change from the concrete face to natural rock above and below the V. | See where people stand, where the concrete ends and where the rock projects into the spring. | An inclined plane or a one-sided landing can put the standing area in the wrong place. |
| BH-020 | A visitor shall be able to locate the separate above-water concrete diver entry in the east wall in the intact model and the section. | Recognize the projecting slab and its relation to the water, stair landing and bank. | The east entry serves a different purpose. A drawing cannot establish present access. |
| BH-021 | A visitor shall be able to follow the single descent line past its three horizontal bars to the reported bucket-shaped concrete anchor. | Trace a taut line from the isolated red buoy, distinguish the training frames and separate round object, and explain which part of the attachment is inferred. | A second tether close to the bottom can be mistaken for the end of this line. |
| BH-022 | A visitor shall be able to locate the modeled exterior grate at the deep end of the basin. | Find the metal barrier on the rock in the same model as the entries and training platforms. | A general view of the floor cannot identify this specific landmark. |
| BH-023 | An explorer shall be able to recognize wall detail from the recordings in the same place as the view moves around the basin. | Follow the appearance of a patch through a turn, zoom or cut. Nearby colors can tint the stripes between patches, including the floor. | The whole sphere records the wall behind the camera as well as the part the diver faced. Leaving each pass as a separate image loses that continuity. |
| BH-024 | With estimates visible, a visitor shall see a continuous inner wall across gaps between recorded rock faces when turning in the basin. | The pieces of rock look like part of the same wall from above, below and the side. | Open edges can make solid rock look suspended in the water. |
| BH-025 | A visitor shall be able to recognize the grounds from the parking lots by the southern street to the top of the jumping cliff in the same scene as the spring. | With north up, identify the northwest bathrooms, southwest Blue Hole Convention Center, three blue picnic shades and the separate large open roof immediately south of them, with tables on dirt. Return to the water without losing orientation. | A familiar shore provides scale and context for the underwater model. |

### Reading the register

The clear day is a particular illustrated visit. The feeling of flying is a [human validation question](VERIFICATION.md#validation-cases). A recognizable section through the middle needs a documented plan center. The preview uses the [area centroid of a fixed reference opening](../BLUE-HOLE-TERRAIN.md#one-model-in-metres). The date-specific shoreline, independent section, feature tolerances and current water datum remain open. The target is a 1:1 reconstruction in real dimensions. A consistent physical scale and a demonstrated bound on error are separate checks. Use one metre per unit along all three axes, with no vertical exaggeration. Registration is provisional. Independent accuracy checks for the basin remain open.

Standalone use starts with the site's files available. A remote data provider cannot be a prerequisite. Opening an external link deliberately and launching a hosted site for the first time without service are separate questions. See [individual checks](VERIFICATION.md#verification-matrix).

The 25 current obligations describe the intended experience. In particular, BH-021 includes the reported concrete anchor, BH-024 covers the appearance of the moving view and BH-025 requires recognition. Check [actual results](VERIFICATION.md#results-and-evidence) and [pending transfers](../BLUE-HOLE-TERRAIN.md#pending-underwater-work) before treating a feature as delivered.

## History

| Revision | Affected ID | Previous wording | Change and reason | Source |
| --- | --- | --- | --- | --- |
| Discovery · 2026-12-20 | Initial BH register | No earlier Blue Hole register | Record the clear-day encounter, site fidelity, two views, restricted boundary and standalone operation. | [Decision record](ROADMAP.md#decision-record) |
| Preview · 2026-12-20 | BH-010 | New phone review task | The owner requested an interactive Pages preview of reconstructed terrain. | [Preview scope](ROADMAP.md#decision-record) |
| Unification · 2026-12-20 | BH-011 | New continuity obligation | The owner prioritized one persistent 1:1 model from bottom to top. Keep earlier studies for regression only. | [Decision record](ROADMAP.md#decision-record) |
| Sister site · 2026-12-20 | BH-012–BH-018 | New cross-site and evidence obligations | Preserve the familiar journeys and expose gaps in a single model. | [Owner direction](ROADMAP.md#decision-record) |
| Wall appearance · 2026-12-20 | BH-018 | Clarified evidence | An image can supply color without resolving distance. Preserve the distinction when applying it to a surface. | [Comparison of both passes](ROADMAP.md#decision-record) |
| Entry landmarks · 2026-12-20 | BH-019, BH-020 | Owner identified two entries and a point of rock | Preserve relative height, position and purpose in the same scene. | [Owner observations](ROADMAP.md#decision-record) |
| Training depths · 2026-12-20 | BH-009 | Nominal depths supplied | Use approximately 20 and 25 ft of fresh water. The depth evidence supplements the dated color and position checks. | [Frame controls](../BLUE-HOLE-TERRAIN.md#training-frames) |
| Descent line · 2026-12-20 | BH-021 | Additional reference | A diver identified a separate line used on both passes. The footage shows three bars. | [Site observations](ROADMAP.md#decision-record) |
| Descent line · 2026-12-20 | BH-021 | Clarified verification | The owner identified an artificial bend. Check a single coherent pose, preserving the underlying observations. | [Site observations](ROADMAP.md#decision-record) |
| Grate · 2026-12-20 | BH-022 | Owner identified the grate as the deepest landmark | Model and mark the visible exterior. Preserve the separate closure and accuracy checks. | [Site observations](ROADMAP.md#decision-record) |
| Wrapped wall · 2026-12-20 | BH-023 | Owner proposed unrolling the two passes and wrapping their colors back onto the basin | Add the positive appearance requirement alongside BH-018. Keep estimates identifiable wherever they carry color. | [Decision](ROADMAP.md#decision-record) |
| Stair profile and wall gaps · 2026-12-21 | BH-019, BH-024 | BH-019 at `39e809c` · A visitor shall be able to trace the stairs to the shallow concrete landing along the wall and distinguish the lower V of natural rock out in front. | The owner corrected the standing area and reported floating fragments. Expand BH-019 to both sides and the full profile. Add BH-024 for the appearance of the joins. BH-018 still distinguishes estimates. | [Decision](ROADMAP.md#decision-record) |
| Completing the site · 2026-12-21 | BH-001, BH-021, BH-024, BH-025 | BH-021 at `4cc77dc` · A visitor shall be able to distinguish the single red buoy and its suspended bars from both training platforms. | The owner identified the reported anchor and extended the illustration to the street. Expand BH-021 and add BH-025. Prioritize artistic continuity under BH-001 and BH-024. Preserve supported shapes and keep field verification separate. | [Decision](ROADMAP.md#decision-record) |

### Shared capabilities

The [reuse inventory](ARCHITECTURE.md#inheritance) identifies the behavior being carried forward. Check it against BH-012 through BH-017 and the [Blue Hole validation cases](VERIFICATION.md#validation-cases). Prior results from another site do not establish acceptance here. Keep regression tests for earlier faults when adapting a capability.

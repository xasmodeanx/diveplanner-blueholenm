# Blue Hole · Requirements

- **Scope** First decisions and terrain preview for Santa Rosa. These describe the intended experience.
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

### Reading the register

The clear day is a particular illustrated visit. The feeling of flying is a [human validation question](VERIFICATION.md#validation-cases). A recognizable section through the middle needs a documented plan center. The preview uses the [area centroid of an estimated opening](../BLUE-HOLE-TERRAIN.md#one-model-in-metres). The date-specific shoreline, independent section, feature tolerances and current water datum remain open. The target is a 1:1 reconstruction in real dimensions. A consistent physical scale and a demonstrated bound on error are separate checks. Use one metre per unit along all three axes, with no vertical exaggeration. Registration is provisional. Independent accuracy checks for the basin remain open.

Standalone use starts with the site's files available. A remote data provider cannot be a prerequisite. Opening an external link deliberately and launching a hosted site for the first time without service are separate questions. See [individual checks](VERIFICATION.md#verification-matrix).

## History

| Revision | Affected ID | Previous wording | Change and reason | Source |
| --- | --- | --- | --- | --- |
| Discovery · 2026-12-20 | Initial BH register | No earlier Blue Hole register | Record the clear-day encounter, site fidelity, two views, restricted boundary and standalone operation. | [Decision record](ROADMAP.md#decision-record) |
| Preview · 2026-12-20 | BH-010 | New phone review task | The owner requested an interactive Pages preview of reconstructed terrain. | [Preview scope](ROADMAP.md#decision-record) |
| Unification · 2026-12-20 | BH-011 | New continuity obligation | The owner prioritized one persistent 1:1 model from bottom to top. Keep earlier studies for regression only. | [Decision record](ROADMAP.md#decision-record) |

### Inherited obligations

The [Plan 4a register](../juniper-4a/REQUIREMENTS.md) retains all 200 current Juniper obligations and 29 retired records with their original wording and history. Their [checks and results](../juniper-4a/VERIFICATION.md) belong to Juniper. All inherited capabilities remain under review for Blue Hole. No retirement or automatic acceptance follows from starting this register. Keep the prior faults and recovery tests when adapting a capability.

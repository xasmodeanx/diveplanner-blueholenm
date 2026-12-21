# Blue Hole · Engineering guide

- **Scope** Santa Rosa, New Mexico · One reconstruction in Adventure, Explore and Plan. Separate review and inherited Juniper stages.
- **Status** current
- **Basis** [Blue Hole decisions](ROADMAP.md#decision-record) and [inherited Juniper records](../juniper-4a/index.md).
- **Format** 1

## Start here

| Task | Actor | First scenario |
| --- | --- | --- |
| Inspect reconstructed terrain on a phone | Reviewer | [S5 · Explore preview](CONOPS.md#scenarios) and [replay](../../tests/qa-browser/blue-hole/QA_PLAN.md) |
| Compare the visitor and guide workflows with Juniper | Guest or guide | [S6–S8](CONOPS.md#scenarios) and [BH-012–BH-017](VERIFICATION.md#verification-cases) |
| Experience clear water from the surface | Guest with Bubbles and Wink | [S1 · First look](CONOPS.md#scenarios) |
| See the grounds from the southern lots to the cliff | Visitor or guide | [S5](CONOPS.md#scenarios) and [BH-025](VERIFICATION.md#verification-cases) |
| Relate the central cutaway to the intact site | Explorer | [S2 · Basin shape](CONOPS.md#scenarios) |
| Locate the entries, the V, the training frames and the descent line | Local diver | [S5 · Spring guide](CONOPS.md#scenarios) and [site landmarks](../BLUE-HOLE-TERRAIN.md#entry-landmarks) |
| Follow video detail on the wall and distinguish estimated shapes | Model reviewer | [S5 · Far wall](CONOPS.md#scenarios), [camera motion](../BLUE-HOLE-TERRAIN.md#the-far-wall), [wall colors](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall), [wall and floor estimates](../BLUE-HOLE-TERRAIN.md#colors-across-the-gaps) and [light](../BLUE-HOLE-TERRAIN.md#light-as-a-check) |
| Question a dimension or geological detail | Local diver or reviewer | [S3 · Evidence](CONOPS.md#scenarios) |
| Check independence from outside services | Visitor or maintainer | [S4 · Standalone use](CONOPS.md#scenarios) |

### Which site am I reading about?

Start with the [shared model](../BLUE-HOLE-TERRAIN.md#one-model-in-metres) and [BH-011](REQUIREMENTS.md#requirements). The opening, ground, [entry landmarks](../BLUE-HOLE-TERRAIN.md#entry-landmarks), [training frames](../BLUE-HOLE-TERRAIN.md#training-frames) and underwater rock share one estimated placement. The cutaway keeps the same camera and geometry. Check [source accuracy](VERIFICATION.md#assurance-by-obligation) separately. Earlier studies serve as local comparisons. These nine pages describe the intended Blue Hole experience. The [archived engineering guide](../juniper-4a/index.md) preserves the Juniper documents from revision `3615369` with their original status labels. The checkout’s `index.html` and [baseline checks](../juniper-4a/VERIFICATION.md) refer to Juniper. For Blue Hole, start with the [review guide](../BLUE-HOLE.md). Stage [Adventure, Explore and Plan](../../blue-hole.html) or the [focused viewer](../../explore.html) with the [same tool](../../tools/stage-explore.py). Both read the same rock, estimates and landmarks. No Pueblo operating assumptions, destinations or approvals transfer.

## Commands

| Directory | Prerequisites | Action | Expected signal | Failure and recovery |
| --- | --- | --- | --- | --- |
| Repository root | Git | Run `git status --short --branch` | Identify the branch and every changed path before work. | Reconcile unexpected edits before continuing. |
| Repository root | Text editor | Find BH-005 in [requirements](REQUIREMENTS.md), follow [its case](VERIFICATION.md#verification-matrix) and locate BH-F1. | A dated shape claim needs independent checks. Explore has its own preview checks. | If a trace is missing, leave the claim open and repair the link. |
| Repository root | Node.js 24 and Python 3 for Blue Hole | Follow [local review](../BLUE-HOLE.md#local-review). | The two Blue Hole stages open in separate folders. Both identify Santa Rosa. | Restore an empty stage and check the asset revisions before retrying. |
| Repository root | Node.js 24 and Python 3 for Juniper | Follow the [baseline recipe](../../AGENTS.md#try-a-change-locally) when checking the inherited application. | The resulting site identifies Juniper. | Use [Plan 4a recovery instructions](../juniper-4a/index.md#commands). Keep results with that edition. |

## Map

| Task | Authority | Implementation | Check |
| --- | --- | --- | --- |
| Understand the guest's first look | [Scenarios](CONOPS.md), [audience](AUDIENCE.md) and [voice](VOICE.md) | [Character and view boundaries](ARCHITECTURE.md#components-and-interfaces) | [Participant tasks](VERIFICATION.md#validation-cases) |
| Assess the model and data | [Constraints and sources](CONSTRAINTS.md) | [Architecture decisions](ARCHITECTURE.md#decisions) | [Individual cases](VERIFICATION.md#verification-cases) |
| Trace what is agreed | [Requirements](REQUIREMENTS.md) and [roadmap](ROADMAP.md) | [Reuse inventory](ARCHITECTURE.md#inheritance) | [Assurance](VERIFICATION.md#assurance-by-obligation) |

## Open work

| Open item | Impact | Next check |
| --- | --- | --- |
| Shape, geology, exterior grate and platform references | Historic scale cannot establish current placement. | [Check dates and independent evidence](CONSTRAINTS.md#what-remains-to-establish). |
| Clear-water experience and standalone operation | A convincing image can still fail the visitor. | [Review open findings](VERIFICATION.md#findings-and-gaps) before design. |
| Planner workflows | Example limits and local procedures still need qualified review. | [Try a changed outing](../BLUE-HOLE.md#guide-and-guest) and check the [remaining holds](VERIFICATION.md#findings-and-gaps). |

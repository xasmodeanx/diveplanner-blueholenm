# Blue Hole · Engineering guide

- **Scope** Santa Rosa, New Mexico · Edition 19 for phone review and an [interior repair in source](../BLUE-HOLE.md#check-the-interior-repair). Adventure, Explore and Plan share one reconstruction.
- **Status** current
- **Basis** [Blue Hole decisions](ROADMAP.md#decision-record) and [project constraints](CONSTRAINTS.md).
- **Format** 1

## Start here

| Task | Actor | First scenario |
| --- | --- | --- |
| Recover a working checkout | Maintainer | [S4 · Standalone use](CONOPS.md#scenarios), [maintenance](../SUSTAINMENT.md#blue-hole-review) and [source and Pages history](../RELEASE.md#full-app-history) |
| Inspect reconstructed terrain on a phone | Reviewer | [S5 · Explore preview](CONOPS.md#scenarios) and [replay](../../tests/qa-browser/blue-hole/QA_PLAN.md) |
| Check a floating face or delayed turn | Visitor or maintainer | [Connected interior](../BLUE-HOLE-TERRAIN.md#connected-interior), [motion replay](../../tests/qa-browser/blue-hole/QA_PLAN.md#turn-response) and [BH-024, BH-026 and BH-027](VERIFICATION.md#connected-interior-review) |
| Check a received plan or prepare a new invitation | Guest or organizer | [S7–S8](CONOPS.md#scenarios), [phone instructions](../BLUE-HOLE.md#guide-and-guest) and [planner review](VERIFICATION.md#planner-review) |
| Compare the visitor and guide workflows with Juniper | Guest or guide | [S6–S8](CONOPS.md#scenarios) and [BH-012–BH-017](VERIFICATION.md#verification-cases) |
| Experience clear water from the surface | Guest with Bubbles and Wink | [S1 · First look](CONOPS.md#scenarios) |
| See the grounds from the southern lots to the cliff | Visitor or guide | [S5](CONOPS.md#scenarios) and [BH-025](VERIFICATION.md#verification-cases) |
| Relate the central cutaway to the intact site | Explorer | [S2 · Basin shape](CONOPS.md#scenarios) |
| Locate the entries, the V, the training frames and the descent line | Local diver | [S5 · Spring guide](CONOPS.md#scenarios) and [site landmarks](../BLUE-HOLE-TERRAIN.md#entry-landmarks) |
| Follow video detail on the wall and distinguish estimated shapes | Model reviewer | [S5 · Far wall](CONOPS.md#scenarios), [camera motion](../BLUE-HOLE-TERRAIN.md#the-far-wall), [wall colors](../BLUE-HOLE-TERRAIN.md#unrolling-the-wall), [wall and floor estimates](../BLUE-HOLE-TERRAIN.md#colors-across-the-gaps) and [light](../BLUE-HOLE-TERRAIN.md#light-as-a-check) |
| Question a dimension or geological detail | Local diver or reviewer | [S3 · Evidence](CONOPS.md#scenarios) |
| Check independence from outside services | Visitor or maintainer | [S4 · Standalone use](CONOPS.md#scenarios) |

### What ships

**Blue Hole.** Follow the [phone guide](../BLUE-HOLE.md). The [planner](../../blue-hole.html) at the Pages root and the [focused viewer](../../explore.html) use the [same model](../BLUE-HOLE-TERRAIN.md#one-model-in-metres). The cut keeps the camera and geometry. The [two training frames](../BLUE-HOLE-TERRAIN.md#training-frames), [entries](../BLUE-HOLE-TERRAIN.md#entry-landmarks), rock and [grounds](../BLUE-HOLE-TERRAIN.md#grounds-and-buildings) share one estimated placement. Check [accuracy and verification](VERIFICATION.md#assurance-by-obligation) separately.

The [combined stage](../../README.md#run-blue-hole-locally) places Blue Hole at the root. The checkout’s own `index.html` exists for [shared-code checks](ARCHITECTURE.md#inheritance). Follow the [release record](../RELEASE.md#full-app-history) to identify the live build.

## Commands

| Directory | Prerequisites | Action | Expected signal | Failure and recovery |
| --- | --- | --- | --- | --- |
| Repository root | Git | Run `git status --short --branch` | Identify the branch and every changed path before work. | Reconcile unexpected edits before continuing. |
| Repository root | Text editor | Find BH-005 in [requirements](REQUIREMENTS.md), follow [its case](VERIFICATION.md#verification-matrix) and locate BH-F1. | A dated shape claim needs independent checks. Explore has its own preview checks. | If a trace is missing, leave the claim open and repair the link. |
| Repository root | Node.js 24 and Python 3 for Blue Hole | Follow [local review](../BLUE-HOLE.md#local-review). | The [planner](../../blue-hole.html) and [focused viewer](../../explore.html) open in separate folders. Both identify Santa Rosa. The generated portable planner opens offline. | Restore an empty stage and check the asset revisions before retrying. |
| Repository root | Node.js 24, Python 3, Playwright and Chrome | Run [shared regression checks](../../tests/qa-browser/README.md#shared-code) when changing shared code. | Both planners retain their own site identity and invitation behavior. | Compare the [pinned baseline](ARCHITECTURE.md#inheritance) and isolate the changed contract. |

## Map

| Task | Authority | Implementation | Check |
| --- | --- | --- | --- |
| Understand the guest's first look | [Scenarios](CONOPS.md), [audience](AUDIENCE.md) and [voice](VOICE.md) | [Character and view boundaries](ARCHITECTURE.md#components-and-interfaces) | [Participant tasks](VERIFICATION.md#validation-cases) |
| Assess the model and data | [Constraints and sources](CONSTRAINTS.md) | [Architecture decisions](ARCHITECTURE.md#decisions) | [Individual cases](VERIFICATION.md#verification-cases) |
| Verify what ships | [Delivery and recovery](../RELEASE.md#blue-hole-review) | [Stage](../../tools/stage-explore.py) and [portable build](../../tools/pack-blue-hole.py) | [Browser plan](../../tests/qa-browser/blue-hole/QA_PLAN.md) |
| Trace what is agreed | [Requirements](REQUIREMENTS.md) and [roadmap](ROADMAP.md) | [Reuse inventory](ARCHITECTURE.md#inheritance) | [Assurance](VERIFICATION.md#assurance-by-obligation) |

## Open work

| Open item | Impact | Next check |
| --- | --- | --- |
| Illustrated continuity and recognition | A convincing center view can hide seams or an ambiguous landmark. | Review [the poses](../BLUE-HOLE-TERRAIN.md#inspection-poses), [pending work](../BLUE-HOLE-TERRAIN.md#pending-underwater-work) and [phone tasks](VERIFICATION.md#validation-cases). |
| Shape, geology, exterior grate and platform references | Historic scale cannot establish current placement. | [Check dates and independent evidence](CONSTRAINTS.md#what-remains-to-establish). |
| Clear-water experience and standalone operation | A convincing image can still fail the visitor. | [Review open findings](VERIFICATION.md#findings-and-gaps) before design. |
| Planner workflows | A stale notice and a briefing error are reproducible. Example limits and local procedures still need qualified review. | [Try a changed outing](../BLUE-HOLE.md#guide-and-guest) and check the [remaining holds](VERIFICATION.md#findings-and-gaps). |

# Maintaining Blue Hole

## Blue Hole review

Start with the [engineering guide](engineering/index.md), [current priorities](engineering/ROADMAP.md#open-work) and [release record](RELEASE.md#full-app-history). Treat `main` as the source baseline and `gh-pages` as the published review. The [quick start](../README.md#run-blue-hole-locally) stages the Blue Hole planner and focused viewer.

### Resume on another computer

1. Inspect the branch, working tree and staging area. Fetch current references and compare the source with the [initial integration](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1), terrain exchange and actual Pages build. Start new work on a branch from the reviewed source. Preserve independent edits. A branch tip alone cannot identify the served files.
2. Follow [local review](BLUE-HOLE.md#local-review) to build both pages and the portable planner. A clean checkout includes all runtime assets. For a served-file comparison use [the combined inventory](RELEASE.md#check-the-pages-tree). Rebuilding a model layer from its inputs is a separate check.
3. Check the [open findings](engineering/VERIFICATION.md#findings-and-gaps) and their original failure sequences. Use invented outings, isolated browser profiles and fresh output directories outside the repository. Keep captures, URLs with invitations, personal media and logs private.
4. For a terrain change, compare `origin/terrain-exchange` with the [last reviewed transfers](BLUE-HOLE-TERRAIN.md#pending-underwater-work). Windows prepares screened derivatives. Linux checks the numerical inputs, integrates the drawing, runs both viewers and verifies delivery. The [interior builder](BLUE-HOLE-TERRAIN.md#rebuild-the-illustrated-joins) reads three screened numeric fits in `tools/terrain/`. Keep the originals and their history on the exchange. Ship only the verified result.

**Keep the existing About links working.** The [Edition 19 settings](../explore/preferences.js) open project notes and the license on `feature/blue-hole-explore`. Keep that branch until the hosted and portable builds point at stable destinations. Verify both links under **About Blue Hole → About the guide** before retiring the branch. Account for downloaded copies.

**Where to resume.** Check [the mobile tasks](engineering/VERIFICATION.md#validation-cases), [the planner failures](engineering/VERIFICATION.md#planner-review) and [the underwater work](BLUE-HOLE-TERRAIN.md#pending-underwater-work). Favor continuous, identifiable illustration for missing rock. Revisit footage only when it could materially improve a shape or resolve a specific question. Keep the visible three-bar line, the proposed anchor and the separate lid distinct.

### What to repeat

| Change or report | Exercise | What to record |
| --- | --- | --- |
| A floating face, incorrect pin, surface seam or lag | Check the [whole interior](../tests/blue-hole-interior.test.cjs), [inspection poses](BLUE-HOLE-TERRAIN.md#inspection-poses) and [turn response](../tests/qa-browser/blue-hole/QA_PLAN.md#turn-response). Try the detailed and simpler views, intact and cut. Hide estimates to check the source separately. | Edition, viewer, device, pixel ratio, orientation, place, direction of turn and first bad frame. Separate missing observations from drawing defects. Record loading and gesture times separately. |
| New buildings, labels or water | Compare the [grounds](BLUE-HOLE-TERRAIN.md#grounds-and-buildings) and reflections in both viewers. Return to the pool and lose the optional layer. | Label visibility, heading, framing, fallback and response during a story turn on the target phone. |
| Sharing, equipment or a briefing | Run the [planner cases](../tests/qa-browser/blue-hole/QA_PLAN.md#review-the-full-planner) and [correction checks](../tests/qa-browser/blue-hole/QA_PLAN.md#planner-regressions). | Separate recipients, meeting and site, changed link, visible copy result, actual shared fields, briefing position and comparison result. |
| Site, procedure or calculation changes | Revisit [BH-C6](engineering/CONSTRAINTS.md#planner-assumptions) and [the shared contracts](engineering/ARCHITECTURE.md#inheritance). Check the inherited application too. | Dated source, units, independent review, previous example and the limits of reuse. |
| Packaging or recovery | Exercise the [portable file](BLUE-HOLE.md#local-review) in a disconnected profile and the two web entries with a cold cache. | Manifest and build revision, external requests, retained controls and each failed or unrun check. |

When a defect can disclose a private plan, misdirect a guest or mix builds, stop distribution and follow [Blue Hole recovery](RELEASE.md#blue-hole-review). Preserve the failing sequence using synthetic data. Keep observations from real devices, participants and qualified site reviewers separate from software results.

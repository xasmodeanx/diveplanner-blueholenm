# Blue Hole · Engineering handoff

**21 December 2026 · Source integration.** The Blue Hole source is under [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) on `feature/blue-hole-explore`. Check the [engineering guide](docs/engineering/index.md), [maintenance steps](docs/SUSTAINMENT.md#resume-on-another-computer) and [open findings](docs/engineering/VERIFICATION.md#findings-and-gaps). Review the latest `main`, exchange and Pages revisions separately. Keep the feature branch while the published About links use it. Retire this temporary handoff before the source merge.

[Adventure, Explore and Plan](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) · [Focused model](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map) · [Phone guide](docs/BLUE-HOLE.md) · [Build and recovery](docs/SUSTAINMENT.md#blue-hole-review)

## What visitors have

[Edition 19](docs/RELEASE.md#full-app-history) is source `fb95e4a` and Pages `f9d3205`. Both maps include the street, lots, buildings, picnic shelters and cliff in the same scene as the pool. Open **Spring guide → Explore the grounds**, try the menu and choose **Pool**. The two live response checks, local packages and emulated views are recorded separately from phone and field acceptance. This documentation update leaves the application and deployment unchanged.

## Next work

1. **Check the phone experience.** Observe a visitor moving from the street to the pool before naming landmarks. Check short landscape labels, the view from the cliff, the return to the pool, a late load during Adventure and fallback. Follow [BH-V05](docs/engineering/VERIFICATION.md#validation-cases) and the [browser plan](tests/qa-browser/blue-hole/QA_PLAN.md). The [focused viewer test](tests/qa-browser/blue-hole/QA_PLAN.md#focused-viewer-check) now distinguishes the grounds menu from the earlier study picker.
2. **Finish the underwater drawing.** Favor plausible, removable illustration for missing surfaces. Preserve recorded rock, the ruler, one metric scene and its central cut. Reopen footage only for a material improvement. Use the [inspection poses and edge IDs](docs/BLUE-HOLE-TERRAIN.md#inspection-poses) at the stairs, V, undercuts and floor. Keep both landing wings and the reported upper ledge distinct from the lower point.
3. **Check the exchange before importing.** Windows paused at `df5d762` on `terrain-exchange`. Linux owns the integration. The [three backing fits, visibility study and proposed bucket](docs/BLUE-HOLE-TERRAIN.md#pending-underwater-work) remain outside Edition 19. Keep the taut three-bar line and its bend separate from the round lid. The fastening is unknown.
4. **Reproduce the planner failures.** A damaged-link warning can survive a valid preview. Resuming **Gas and signals** can fail after a unit change and rotation. Use the [exact retests](tests/qa-browser/blue-hole/QA_PLAN.md#planner-regressions) including a populated reserve and the recipient’s actual message. Keep application corrections and the [release checks](docs/engineering/VERIFICATION.md#assurance-by-obligation) open.

Keep the [two build inventories](docs/RELEASE.md#blue-hole-review) and portable planner independent of outside services. Use synthetic invitations. Keep recordings, logs, profiles and captures private. Physical phone, spoken access, first-time visitor, site accuracy and qualified planning review remain open.

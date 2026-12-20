# Blue Hole Explore

Repository `xasmodeanx/diveplanner-blueholenm` · branch `feature/blue-hole-explore` · [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1).

The goal is a standalone Santa Rosa guide with a common 3D basin and central cutaway. [Explore](explore.html) has individual surfaces, a trial shoreline fit, a separate bottom alignment and a historical size diagram. The [terrain record](docs/BLUE-HOLE-TERRAIN.md) explains the units. The old land survey helps check rough horizontal scale at the rim. It remains a separate view. The root planner still belongs to Juniper Breaks.

The first four releases passed live Chromium replay. The local experiment opens at Floor + wall, which adds afternoon and morning rock to the initial floor. All three inputs share one frame. Motion and the dive profile support only a rough scale. The 264-view bottom trial and 127-view check disagree on relative height. The combined view passed the [local replay](tests/qa-browser/blue-hole/QA_PLAN.md), including touch emulation, mixed-version recovery and failed requests. Use the [release procedure](docs/RELEASE.md) to check deployed bytes separately. The static package needs no video or remote terrain provider. Physical phone trials, complete bathymetry, site-specific planning and field checks remain open.

The owner asked for one persistent model at the same scale from bottom to top. Keep the study interface local. The next public update needs to combine the ground, the rim and the rock and retain their relationships when cut. Keep separate measurements for validation before placing a surface. See [open work](docs/engineering/ROADMAP.md#open-work) and [checks](docs/engineering/VERIFICATION.md).

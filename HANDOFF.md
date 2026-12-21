# Blue Hole · Phone review

[Adventure, Explore and Plan](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=15-plan) · [Focused viewer](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=15-map) · [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1)

Use `feature/blue-hole-explore` for the [review build](docs/BLUE-HOLE.md). The [verified static inventories](docs/RELEASE.md#blue-hole-review) belong on `gh-pages`. Preserve both main branches and the [inherited Juniper build](docs/juniper-4a/index.md). Keep the review separate from production promotion.

## Edition 15

- The two views share the [same basin](docs/BLUE-HOLE-TERRAIN.md#one-model-in-metres), camera controls, sprites and landmark definitions. In the full review, start with **Adventure with Bubbles** and follow the guest’s view over the edge. Test Explore, a synthetic plan, the guest link and the briefing. Keep the portable copy separate from hosted sharing.
- [Stair landing and The V](docs/BLUE-HOLE-TERRAIN.md#the-landing-and-the-v) show two standing areas with a distinct exposed face. The reported 12 ft is near the top of the overhang. The pin marks the lower point. Inspect the underside in a turn. Preserve the discrepancy between the two concrete fits.
- Rebuild the four additional rock transfers from `terrain-exchange` at `ed8a393`, `7a7cc6c`, `cf96db5` and `f9d54d9`. Apply the [shelf registration](docs/BLUE-HOLE-TERRAIN.md#reconciling-the-shelf) only once and only to its three ranges. Recheck the [mask around the lid](docs/BLUE-HOLE-TERRAIN.md#round-lid-and-loop), steps, and historical ground. Newer rock is already in the common frame. Review older groups against the array digests before changing their order.
- Rebuild and compare the [GLB](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-published-glb), [color transfer](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-wall-colors) and [estimated joins](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-illustrated-joins). Recompute the earlier coverage under the current exclusions before counting additions. Keep all estimated connections out of hits on recorded rock.
- Run the [browser checks](tests/qa-browser/blue-hole/QA_PLAN.md) and verify the served bytes against staging. Preserve synthetic histories, lost graphics, changed meeting, old-link recovery and the two prior landing faults as regression cases. See PR 1 for delivery receipts.

The [first full review](docs/RELEASE.md#full-app-history) is live. After any canvas change check its name in Explore, Measure, Adventure and free swim, then upon returning. Check the closed cave with and without graphics. Two earlier documents recovered a changed synthetic meeting through the new root. Keep the V chapter title separate from the **V tip** marker even after redraw.

## Open review

Check the V and the landing in profile with a local diver. Check how a first-time visitor understands the hatching and the apparent separation of the platforms and floor. Test turns on a physical phone. Absolute scale, the old shoreline, platform locations, the metal and its backing and much of the wall remain approximate. Keep the cave closed in every view. The [open work](docs/engineering/ROADMAP.md#open-work) and [verification record](docs/engineering/VERIFICATION.md) distinguish local checks from field validation. Protect personal data, camera frames, logs, captures and invitations in every tree.

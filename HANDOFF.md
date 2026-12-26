# Blue Hole · Interior review

**25 December 2026** · [xasmodeanx/diveplanner-blueholenm](https://github.com/xasmodeanx/diveplanner-blueholenm) · `fix/blue-hole-interior` from `main` at `42f1c4a`

Both viewers use a [connected interior](docs/BLUE-HOLE-TERRAIN.md#connected-interior). The old drawing hid cracks without joining neighboring triangles. The new one joins the illustrated wall and floor along full edges and keeps the original patches available with **Estimated fill** off. During a turn the viewer draws the latest pose once per frame and restores detail after release.

The [local checks](docs/engineering/VERIFICATION.md#connected-interior-review) compare both meshes and repeat the same gestures on the earlier build and this one. The [staging and portable checks](docs/RELEASE.md#local-interior-review) identify the candidate. Use Node.js 24, Python 3 and a POSIX shell for the [local build](README.md#run-blue-hole-locally). Only an offline rebuild of the drawing needs the [numeric fits and Python packages](docs/BLUE-HOLE-TERRAIN.md#rebuild-the-illustrated-joins).

Review against the current `main` and remove this temporary note before merging. Keep the [published review](docs/RELEASE.md#full-app-history) separate. Next, repeat [the turns and ruler checks](docs/BLUE-HOLE.md#check-the-interior-repair) on a physical phone. Device, visitor and site accuracy checks remain open. The reported anchor still awaits illustration. See [the earlier planner failures](docs/engineering/VERIFICATION.md#planner-review) and [roadmap](docs/engineering/ROADMAP.md#where-we-are).

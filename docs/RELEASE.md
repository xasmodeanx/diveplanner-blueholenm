# Release and rollback

## Blue Hole review

The [full review](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=19-plan) and [focused viewer](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=19-map) share an edition on the Blue Hole repository’s `gh-pages` branch. The Pages source is the root of `gh-pages`. [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) covers the initial source integration into `main`. A Pages deployment is a separate operation. This is a phone review. Production promotion requires separate approval.

**Edition 19** adds the [illustrated grounds](BLUE-HOLE-TERRAIN.md#grounds-and-buildings) to both viewers. For the deployed source, Pages commit and manifest see [full app history](#full-app-history). A documentation change leaves the site unchanged. Keep `feature/blue-hole-explore` available while the [published About links](SUSTAINMENT.md#resume-on-another-computer) depend on it.

- **Review URLs** use `19-plan` and `19-map` for fresh requests. The HTML identifiers stay at `15-plan` and `15-map`. The current [writer](../explore/app.js) creates `?edition=15-plan#invite=bh1.…` from the hosted planner. Use the invitation from the writer unchanged. The query alone cannot identify a deployment.
- **Assets** have their own revision keys. Keep `grounds.js`, `grounds.css` and `grounds.bin` together in both stages and in the portable planner. Edition 19 keeps the GLB, rim, joins and wall colors from Edition 18. [Staging](../tools/stage-explore.py) maps old viewer script names to the appropriate recovery code. Copying the source tree would omit those substitutions.

1. Work from the reviewed source change. Follow [local review](BLUE-HOLE.md#local-review). Verify the standalone file and the two staging inventories independently. Run the [phone and recovery checks](../tests/qa-browser/blue-hole/QA_PLAN.md) and the [additional checks for shared code](../tests/qa-browser/README.md#shared-code). Record the last supported revision and every open limitation.
2. Use [the combined check](#check-the-pages-tree) in a fresh directory. Compare the proposed Pages tree with the two verified inventories. Put the 70 planner files at the root and the 30 focused files under `terrain/`, including both empty `.nojekyll` files. Keep the earlier review address working with a local link from `review/index.html`. Check all 101 paths, bytes and file types for this edition. Keep tests, history, source media, local captures, example invitations and portable copies out of that tree. Inspect outgoing changes for accidental personal data.
3. Publish the verified preview tree in a single commit based on the previous `gh-pages` head. Check for intervening work. Stop on divergence. Wait for the exact revision to deploy. Fetch both inventories from Pages and compare their digests with staging. Reopen the welcome, section, `review/` link and old viewer bookmark on the served site. Invitations point to the root. A cached viewer offers a fresh request that carries the invitation fragment. Check an old link and an interrupted transfer before accepting a replacement.
4. To recover from stale content, lost control, disclosure or incorrect site identity, stop distribution and restore the previous verified tree with a new commit. Recheck the served files. For a regression introduced by Edition 19, the previous combined review is [Edition 18](#full-app-history). Keep the same planner and focused routes. The last focused-only version was Edition 14, source `39e809c`, Pages `93e6ad5`. Reverting to it withdraws the planner and its hosted invitations. Tell affected reviewers. For suspected disclosure, alert the owner privately and check what remains accessible through history, caches and forwarded links. Restoring the tree leaves earlier commits and shared copies in place.

### Local interior review

**25 December 2026 · Unreleased.** The [connected interior](BLUE-HOLE-TERRAIN.md#connected-interior) was checked against the previous source at `42f1c4a`. This source change leaves the public review at Edition 19. Changed script and style requests use `20-plan` or `20-map` for cache separation. The invitation writer, current HTML identifiers, GLB, wall atlas, rim and grounds are unchanged. Deliver the new model reader, interior decoder, drawing, scene, controller and interaction changes together. A prior model script cannot interpret this drawing.

| Local artifact | SHA-256 |
| --- | --- |
| Combined inventory, 101 files | `dbe9eb88e235ff900c0a84c3288499fd17df7ade52f69e8c837a93d2d7fa7139` |
| Portable planner, 19,463,891 bytes | `08043a5863fde78a8d37169c9cbb883f758338fa68070d49e5dc66f25d19e33f` |
| BHJ2 drawing, 1,580,454 bytes | `203e2139de8dc312961413338a93771fba49586322840b0201c9de3198313ed3` |

See the [motion and geometry results](engineering/VERIFICATION.md#connected-interior-review). Keep offline builder inputs outside both distributions. Compare the complete tree again after any change to a staged file. Record handset review and publication separately. The last published recovery tree is Edition 19.

### Check the Pages tree

From the repository root with Python 3, use a new output directory. Keep both manifests outside the served folder. This checks the current checkout. Use the source revision for the edition you intend to reproduce.

```sh
set -eu
out=$(mktemp -d)
python3 tools/stage-explore.py "$out/pages" --pages > "$out/pages.json"
python3 tools/stage-explore.py "$out/pages" --pages --check > "$out/checked.json"
cmp "$out/pages.json" "$out/checked.json"
python3 -c 'import hashlib, pathlib, sys; b = pathlib.Path(sys.argv[1]).read_bytes(); print(hashlib.sha256(b).hexdigest())' "$out/pages.json"
```

The digest covers the stage command’s exact JSON output including its final newline. Compare the proposed Git tree by path, regular file mode and content. After deployment, check the Pages build revision independently. Use the target edition’s own manifest and query when restoring a previous tree. For Edition 19 fetch the 99 ordinary files plus the three directory URLs at the project root, `terrain/` and `review/`. Each directory response should match its own `index.html`. That gives **102 responses per pass**. Check each URL once without a query and once with `?edition=19-plan`, including the focused files. Verify the empty markers in Git. Inspect the focused entry separately with `?edition=19-map`. Record failures, retries and the final revision. A human phone check is still needed.

### Full app history

| Edition · 21 December 2026 | Source | Pages | Verified delivery |
| --- | --- | --- | --- |
| 19 · Illustrated grounds | [fb95e4a](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/fb95e4a97b2d16cd8c462feafb288d62ba9ceda9) | [f9d3205](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/f9d3205dbc31f4a3ef803b8d3e9c5882a98dc93a) | 101 paths. Each pass matched 102 responses. Pages reported built at 19:25:33 UTC. |
| 18 · Continuous bank and entries | [c8e7605](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/c8e76050dc415f9457d1dd222d694d32b52e2a2c) | [cd1f512](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/cd1f5126b730c1ab43091e3121b7d2d93a25c110) | 95 paths. Each pass matched 96 responses. Pages reported built at 18:50:38 UTC. |

**Edition 19.** Manifest SHA-256 `5d561bf45d13eb0e28c1adcbb7e170f26b2a0aa9940dd36094ddae553048c971`. The 226 Node tests passed. Both live maps opened the grounds and the blue shades, visited the open pavilion and returned to the pool. Local Chromium also exercised this sequence in the 19,328,326-byte offline planner. The wider site replaced the earlier surroundings in the intact scene. Underwater transfers after the [crest fit](BLUE-HOLE-TERRAIN.md#pending-underwater-work) remain outside this build. See [known gaps](engineering/VERIFICATION.md#findings-and-gaps) before using these checks.

**Edition 18.** Manifest SHA-256 `ee87da914faabe85fb52b1ebc4c7c5b11b33762e6d79849ba6ae4e1d44d2da3d`. The 222 Node tests passed. Live Chromium checks included the planner visit, focused viewer, wall and toggling the detailed bank. The shoreline checks belong to this build. Preserve them separately from the smaller Edition 19 live visit.

#### Earlier combined reviews

On 21 December the owner requested the full app at the Pages root. The first combined review used [source b747803](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/b74780364b48fed3b851aa48c1f45b7372bf0545) and [Pages 11085b3](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/11085b3fd20ca37c3cf0c98afc7b9b0a40110ea2). The staging manifest SHA-256 was `33abcbfd053b0e15615a708e265273c02efee4080dc7d40f88d8ff7815c86a43`. The rebuilt GLB and offline HTML matched the archive. The published commit contained 89 reviewed files. Two fresh passes each matched all 87 public files and the three directory pages. A phone replay without graphics reached the welcome, proposal, guide and text Adventure.

The Edition 15 follow-up corrected the accessible canvas name during Measure and added the cave warning to the canvas name in Adventure and free swim. Recheck on an earlier cached page, from a cold start and in the standalone file. The site identity, invitation version, measurements and model are unchanged. The controller script has a new query for both entry pages. See [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) for the review history.

Before Edition 16 the verified rollback pair was source `238053d` and Pages `e3a4d42`. Its 89-file inventory matched all 87 ordinary files and three directory pages. The later read-only phone replay covered the story, map, ruler and swim. Preserve the complete planner and current guest links during a review update.

Edition 16 added the [local sky and water](../explore/surface.js), a revised first look and [new returns under the ledges](BLUE-HOLE-TERRAIN.md#closing-the-visible-gaps). [Source fed9d1f](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/fed9d1f799f5fb93311c8e3a8559d84b7b72b88b) and [Pages 7f53d34](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/7f53d3465248ceb6209c69e50b04daa54692177a) were verified on 21 December. The 91-file tree matched the stage, with manifest SHA-256 `3001870acc499f70eba57112c110586b453f24deba2d05bd30101eeda37d8689`. Both served passes matched the 89 ordinary files and three directory responses. Read-only Chromium checks covered the planner visit, focused map and wall.

Edition 17 brought the illustrated bluff, planting and reflected ledge to [source b9fe23b](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/b9fe23b8b176e50ca2c7c26abea664ed1d8730ef) and [Pages 43204cc](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/43204cca4d176401df3c0c2f5b872b5f65f9b42a). Both were verified on 21 December. The manifest SHA-256 was `b54c3e56b12f92a27af1314ca32eaab2798e5adbc7fe58eed63d921f8f715569`. Both sets of 96 requests matched after retrying two temporary service errors. Fresh Chromium sessions checked both cliff views, the tour, the focused map, measurements and wall colors.

### Focused viewer history

Blue Hole preview history on 2026-12-20 began with source `0a4b8af` and Pages `566d386`. All 14 served files matched staging and the live phone replay passed. The second package adds the [historical survey, outcrop, stonework and fitted stairs](BLUE-HOLE-TERRAIN.md). It contains 18 served files plus the Pages control file. The second release at `c7549e0` passed live replay and hash comparison on 2026-12-20. The third package opens at the partial floor and adds bottom samples with an optional two-surface fit. Its 20 public files plus the Pages control file exclude the original recordings, logs and exchange packet. The third release at `abd3ecb` passed live replay and hash comparison on 2026-12-20. Edition 4 places three existing surfaces in a trial rim fit, with the same 21-file inventory. The rim build `c50d9f4` passed live replay and all 20 served hashes matched. The unpublished Edition 5 experiment added the afternoon rising rock and a matching morning section. Its [three-layer rebuild](BLUE-HOLE-TERRAIN.md#floor-and-wall) remains available as a local fixture. See [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) for the review history.

Edition 6 at source `3db159b` and Pages `ef5d03e` superseded the study picker. Its root and 13 served files matched staging and the live replay passed on 2026-12-20.

Edition 7 at source `99f206e` and Pages `d2b1b8d` added approximate training frames, floats and focus depth. Its previous package remains available in Pages history.

Blue Hole Edition 8 at source `54ae2b6` and Pages `67ab90a` added [six sets of wall observations](BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings), a shelf correction and a control to inspect the gaps. All 13 served files matched the stage and live replay passed. Keep earlier editions available for regression checks.

Blue Hole Edition 9 added [three more wall patches](BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings), [two distinct entries](BLUE-HOLE-TERRAIN.md#entry-landmarks), the V, a separate buoy and three suspended bars, corrected nominal training depths, drawn surroundings, place labels and the Spring guide. The focused package contained 19 served files plus `.nojekyll`. The local `--studies` fixture stayed outside Pages.

Edition 9 was published from [2734357](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/2734357e958117cf4431c1e9e992ff57d8678f86) as [1bbe83a](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/1bbe83a9b76441ba0ee6aedbc09e1a07a08b1ae6). The archived source reproduced the build. All 164 local tests passed. Both forms of the public root and the 19 file responses matched the stage. The live Chromium replay at 320–1,280 px passed, including graphics loss and corrupt data. An earlier run showed up to two levels of color variation after repainting the page background. A second run passed the exact comparison but timed out on a zoom action. A full repaint and a longer action timeout retained every assertion on the final run.

Blue Hole Edition 10 added the [closed grate](BLUE-HOLE-TERRAIN.md#closed-grate) and 3.20 m² of adjacent rock. Feature `1a18448` passed 168 Node.js checks and the staged phone replay. All 19 runtime files and the root response matched Pages `b66e58d` byte for byte. The live replay passed, including graphics failure, reload and missing data. Under host load, earlier live attempts reached operation timeouts. The repeat used one CPU and a 210-second allowance per operation with the same assertions.

Edition 11 added the [far wall](BLUE-HOLE-TERRAIN.md#the-far-wall), the reverse side and a correction to the [descent line](BLUE-HOLE-TERRAIN.md#descent-line). Feature `175ea46` passed 172 Node.js checks, the staged and live phone replay and byte comparisons of 19 runtime files and the root response at Pages `8d1c0c4`.

Edition 12 added [rock by the line](BLUE-HOLE-TERRAIN.md#rock-by-the-line) and [optional wall color](BLUE-HOLE-TERRAIN.md#rebuild-the-wall-colors). Source `995cbb2` passed 182 Node.js checks. All 21 runtime files and the root response matched Pages `8075762` with the plain and versioned links. The live replay followed the same two marks on rock through turns in both directions with and without the estimated wall. The grate close-up stayed unchanged.

Edition 13 added [rock in both recordings](BLUE-HOLE-TERRAIN.md#both-walls-and-the-bed) and [illustrated color](BLUE-HOLE-TERRAIN.md#colors-across-the-gaps). Source `c327bf9` passed 186 Node.js checks. All 21 runtime files and the root response matched Pages `f21a17e` at both links. The phone and color replays passed on the live site.

Edition 14 added [patches from opposite passes](BLUE-HOLE-TERRAIN.md#comparing-opposite-passes). The last focused-only review paired source `39e809c` with Pages `93e6ad5`. Its 21 runtime files and root response preceded the combined planner. Retain this page for [old bookmark and recovery checks](../tests/qa-browser/blue-hole/QA_PLAN.md#cached-page-inputs).

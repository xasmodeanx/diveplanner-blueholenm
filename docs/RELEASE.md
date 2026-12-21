# Release and rollback

## Blue Hole review

The [full review](https://xasmodeanx.github.io/diveplanner-blueholenm/?edition=18-plan) and [focused viewer](https://xasmodeanx.github.io/diveplanner-blueholenm/terrain/?edition=18-map) share an edition on the Blue Hole repository’s `gh-pages` branch. Keep both main branches and Juniper Pages separate. This is a phone review. Production promotion requires owner approval.

Edition 18 joins the [stairs, slab, banks and full cut](BLUE-HOLE-TERRAIN.md#above-the-water) on the shared model. The compatible page identifiers remain `15-map` and `15-plan`. Revised scripts use `18-map` and `18-plan`. Keep the optional bank reader, the updated joins and both exact binaries with their corresponding model in both stages and the offline file. The original GLB and wall color file remain unchanged.

1. Work from the reviewed source change. Follow [local review](BLUE-HOLE.md#local-review). Verify the standalone file and the two staging inventories independently. Run the [phone and recovery checks](../tests/qa-browser/blue-hole/QA_PLAN.md) and the inherited Juniper checks below for shared code. Record the last supported revision and every open limitation.
2. Stage once with `python3 tools/stage-explore.py "$out/pages" --pages` and repeat with `--check`. Compare the proposed Pages tree with the two verified inventories. Put the 67 planner files at the root and the 27 focused files under `terrain/`, including both empty `.nojekyll` files. Keep the earlier review address working with a local link from `review/index.html`. Check all 95 paths, bytes and file types. Keep tests, history, source media, local captures, example invitations and portable copies out of that tree. Inspect outgoing changes for accidental personal data.
3. Publish the verified preview tree in a single commit based on the previous `gh-pages` head. Check for intervening work. Stop on divergence. Wait for the exact revision to deploy. Fetch both inventories from Pages and compare their digests with staging. Reopen the welcome, section and old viewer link on the served site. Invitations point to the root. A cached viewer offers a fresh request that carries the invitation fragment. Check an old link and an interrupted transfer before accepting a replacement.
4. To recover from stale content, lost control, disclosure or incorrect site identity, stop distribution and restore the previous verified tree with a new commit. Recheck the served files. Before this combined preview the last focused-only version was Edition 14, source `39e809c`, Pages `93e6ad5`. Reverting to it withdraws the planner and its hosted invitations. Tell affected reviewers. Removing content cannot recall a forwarded link.

### Full app history

On 21 December the owner requested the full app at the Pages root. The first combined review used [source b747803](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/b74780364b48fed3b851aa48c1f45b7372bf0545) and [Pages 11085b3](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/11085b3fd20ca37c3cf0c98afc7b9b0a40110ea2). The staging manifest SHA-256 was `33abcbfd053b0e15615a708e265273c02efee4080dc7d40f88d8ff7815c86a43`. The rebuilt GLB and offline HTML matched the archive. The published commit contained 89 reviewed files. Two fresh passes each matched all 87 public files and the three directory pages. A phone replay without graphics reached the welcome, proposal, guide and text Adventure.

The follow-up corrects the accessible canvas name during Measure and adds the cave warning to the canvas name in Adventure and free swim. Recheck on an earlier cached page, from a cold start and in the standalone file. The site identity, invitation version, measurements and model are unchanged. The controller script has a new query for both entry pages. Record the exact deployed follow-up and replay limits in [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1).

Before Edition 16 the verified rollback pair was source `238053d` and Pages `e3a4d42`. Its 89-file inventory matched all 87 ordinary files and three directory pages. The later read-only phone replay covered the story, map, ruler and swim. Preserve the complete planner and current guest links during a review update.

Edition 16 added the [local sky and water](../explore/surface.js), a revised first look and [new returns under the ledges](BLUE-HOLE-TERRAIN.md#closing-the-visible-gaps). [Source fed9d1f](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/fed9d1f799f5fb93311c8e3a8559d84b7b72b88b) and [Pages 7f53d34](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/7f53d3465248ceb6209c69e50b04daa54692177a) were verified on 21 December. The 91-file tree matched the stage, with manifest SHA-256 `3001870acc499f70eba57112c110586b453f24deba2d05bd30101eeda37d8689`. Both served passes matched the 89 ordinary files and three directory responses. Read-only Chromium checks covered the planner visit, focused map and wall.

Edition 17 brought the limestone bluff, planting and reflected ledge to [source b9fe23b](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/b9fe23b8b176e50ca2c7c26abea664ed1d8730ef) and [Pages 43204cc](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/43204cca4d176401df3c0c2f5b872b5f65f9b42a). Both were verified on 21 December. The manifest SHA-256 was `b54c3e56b12f92a27af1314ca32eaab2798e5adbc7fe58eed63d921f8f715569`. Both sets of 96 requests matched after retrying two temporary service errors. Fresh Chromium sessions checked both cliff views, the tour, the focused map, measurements and wall colors.

### Focused viewer history

Blue Hole preview history on 2026-12-20 began with source `0a4b8af` and Pages `566d386`. All 14 served files matched staging and the live phone replay passed. The second package adds the [historical survey, outcrop, stonework and fitted stairs](BLUE-HOLE-TERRAIN.md). It contains 18 served files plus the Pages control file. The second release at `c7549e0` passed live replay and hash comparison on 2026-12-20. The third package opens at the partial floor and adds bottom samples with an optional two-surface fit. Its 20 public files plus the Pages control file exclude the original recordings, logs and exchange packet. The third release at `abd3ecb` passed live replay and hash comparison on 2026-12-20. Edition 4 places three existing surfaces in a trial rim fit, with the same 21-file inventory. The rim build `c50d9f4` passed live replay and all 20 served hashes matched. The unpublished Edition 5 experiment added the afternoon rising rock and a matching morning section. Its [three-layer rebuild](BLUE-HOLE-TERRAIN.md#floor-and-wall) remains available as a local fixture. Use [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1) for review.

Edition 6 at source `3db159b` and Pages `ef5d03e` superseded the study picker. Its root and 13 served files matched staging and the live replay passed on 2026-12-20.

Edition 7 at source `99f206e` and Pages `d2b1b8d` added approximate training frames, floats and focus depth. Its previous package remains available in Pages history.

Blue Hole Edition 8 at source `54ae2b6` and Pages `67ab90a` added [six sets of wall observations](BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings), a shelf correction and a control to inspect the gaps. All 13 served files matched the stage and live replay passed. Keep earlier editions available for regression checks.

Blue Hole Edition 9 adds [three more wall patches](BLUE-HOLE-TERRAIN.md#second-pass-through-both-recordings), [two distinct entries](BLUE-HOLE-TERRAIN.md#entry-landmarks), the V, a separate buoy and three suspended bars, corrected nominal training depths, drawn surroundings, place labels and the Spring guide. [Rebuild the single GLB](BLUE-HOLE-TERRAIN.md#rebuild-the-published-glb) and run the [current replay](../tests/qa-browser/blue-hole/QA_PLAN.md). The default stage has 19 served files plus `.nojekyll`. It includes only one model and an old-script recovery link. Never publish the `--studies` stage. Check the GLB, camera, clipping of both training frames, focus depth, stale bookmarks and all content hashes after deployment. Verify that the feature PR remains open and the Blue Hole main branch and Juniper are unchanged. The prior checked Pages tree is `67ab90a`. If an update fails, restore its exact contents as a reviewed forward change and replay that version. Record the deployed source and Pages commits and live verification in the PR.

Edition 9 was published from [2734357](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/2734357e958117cf4431c1e9e992ff57d8678f86) as [1bbe83a](https://github.com/xasmodeanx/diveplanner-blueholenm/commit/1bbe83a9b76441ba0ee6aedbc09e1a07a08b1ae6). The archived source reproduced the build. All 164 local tests passed. Both forms of the public root and the 19 file responses matched the stage. The live Chromium replay at 320–1,280 px passed, including graphics loss and corrupt data. An earlier run showed up to two levels of color variation after repainting the page background. A second run passed the exact comparison but timed out on a zoom action. A full repaint and a longer action timeout retained every assertion on the final run.

Blue Hole Edition 10 added the [closed grate](BLUE-HOLE-TERRAIN.md#closed-grate) and 3.20 m² of adjacent rock. Feature `1a18448` passed 168 Node.js checks and the staged phone replay. All 19 runtime files and the root response matched Pages `b66e58d` byte for byte. The live replay passed, including graphics failure, reload and missing data. Under host load, earlier live attempts reached operation timeouts. The repeat used one CPU and a 210-second allowance per operation with the same assertions.

Edition 11 added the [far wall](BLUE-HOLE-TERRAIN.md#the-far-wall), the reverse side and a correction to the [descent line](BLUE-HOLE-TERRAIN.md#descent-line). Feature `175ea46` passed 172 Node.js checks, the staged and live phone replay and byte comparisons of 19 runtime files and the root response at Pages `8d1c0c4`.

Edition 12 added [rock by the line](BLUE-HOLE-TERRAIN.md#rock-by-the-line) and [optional wall color](BLUE-HOLE-TERRAIN.md#rebuild-the-wall-colors). Source `995cbb2` passed 182 Node.js checks. All 21 runtime files and the root response matched Pages `8075762` with the plain and versioned links. The live replay followed the same two marks on rock through turns in both directions with and without the estimated wall. The grate close-up stayed unchanged.

Edition 13 added [rock in both recordings](BLUE-HOLE-TERRAIN.md#both-walls-and-the-bed) and [illustrated color](BLUE-HOLE-TERRAIN.md#colors-across-the-gaps). Source `c327bf9` passed 186 Node.js checks. All 21 runtime files and the root response matched Pages `f21a17e` at both links. The phone and color replays passed on the live site.

Edition 14 adds [patches from opposite passes](BLUE-HOLE-TERRAIN.md#comparing-opposite-passes). Rebuild both assets, visit all twelve guide stops and run the [phone, color and recovery checks](../tests/qa-browser/blue-hole/QA_PLAN.md). Verify the floor and the stripe cue before opening a note, the seam, the exposure of new rock, clipping, blocked labels, gear and closure. Include a shader rejection, true graphics loss during the color download and both orders of character loading. Publish only the staged terrain preview from the reviewed feature branch. Compare all 21 runtime files and the root response, then repeat the phone and color replays live. Record results in [PR 1](https://github.com/xasmodeanx/diveplanner-blueholenm/pull/1). Keep both main branches unchanged. Use the checked tree at `f21a17e` for forward restoration if necessary.

## Juniper Breaks release procedure

There is one [test site](https://xasmodeanx.github.io/diveplanner-beta/). The [production site](https://xasmodeanx.github.io/diveplanner/) changes when the source repository’s main branch publishes. Opening a pull request keeps production unchanged. Candidate review and authorization to promote are separate decisions.

| Repository | Pages source | Intended contents |
| --- | --- | --- |
| xasmodeanx/diveplanner-beta | main, root | Exact preview site subtree including .nojekyll |
| xasmodeanx/diveplanner | main, root | Tracked application including the generated comparison. The Pages build uses [_config.yml](../_config.yml) to exclude development files and disable the default theme. Without `theme: null`, Pages adds an unused `assets/css/style.css` outside the manifest. |

## Build a candidate

1. Identify both live branch tips, Pages settings, open PRs and the intended candidate. Record the previous known-good revisions and homepage digests before any change. Confirm the production diff and preserve any independent work.
2. Use a clean checkout. Update the displayed edition, changed asset keys including lazy imports, comparison template, tests and release notes together. Keep each new label unique.
3. Generate the public comparison only from the fixed synthetic command below. Check the exit status before replacing the tracked file. Stage both packages into fresh directories outside the checkout.

```sh
set -eu
out=$(mktemp -d)
node tools/compare.cjs > "$out/compare.html"
cmp "$out/compare.html" compare.html
python3 tools/stage.py "$out/release"
python3 tools/stage.py "$out/release" --check
python3 tools/stage.py "$out/trial" --preview
python3 tools/stage.py "$out/trial" --preview --check
```

When intentionally regenerating after an edit, inspect the difference, copy the verified output into the root and rerun the checks. Reject an unexpanded template, symlink, private trace or additional file. The manifest maps paths to SHA-256 digests. Store it with the test record outside the served directory.

## Identify the build under test

The maintenance build uses **Plan 4a** and asset key **Plan4a**. Production publishes the main root automatically. This change uses the reviewed source PR only. Keep the beta at its earlier revision. The previous production source is `0d0a64ac2109ad5566da63f70adcd6a43be1460c` with homepage SHA-256 `b40ec48aefb5dda6645496eaa00648c2408fcd090e40b5484bb115bff984d1f3`. See the [correction replay](juniper-4a/VERIFICATION.md#correction-replay). Confirm the live build and rollback authority before intervening.

The earlier approved release uses *Plan 4* and asset key *Plan4*. The owner authorized [PR #1](https://github.com/xasmodeanx/diveplanner/pull/1) on 19 December 2026. See [the reviewed source, preview and manifest](juniper-4a/VERIFICATION.md#owner-acceptance). Preserve the existing indexing policy. For that promotion the rollback reference is main `9f97ccaa758f990cc02738069677ff44100d2b2a` with homepage SHA-256 `ef451d0d68b4b6ea4ba21522d71d71db3233d1432c2e5ae0d466ee830b461092`.

The historical [Plan 4 deployment](https://github.com/xasmodeanx/diveplanner/actions/runs/50543997387) completed at merge `0d0a64a`. The release check recorded 67 matching public files across 122 URLs, nine excluded paths absent and a guest proof match with aligned display settings. See [later findings](juniper-4a/VERIFICATION.md#findings-and-gaps) before reusing the evidence.

For a future authorized promotion record the merge revision, Pages build status, observed public file hashes and invitation result together. The [production deployment history](https://github.com/xasmodeanx/diveplanner/deployments/github-pages) identifies the published revision. Check that the deployed tree matches the tested merge before closing the release.

For the original RC1 only, keep its historical expectations. Before testing a successor for release, reconcile the chosen label and asset keys with `index.html`, the comparison generator, the generated page and the assertions in `tests/qa-browser/delivery.cjs`, `compare.cjs` and `outing.cjs` in that directory. Check the exact expected label and standalone comparison URL on the staged site, including after a warm reload. A generic match for any edition would miss a stale page. Keep the current-link and privacy exercises for every candidate.

## Test and publish the preview

When working branch and beta publication are authorized, push every checked working branch commit and update beta for phone review. Verify the live build before calling it ready. If the site files are identical, verify the existing deployment against the new package and record the matching source revision. Keep production promotion separate.

Run the [current verification steps](juniper-4a/VERIFICATION.md) and the [delivery check](../tests/qa-browser/delivery.cjs) for the identified build. Inspect the exact staged tree, outgoing changes, licenses and private data exclusions. Refresh the preview checkout. Confirm the remote owner and expected parent again. Stop on divergence. Replace only the reviewed tracked site inventory with the contents of `trial/site`, including dotfiles. Exclude the manifest, holding page, test fixtures and tools. Review additions and deletions. Commit the verified tree with the source revision in its message. Push only the intended revision to the preview repository. Never rewrite shared history.

Wait for a successful Pages build for that exact commit. Compare the served home page, entry documents and every visible asset against the manifest. Recheck production independently. In a fresh browser and a returning tab verify the selected edition, the guest proposal, a rejected fragment, Adventure, Free swim, Pro and the synthetic comparison. Retain the old live revision until these checks finish. When a push is interrupted, inspect the remote and build before retrying.

### Retired addresses

Older trial paths including `beta9/`, `beta10/` and `offline.html` are retired. Serve only the root package. Verify old paths are absent from the manifest and published tree. No forwarding or migration. The old procedure remains at `413fa58`.

## Before promoting the source PR

- Verify the actual merge candidate against current main. Repeat full regression, resolve the [release decisions](juniper-4a/ROADMAP.md) and obtain a separate production decision. A branch update changes the PR head and reopens affected evidence.
- Rehearse the production Pages build with compatible Jekyll and GitHub Pages settings. Confirm that application files match the release manifest apart from the packaging-only .nojekyll marker. Check the vendor directory, comparison, license and absence of tools, tests and engineering docs. A static preview cannot prove this build. Investigate unexpected generated pages. Confirm search indexing policy before changing the candidate’s noindex setting.
- After an approved merge verify the deployed commit, production path and invitation writer against the production URL. Reopen a current synthetic invitation there. Never redirect production visitors to the test host.

## Recover

If a guest sees another outing, sensitive data appears, the build mixes versions or the app fails to start, halt promotion. Keep the source and preview histories. Identify the affected host and intervening work. With deployment authorization restore the last verified tree through a new commit. Use the last verified single-root inventory. Keep retired destinations out. For production use a reviewed revert PR against the actual merge, with the pre-merge tree as the comparison point.

If serving the application would mislead guests, use the staged holding page after approval. Route comparison visits to the same notice. Check the notice consumes no invitation. Restoration cannot alter already open tabs. Verify build identity, hashes, warm reload, direct links and both hosts again. Record impact and prevention before resuming.

[Prior release notes](https://github.com/xasmodeanx/diveplanner/blob/0d0a64ac2109ad5566da63f70adcd6a43be1460c/docs/history/RELEASE.md) are historical evidence only.

# Blue Hole · Calculation sources

For the current design, start with the [architecture](engineering/ARCHITECTURE.md), [exercise assumptions](engineering/CONSTRAINTS.md#planner-assumptions) and [numerical checks](engineering/VERIFICATION.md#numeric-replay). Blue Hole supplies its own profile and site identity. An example calculation cannot establish suitability for a dive.

## Shared code references

- [`QuickEstimates.ballast`](../src/estimates.js) retains the JB-115 reference to the [source table and its limitations](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/3615369c693ff86e1e0f6f9c809baed99450e48e/docs/DESIGN.md#L21-L24). It models a freshwater example with one AL80 and gives a rough total in pounds. The original record distinguishes the source table from extensions and software bounds. It cannot account for individual fit or equipment changes. Check [the implementation tests](../tests/workshop.test.cjs) when changing inputs or conversions.
- The [offline analysis tool](../tools/computer.cjs) references [the comparison design](https://github.com/xasmodeanx/diveplanner-blueholenm/blob/3615369c693ff86e1e0f6f9c809baed99450e48e/docs/DESIGN.md#L164-L180). Its single-station examples and explicit exposure history are separate from the hosted invitation. Keep personal records out of the public build and use [synthetic checks](../tests/nitrogen-integration.test.cjs).

The original references are pinned to revision `3615369`. They remain available in Git history. Keep [shared-code results](../tests/qa-browser/README.md#shared-code) separate from Blue Hole’s own acceptance.

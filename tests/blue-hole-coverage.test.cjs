'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {cx, cz} = require('../explore/model.js');
const {cols, trace, tally, read, compare} = require('../tools/wall-coverage.cjs');

function plane(turn = 0) {
  return {
    positions:[[1,0,-1],[1,0,1],[1,-1,1],[1,-1,-1]].flatMap(([x,y,z]) =>
      turn ? [cx-x,y,cz-z] : [cx+x,y,cz+z]),
    indices:[0,1,2,0,2,3]
  };
}
test('BH-005 · the two seams and a diagonal give a quarter turn at every depth', () => {
  for (const turn of [0,1]) {
    const patch = plane(turn);
    const mask = trace(patch);
    assert.equal(tally(mask,0,1),10 * cols / 4);
    assert.equal(tally(mask,1,26),0);
    assert.equal(mask[0], 1 - turn);
    assert.equal(mask[cols / 2], turn);
    assert.deepEqual(trace({...patch, indices:patch.indices.concat(patch.indices).reverse()}),mask);
  }
});
test('BH-005 · no wall credit for flat sheets, equipment or land', () => {
  const patch = plane();
  const flat = patch.positions.map((v,i) => i % 3 === 1 ? -.05 : v);
  assert.equal(tally(trace({...patch, positions:flat}),0,26),0);
  for (const first of [97118, require('../explore/model.js').terrain]) {
    const positions = new Float32Array(first * 3 + patch.positions.length);
    positions.set(patch.positions, first * 3);
    assert.equal(tally(trace({positions, indices:patch.indices.map(i => i + first)}),0,26),0);
  }
});

test('BH-018 · only newly filmed rock increases the corrected baseline', async () => {
  const bands = compare(await read());
  assert.deepEqual(bands.map(row => row.first), [789,5727,2371,8835,8881]);
  assert.deepEqual(bands.map(row => row.added), [334,1111,672,214,95]);
  for (const {first,current,added,total} of bands) {
    assert.equal(first + added,current);
    assert(current > first && current < total);
  }
});

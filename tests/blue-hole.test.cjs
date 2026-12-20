// BH-010 · Preview input contract, independent of WebGL.
const test = require('node:test');
const assert = require('node:assert/strict');
const read = require('../explore/terrain.js');
const triangle = {positions:[0,0,0, 1,0,0, 0,2,1],indices:[0,1,2],colors:Array(9).fill(100)};
test('BH-010 preserves aspect, displacements and corners', () => {
  const {positions,indices,width} = read(triangle);
  assert.equal(width,1);
  assert.deepEqual([...positions],[-.5,-1,-.5, .5,-1,-.5, -.5,1,.5]);
  assert.deepEqual([...indices],[0,1,2]);
});
test('BH-010 rejects damaged, mismatched and unexpected data before display', () => {
  for (const invalid of [{indices:[0,1,3]}, {indices:[0,1,0]}, {indices:[1,2]},
    {indices:[0,1,1.5]}, {positions:Array(9).fill(Infinity)}, {positions:[0,0]},
    {positions:Array(9).fill(0)}, {indices:[0,1,65538]}, {colors:[]},{colors:Array(9).fill(256)},{metadata:'unexpected'}])
    assert.throws(() => read({...triangle,...invalid}));
});
test('BH-010 the three verified exports preserve their own topology', () => {
  for (const [name,points,faces] of [['rock-ledges',10269,17830],['rock-slope',11587,20575],['morning-wall',7123,12025]]) {
    const parsed = read(require('../explore/' + name + '.json'));
    assert.equal(parsed.positions.length,3*points);
    assert.equal(parsed.indices.length,3*faces);
    assert.equal(new Set(parsed.indices).size, points);
  }
});

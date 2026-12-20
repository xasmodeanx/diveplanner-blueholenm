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
test('BH-010 verified exports preserve their own topology', () => {
  for (const [name,points,faces] of [['rock-ledges',10269,17830],['rock-slope',11587,20575],['morning-wall',7123,12025],
    ['exit-rim',1949,3295],['entry-rim',1482,2532],['steps',22,20],['land',3304,6246]]) {
    const parsed = read(require('../explore/' + name + '.json'));
    assert.equal(parsed.positions.length,3*points);
    assert.equal(parsed.indices.length,3*faces);
    assert.equal(new Set(parsed.indices).size, points);
  }
});

test('BH-005 historical grid metres survive recentering, including height', () => {
  const {positions:p, scale, center} = read({...triangle,positions:[0,0,0,3,12,-4,1,2,0]});
  assert(Math.abs(Math.hypot(p[3]-p[0],p[4]-p[1],p[5]-p[2])/scale - 13)<.00001);
  assert(p[4]>p[1] && p[5]<p[2]);
  assert.deepEqual(center,[1.5,6,-2]);
  const land = require('../explore/land.json');
  const display = read(land);
  land.positions.forEach((n,i) => {
    assert(Math.abs(display.positions[i]/display.scale + display.center[i%3] - n)<.00001);
    if (i%3===1) assert(n>=1.70 && n<=8.10);
  });
  for (let i=0; i<land.indices.length; i+=3) {
    const [a,b,c] = land.indices.slice(i,i+3).map(v=>land.positions.slice(3*v,3*v+3));
    for (const [u,v] of [[a,b],[b,c],[c,a]]) {
      assert(Math.hypot(u[0]-v[0],u[2]-v[2]) <= 2.20001);
      assert(Math.abs(u[1]-v[1]) <= 1.40001);
      assert(Math.hypot(u[0],u[2]) > 8.5);
    }
  }
});

test('BH-005 land contours interpolate within faces and stop at gaps', () => {
  const p=[0,1.7,0, 2,2.3,0, 0,1.7,2, 4,1.7,0];
  assert.deepEqual(read.contours(p,[0,1,2],1,0),[1,2,0,1,2,1]);
  assert.deepEqual(read.contours(p,[0,2,3],1,0),[]);
  assert.deepEqual(read.contours([0,2,0, 2,2.3,0, 0,2.3,2],[0,1,2],1,0),[]);
  const d=read(require('../explore/land.json'));
  const lines=read.contours(d.positions,d.indices,d.scale,d.center[1]);
  assert(lines.length>0 && lines.length%6===0);
  for (let i=1; i<lines.length; i+=3) {
    const metres=lines[i]/d.scale + d.center[1];
    assert(Math.abs(metres-Math.round(metres)) < .00001);
  }
});

'use strict';
// BH-024. Exercise the shipped records with the real guide and display reader.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const T = require('../vendor/three.min.js');
const model = require('../explore/model.js');
const joins = require('../explore/joins.js');
const {read} = require('../tools/wall-coverage.cjs');
require('../explore/scene.js');
const bytes = Uint8Array.from(readFileSync(require.resolve('../explore/joins.bin')));
const terrain = read();
const drawing = terrain.then(data => joins.decode(bytes,model,data));
const digest = x => createHash('sha256').update(x).digest('hex');

test('BH-008 BH-024 · reject truncated and stale returns, including a changed backing', async () => {
  assert.equal(bytes.length,1485204);
  assert.equal(digest(bytes),'6837c1f9a2ae32c8ce27bcd19a2913e4bf0596a2601dac74e30c5b5ca958e16e');
  const source = readFileSync(require.resolve('../explore/model.js'),'utf8').replaceAll('\r\n','\n');
  assert.equal(digest(Buffer.concat([Buffer.from(source),bytes])),
    '8d5a17ef41cd056e1b4fbf37fc1b1171187820c1535c39c1f8058ce8d5bae3dd');
  const bad = bytes.slice();
  bad[bad.length-1] ^= 1;
  await assert.rejects(joins.decode(bad,model,await terrain),/revision/);
  await assert.rejects(joins.decode(bytes.subarray(1),model,await terrain),/size/);
});

test('BH-024 · join both walls, lower V, bed and outer apron to actual open sides', async () => {
  const data = await terrain;
  const {positions:p,indices:t,colors} = await drawing;
  const [magic,n,bridges,pairs,triangles] = new Uint32Array(bytes.buffer,0,5);
  assert.deepEqual([magic,n,bridges,pairs,triangles],[0x314a4842,49701,21144,54530,230618]);
  assert.equal(p.length,3*167724);
  assert.equal(t.length,3*triangles);
  const root = new Map();
  const words = new Uint32Array(bytes.buffer);
  for (let i=0; i<n; i++) {
    const id=words[5+4*i];
    root.set(id,i);
    assert(model.observed(id));
    for (let k=0; k<3; k++) {
      assert.equal(p[3*i+k],data.positions[3*id+k]);
      assert.equal(colors[4*i+k],data.colors[4*id+k]);
    }
  }
  const vertex = i => new T.Vector3().fromArray(p,3*i);
  const stride = p.length/3 - 2*n;
  const far = i => i+stride+n;
  assert(t.every(i=>i<p.length/3));
  assert.equal(far(n-1),p.length/3-1);
  const expected = [
    // Exposed only when seen across the upper shelf, including each
    // consecutive pair on the left lip. Do not bridge past the middle.
    [120862,120845], [105532,105534], [120853,120854], [105477,105463],
    [105265,105275], [236249,236250], [236250,236251], [236251,236252],
    [105293,105276], [232113,232119], [183796,183711], [166643,166690],
    [78694,78669], [216578,216579], [231414,231415], [134226,134222],
    [232564,232565], [233979,234005], [236380,236370],
    // The lip replaces a long bridge across the end of the first patch.
    // Follow the entire exposed edge from 236338 down to 236331.
    ...Array.from({length:7},(_,i)=>[236338-i,236337-i]),
    [236555,236558], [237419,237420], [238090,238085]
  ];
  const hits = new Set();
  const start = 5 + 4*n + 3*bridges;
  for (let i=start; i<words.length; i+=2) {
    const a=words[i], b=words[i+1] >>> 4, mask=words[i+1] & 15;
    // Each far triangle connects to a near one, even when a corner
    // remains fixed or a broad fan would cross a recess.
    assert([3,5,7,10,15].includes(mask));
    assert.equal(!!(mask&1),root.has(a));
    assert.equal(!!(mask&2),root.has(b));
    if (mask===15) {
      const j=root.get(a), k=root.get(b);
      const span=vertex(j).distanceTo(vertex(k));
      assert(vertex(far(j)).distanceTo(vertex(far(k))) <= Math.max(.42,.18+2*span)+1e-5);
      hits.add(a*model.vertices+b);
    }
  }
  for (const [a,b] of expected) {
    const key=a*model.vertices+b;
    let count=0;
    for (let i=0; i<3*model.terrainFaces; i+=3) {
      const {indices:q}=data;
      if(q[i]===q[i+1]) continue;
      if ((q[i]===a && q[i+1]===b) || (q[i+1]===a && q[i+2]===b) ||
          (q[i+2]===a && q[i]===b)) count++;
    }
    assert.equal(count,1);
    assert(hits.has(key),'Unconnected rock edge '+a+'–'+b);
    const k=root.get(a);
    const dist=vertex(k).distanceTo(vertex(far(k)));
    assert(dist>.03 && dist<2.28);
  }

  // These edges here belong to short gap bridges rather than the raw
  // triangles. Check both links from bridge to return explicitly.
  for(const [a,b] of [[234541,234561],[236331,237606],[236329,237624],[238093,236515]]) {
    let count=0;
    for(let i=5+4*n;i<start;i+=3){
      for(let j=0;j<3;j++) if(words[i+j]===a && words[i+(j+1)%3]===b)count++;
    }
    assert.equal(count,1);
    assert(hits.has(a*model.vertices+b));
  }

  const tri=new T.Triangle();
  for(let i=0;i<t.length;i+=3) {
    const area=tri.set(vertex(t[i]),vertex(t[i+1]),vertex(t[i+2])).getArea();
    assert(area>0 && area<.25001);
  }
});

test('BH-024 · the measured surface, grate and line win over the illustrated returns', async () => {
  const data = await terrain;
  const before=[data.positions,data.indices,data.colors].map(digest);
  const scene=new T.Scene(), section=globalThis.buildBasin(T,model,data,scene,1);
  const rock=scene.getObjectByName('Blue Hole');
  section(true,false);
  section.connect(await drawing);
  const part=section.joins, shell=scene.getObjectByName('Estimated outline');
  // The far wall must occlude scenery behind it. With transparency
  // enabled, viewing the entry from above showed dark patches of ground.
  assert.equal(shell.material.transparent,false);
  assert.equal(shell.material.depthWrite,true);
  assert(!part.visible);
  // Every root reuses the source normal. A bias toward the surface
  // previously produced light rims under the shelf and on side views.
  const rootNormals=rock.geometry.getAttribute('normal').array;
  const blend=part.geometry.getAttribute('normal').array;
  const {roots}=await drawing;
  const ids=new Set(roots);
  assert.equal(ids.size,roots.length);
  for(const [i,id] of roots.entries()) {
    assert(model.observed(id));
    for(let k=0;k<3;k++)assert.equal(blend[i*3+k],rootNormals[id*3+k]);
  }
  assert(blend.every(Number.isFinite));
  assert(part.renderOrder>shell.renderOrder && shell.renderOrder>rock.renderOrder);
  assert(shell.material.stencilWrite);
  assert.equal(shell.material.stencilRef,0);
  assert.equal(shell.material.stencilZPass,T.ReplaceStencilOp);
  const light=rock.geometry.getAttribute('daylight');
  const returns=part.geometry.getAttribute('daylight');
  for(const [i,id] of roots.entries())assert.equal(returns.array[i],light.array[id]);
  assert.equal(part.material.stencilRef,0);
  assert.equal(part.material.stencilFunc,T.EqualStencilFunc);
  assert.equal(part.material.uniforms.cut,rock.material.uniforms.cut);
  for(const name of ['Blue Hole','Entry platform','East entry','Descent line','Round fixture']) {
    const mat=scene.getObjectByName(name).material;
    assert(mat.stencilWrite);
    assert.equal(mat.stencilRef,1);
    assert.equal(mat.stencilZPass,T.ReplaceStencilOp);
  }
  for (const fill of [true,false,true]) for (const cut of [false,true]) {
    section(cut,fill);
    assert.equal(part.visible,fill);
    assert.equal(shell.visible,fill);
    assert.equal(part.material.uniforms.cut.value,+cut);
  }
  section.disconnect();
  assert(!scene.getObjectByName('Estimated rock joins'));
  assert(!rock.material.stencilWrite && !shell.material.stencilWrite);
  assert(shell.visible && rock.visible);
  assert.deepEqual(before,[data.positions,data.indices,data.colors].map(digest));
});

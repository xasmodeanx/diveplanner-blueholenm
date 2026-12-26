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

// BH-005, BH-026. Compare every displayed underwater source vertex
// with the nearest triangle on the connected drawing. These are
// one-way regression limits against the reconstruction, not site error.
test('BH-026 · preserve the fit to recorded patches, including discarded samples',async()=>{
  const data=await terrain;
  const {positions,indices}=await drawing;
  const points=Array.from({length:positions.length/3},(_,i)=>new T.Vector3().fromArray(positions,3*i));
  const triangles=Array.from({length:indices.length/3},(_,i)=>{
    const t=new T.Triangle(points[indices[3*i]],points[indices[3*i+1]],points[indices[3*i+2]]);
    return {t,center:t.getMidpoint(new T.Vector3())};
  });
  // Split along the longest axis. Discard a subtree only if its entire
  // bounding box is farther away than the best hit on an actual face.
  function split(items){
    const box=new T.Box3();
    for(const {t} of items)box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
    if(items.length<=12)return {box,items};
    const size=box.getSize(new T.Vector3());
    const axis=size.x>size.y ? (size.x>size.z?'x':'z') : (size.y>size.z?'y':'z');
    items.sort((a,b)=>a.center[axis]-b.center[axis]);
    const mid=items.length>>1;
    return {box,left:split(items.slice(0,mid)),right:split(items.slice(mid))};
  }
  const root=split(triangles),point=new T.Vector3(),hit=new T.Vector3();
  function nearest({items,left,right},best){
    if(items){
      for(const {t} of items)best=Math.min(best,point.distanceTo(t.closestPointToPoint(point,hit)));
    }else{
      if(left.box.distanceToPoint(point)>right.box.distanceToPoint(point))[left,right]=[right,left];
      if(left.box.distanceToPoint(point)<best)best=nearest(left,best);
      if(right.box.distanceToPoint(point)<best)best=nearest(right,best);
    }
    return best;
  }
  const original=new Set();
  for(let i=0;i<3*model.terrainFaces;i+=3){
    const face=data.indices.subarray(i,i+3);
    if(face[0]!==face[1] && face.every(model.observed))for(const v of face)original.add(v);
  }
  const offsets=Array.from(original,v=>{
    point.fromArray(data.positions,3*v);
    return nearest(root,Infinity);
  }).sort((a,b)=>a-b);
  assert.equal(offsets.length,230804);
  const quantile=q=>offsets[Math.round(q*(offsets.length-1))];
  assert(quantile(.5)<.032 && quantile(.95)<.36 && offsets.at(-1)<1.92);
  assert(offsets.filter(d=>d>=1).length<=225);
});

test('BH-008 BH-024 · reject truncated and stale drawings, including a changed guide', async () => {
  assert.equal(bytes.length,1580454);
  assert.equal(digest(bytes),'203e2139de8dc312961413338a93771fba49586322840b0201c9de3198313ed3');
  const source = readFileSync(require.resolve('../explore/model.js'),'utf8').replaceAll('\r\n','\n');
  assert.equal(digest(Buffer.concat([Buffer.from(source),bytes])),
    'b0f30b10bf739079e6653b503b3795b196adeac9117a80c8b3e52a0fc7ad2fb1');
  const bad = bytes.slice();
  bad[bad.length-1] ^= 1;
  await assert.rejects(joins.decode(bad,model,await terrain),/revision/);
  await assert.rejects(joins.decode(bytes.subarray(1),model,await terrain),/size/);
});

test('BH-024 BH-026 · keep the 29 exposed edges, including the underside and reverse approach', async () => {
  const data = await terrain;
  const {positions,colors,roots,source,indices} = await drawing;
  assert.deepEqual([...new Uint32Array(bytes.buffer,0,6)],[0x324a4842,95883,67547,93315,98241,938]);
  assert.equal(new Set(roots).size,roots.length);
  assert.equal(new Set(source).size,source.length);
  const first=positions.length/3-roots.length;
  for (const [j,id] of roots.entries()) {
    assert(model.observed(id));
    for(let k=0;k<3;k++) {
      assert.equal(positions[3*(first+j)+k],data.positions[3*id+k]);
      assert.equal(colors[4*(first+j)+k],data.colors[4*id+k]);
    }
  }
  const key=(u,v)=>Math.min(u,v)*model.vertices+Math.max(u,v);
  const retained=new Set();
  const byPoints=new Set();
  const faceKey=(a,b,c)=>[a,b,c].sort((x,y)=>x-y).join(',');
  for(const [i,f] of source.entries()) {
    assert(f<model.terrainFaces);
    const [a,b,c]=data.indices.subarray(3*f,3*f+3);
    assert(a!==b && b!==c && a!==c);
    assert.equal(roots[indices[3*i]-first],c);
    assert.equal(roots[indices[3*i+1]-first],b);
    assert.equal(roots[indices[3*i+2]-first],a);
    retained.add(key(a,b)).add(key(b,c)).add(key(c,a));
    byPoints.add(faceKey(a,b,c));
  }
  // No observed triangle can also be submitted as fill.
  for(let j=3*source.length;j<indices.length;j+=3) {
    const [a,b,c]=indices.subarray(j,j+3);
    if(Math.min(a,b,c)>=first)assert(!byPoints.has(faceKey(roots[a-first],roots[b-first],roots[c-first])));
  }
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
  assert.equal(expected.length,29);
  for (const [a,b] of expected) assert(retained.has(key(a,b)),'Missing original edge '+a+'–'+b);
  const ids=new Set(source);
  for (const i of [298992,315927,177430,178084,179294,173654,268646,195395,187392,108377,108380,368452,366205])
    assert(ids.has(i),'Missing landmark '+i);
  assert(!ids.has(122082),'The isolated fragment cannot be laid over the wall');
});

test('BH-014 BH-024 · preserve raw evidence, keep the short bend visible and restore the fallback', async () => {
  const data=await terrain;
  const before=[data.positions,data.indices,data.colors].map(digest);
  const scene=new T.Scene(), section=globalThis.buildBasin(T,model,data,scene,1);
  const rock=scene.getObjectByName('Blue Hole'),shell=scene.getObjectByName('Estimated outline');
  const simple=shell.geometry;
  const mesh=await drawing;
  section(true,false);
  section.connect(mesh);
  const part=section.joins;
  assert(!part.visible && !section.gear.visible && !shell.visible);
  for(const obj of [part,shell,section.gear]) {
    assert(!obj.material.transparent && obj.material.depthWrite);
    assert.equal(obj.material.uniforms.cut,rock.material.uniforms.cut);
  }
  assert.deepEqual(section.gear.geometry.index.array,data.indices.subarray(3*model.terrainFaces));
  const {normal,daylight}=part.geometry.attributes;
  assert(normal.array.every(Number.isFinite));
  for(const [i,id] of mesh.roots.entries()) {
    assert.equal(daylight.array[daylight.count-mesh.roots.length+i],rock.geometry.attributes.daylight.array[id]);
  }
  for(const fill of [true,false,true]) for(const cut of [false,true]){
    section(cut,fill);
    assert.equal(section.gear.visible,fill);
    assert.equal(part.visible,fill);
    assert.equal(shell.visible,fill);
    assert.equal(part.material.uniforms.cut.value,+cut);
    assert.equal(rock.geometry.drawRange.start,fill?model.dryStart*3:0);
    assert.equal(rock.geometry.drawRange.count,fill?(model.dryEnd-model.dryStart)*3:Infinity);
    assert.equal(rock.geometry.index.array,data.indices);
  }
  section(false,true);
  // The upper and lower recorded faces must both survive the fit.
  const ray=new T.Raycaster(new T.Vector3(5.2,0,-2.4),new T.Vector3(0,-1,0));
  const above=ray.intersectObject(rock,false)[0];
  assert.equal(above.faceIndex,177430);
  assert(Math.abs(above.point.y+5.129371)<.00001);
  ray.set(new T.Vector3(5.2,-6,-2.4),new T.Vector3(0,1,0));
  const below=ray.intersectObject(rock,false)[0];
  assert.equal(below.faceIndex,178084);
  assert(Math.abs(below.point.y+5.393381)<.00001);
  const {tail}=model.descent();
  const eye=new T.Vector3(10.642872,-18.754286,-3.899391);
  for(const [,end] of tail){
    const tip=new T.Vector3(...end);
    ray.set(eye,tip.clone().sub(eye).normalize());
    const hit=ray.intersectObjects([rock,shell],false)[0];
    assert(hit.distance>eye.distanceTo(tip),'Bed hides the short bend');
  }
  section.disconnect();
  assert(!scene.getObjectByName('Recorded rock'));
  assert.equal(shell.geometry,simple);
  assert(section.gear.visible && shell.visible && rock.visible);
  section(false,false);
  assert.equal(rock.geometry.drawRange.count,Infinity);
  assert.deepEqual(before,[data.positions,data.indices,data.colors].map(digest));
});

test('BH-014 BH-018 BH-026 · the visible face supplies the hit, including when a gap is closed',async()=>{
  require('../explore/controller.js');
  const data=await terrain,scene=new T.Scene(),section=buildBasin(T,model,data,scene,1);
  const rock=scene.getObjectByName('Blue Hole'),hull=scene.getObjectByName('Estimated outline');
  section.connect(await drawing);
  function check(eye,aim,expected){
    const target=new T.Vector3();
    for(const id of data.indices.subarray(aim*3,aim*3+3))
      target.add(new T.Vector3().fromArray(data.positions,id*3));
    target.divideScalar(3);
    const origin=new T.Vector3(...eye);
    const ray=new T.Raycaster(origin,target.clone().sub(origin).normalize());
    const visible=hull.visible?[rock,hull]:[rock];
    const hit=SpringScene.visibleHit(T,ray,visible,Infinity,hull);
    assert(hit);
    if(expected==='fill') {
      assert.equal(hit.object,hull);
      return;
    }
    assert.equal(hit.object,rock);
    assert.equal(hit.faceIndex,expected);
    if(aim===expected)assert(hit.point.distanceTo(target)<1e-5);
    else assert(hit.distance+(expected===164836?5.53:.60)<origin.distanceTo(target));
  }
  for(const fill of [true,false]){
    section(false,fill);
    const line=[10.642872,-18.754286,-3.899391];
    check(line,315927,315927);
    check(line,315896,fill?'fill':315896);
    // A low sightline slips through a crack in the original rubble.
    // The connected lip stops it. Raising the eye restores the view.
    check([10.8,-20.7,-4.6],364682,fill?'fill':364682);
    check([10.8,-20.5,-4.6],364682,361476);
    check([10.8,-19.5,-4.6],364682,364682);
    for(const face of [364682,369023,369060]){
      check([model.cx,-9,model.cz],face,face);
      check(model.descent().top,face,face===364682?face:164836);
    }
  }
});

test('BH-014 BH-026 · a rejected first swim frame restores the loading surface and its collisions',async()=>{
  const data=await terrain,scene=new T.Scene(),section=buildBasin(T,model,data,scene,1);
  const part=name=>scene.getObjectByName(name);
  const world={T,model,clip:section,rock:part('Blue Hole'),hull:part('Estimated outline'),
    get joins(){return section.joins;},landing:part('Entry platform'),east:part('East entry'),
    line:part('Descent line'),fixture:part('Round fixture')};
  section(false,false);
  section.connect(await drawing);
  const source=readFileSync(require.resolve('../explore/swim.js'),'utf8');
  const boundary=require('node:vm').runInNewContext(source+'\nspringBoundary')(world);
  const sample=()=>[[2.876749,-2.8,-5.505321],[2.781243,-1.8,-5.004421]]
    .map(p=>boundary(new T.Vector3(...p)));
  assert.deepEqual(sample(),[true,false]);
  section(false,true);
  section.disconnect();
  assert.deepEqual(sample(),[false,true]);
});

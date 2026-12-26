'use strict';
// BH-026. Audit the actual fill-on batches. Testing only the backing missed
// the detached observations and their loose returns in the old drawing.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const T = require('../vendor/three.min.js');
const model = require('../explore/model.js');
const joins = require('../explore/joins.js');
const {read} = require('../tools/wall-coverage.cjs');
require('../explore/scene.js');

function rim(vertices,faces) {
  const n=vertices.length;
  const boundary=new Map();
  const across=new Int32Array(faces.length).fill(-1);
  const degree=new Uint32Array(n),first=new Int32Array(n).fill(-1);
  const prev=k=>k%3?k-1:k+2, next=k=>k%3===2?k-2:k+1;
  const parent=Int32Array.from({length:faces.length/3},(_,i)=>i);
  function root(i) {
    while (parent[i]!==i) i=parent[i]=parent[parent[i]];
    return i;
  }
  let pairs=0;
  for(let i=0;i<faces.length;i++){
    const u=faces[i],v=faces[next(i)];
    assert(u<n && v<n && u!==v,'invalid edge');
    degree[u]++;
    first[u]=i;
    const key=Math.min(u,v)*n+Math.max(u,v);
    const j=boundary.get(key);
    if(j===undefined)boundary.set(key,i);
    else {
      assert(j>=0 && faces[j]===v,'non-manifold edge or inconsistent winding');
      across[i]=j;
      across[j]=i;
      parent[root(Math.floor(i/3))]=root(Math.floor(j/3));
      pairs++;
      boundary.set(key,-1);
    }
  }
  assert.equal(new Set(parent.map((_,i)=>root(i))).size,1,'detached rock');
  const loop=new Map();
  for(const edge of boundary.values())if(edge>=0){
    const u=faces[edge];
    assert(!loop.has(u),'split boundary');
    first[u]=edge;
    loop.set(u,faces[next(edge)]);
  }
  assert.equal(loop.size,208,'wrong open edge count');
  // The incident triangles must form one fan, even at a shared tip.
  let used=0;
  for(let i=0;i<n;i++)if(degree[i]) {
    used++;
    let current=first[i],count=0;
    do {
      current=across[prev(current)];
      count++;
    } while(current>=0 && current!==first[i] && count<=degree[i]);
    assert.equal(count,degree[i],'pinched vertex');
  }
  assert.equal(used-pairs-loop.size+parent.length,1,'unexpected handle or hole');
  const result=[];
  let start;
  for(const v of loop.keys())if(start===undefined || vertices[v].x>vertices[start].x)start=v;
  let v=start;
  do {
    result.push(vertices[v].toArray());
    v=loop.get(v);
    assert(result.length<=208 && v!==undefined,'broken boundary');
  } while(v!==start);
  assert.equal(result.length,208,'extra boundary loop');
  return result;
}

// Sweep bounds to reject distant pairs. A shared endpoint is legitimate,
// a segment piercing the other face past that point is not.
function intersections(points,faces) {
  const boxes=[],ray=new T.Ray(),hit=new T.Vector3(),testFace=new T.Triangle(),bc=new T.Vector3();
  for(let i=0;i<faces.length;i+=3){
    const tri=new T.Triangle(points[faces[i]],points[faces[i+1]],points[faces[i+2]]);
    assert(tri.getArea()>1e-10,'zero area at '+i/3);
    const corners=[tri.a,tri.b,tri.c],box=new T.Box3().setFromPoints(corners);
    boxes.push({i:i/3,corners,box});
  }
  boxes.sort((a,b)=>a.box.min.x-b.box.min.x);
  function crosses(first,second) {
    for(let j=0;j<3;j++) {
      const u=first[j],v=first[(j+1)%3];
      if(second.includes(u) || second.includes(v))continue;
      ray.origin.copy(u);
      ray.direction.subVectors(v,u);
      const length=ray.direction.length();
      ray.direction.normalize();
      if(!ray.intersectTriangle(...second,false,hit) || hit.distanceTo(u)>length+1e-8)continue;
      // Near-parallel coplanar edges can produce a numerical hit outside the target.
      testFace.set(...second).getBarycoord(hit,bc);
      if(Math.min(bc.x,bc.y,bc.z)>=-1e-7)return true;
    }
    return false;
  }
  for(let i=0;i<boxes.length;i++){
    const a=boxes[i];
    for(let j=i+1;j<boxes.length;j++){
      const b=boxes[j];
      if(b.box.min.x>a.box.max.x)break;
      if(!a.box.intersectsBox(b.box))continue;
      if(crosses(a.corners,b.corners) || crosses(b.corners,a.corners))
        assert.fail('crossing faces '+a.i+' and '+b.i);
    }
  }
}

test('BH-026 · one surface from the unchanged wet boundary to the floor, including during loading',async()=>{
  const data=await read();
  const bytes=Uint8Array.from(readFileSync(require.resolve('../explore/joins.bin')));
  const drawing=await joins.decode(bytes,model,data);
  const scene=new T.Scene(),section=globalThis.buildBasin(T,model,data,scene,1);
  const raw=scene.getObjectByName('Blue Hole').geometry;
  const hull=scene.getObjectByName('Estimated outline');
  const points=p=>Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  const guide=model.guide(data.positions);
  const reference=rim(points(new T.Float32BufferAttribute(guide.positions,3)),guide.indices);
  for(const ready of [false,true]){
    if(ready)section.connect(drawing);
    section(false,true);
    const {start,count}=raw.drawRange;
    const shown=raw.index.array.subarray(start,start+count);
    assert.equal(shown.filter(model.observed).length,0,'detached rock still submitted with fill on');
    assert(hull.visible && section.gear.visible);
    const geometry=hull.geometry;
    const vertices=points(geometry.attributes.position);
    const faces=[...geometry.index.array];
    if(ready) {
      assert(section.joins.visible);
      const exact=section.joins.geometry;
      for(const field of ['position','normal','daylight'])
        assert(exact.attributes[field]===geometry.attributes[field],field);
      for(const i of exact.index.array)faces.push(i);
      assert.equal(new Set(faces).size,vertices.length,'unused vertex');
      assert.equal(new Set(vertices.map(v=>v.toArray().join(','))).size,vertices.length,'unwelded vertex');
    }
    assert.deepEqual(rim(vertices,faces),reference);
    intersections(vertices,faces);
    if(ready){
      assert.throws(()=>rim(vertices,faces.slice(3)),/open edge|boundary/);
      const n=vertices.length;
      const fragment=[new T.Vector3(1,-5,1),new T.Vector3(2,-5,1),new T.Vector3(1,-5,2)];
      assert.throws(()=>rim(vertices.concat(fragment),faces.concat(n,n+1,n+2)),/detached rock/);
    }
  }
  const sample=[[0,0,0],[1,0,0],[0,1,0],[.25,.25,-1],[.25,.25,1],[1,1,1]];
  assert.throws(()=>intersections(sample.map(p=>new T.Vector3(...p)),[0,1,2,3,4,5]),/crossing faces/);
});

// The bare disk can pass its topology audit while passing through the end
// of the landing or leaving the lid and metalwork above the bed. Inspect
// these contacts against the actual solids, including the loading state.
function localFaces(mesh,accept) {
  const {index,attributes:{position:p}}=mesh.geometry;
  const vertices=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  const faces=[];
  for(let i=0;i<index.count;i+=3){
    const a=vertices[index.getX(i)],b=vertices[index.getX(i+1)],c=vertices[index.getX(i+2)];
    if(accept(a)||accept(b)||accept(c))faces.push([a,b,c]);
  }
  return faces;
}

const point=xyz=>new T.Vector3(...xyz);
function distance(faces,from,to) {
  const ray=new T.Ray(from,to.clone().sub(from).normalize()),hit=new T.Vector3();
  let closest=Infinity;
  for(const f of faces)if(ray.intersectTriangle(...f,false,hit))
    closest=Math.min(closest,from.distanceTo(hit));
  return closest;
}
function separate(wet,solid,label) {
  const ray=new T.Ray(),hit=new T.Vector3(),normal=new T.Vector3();
  const boxes=wet.map(f=>new T.Box3().setFromPoints(f));
  function pierces(a,b){
    T.Triangle.getNormal(...b,normal);
    const base=b[0].dot(normal);
    for(let i=0;i<3;i++){
      const u=a[i],v=a[(i+1)%3];
      // Contact at the original shared toe is intentional. Require an
      // edge with material more than 1 micron on both sides of the plane.
      if(u.dot(normal)-base>1e-6 && v.dot(normal)-base< -1e-6 ||
         v.dot(normal)-base>1e-6 && u.dot(normal)-base< -1e-6){
        ray.origin.copy(u);
        ray.direction.subVectors(v,u).normalize();
        if(ray.intersectTriangle(...b,false,hit))return true;
      }
    }
    return false;
  }
  for(const [i,a] of solid.entries()){
    const box=new T.Box3().setFromPoints(a);
    for(const [j,b] of wet.entries())if(box.intersectsBox(boxes[j]))
      assert(!pierces(a,b)&&!pierces(b,a),label+' crossing at face '+i);
  }
}

test('BH-019 BH-021 BH-022 BH-026 · clear the steps and metal and seat the lid and opaque backing',async()=>{
  const data=await read(),scene=new T.Scene(),section=buildBasin(T,model,data,scene,1);
  const hull=scene.getObjectByName('Estimated outline');
  const deck=localFaces(scene.getObjectByName('Entry platform'),()=>true);
  const metal=i=>new T.Vector3().fromArray(data.positions,3*(model.grateStart+i));
  const face=f=>Array.from(data.indices.subarray(3*f,3*f+3),i=>metal(i-model.grateStart));
  const strips=Array.from({length:120},(_,j)=>face(384412+j));
  const underside=[384535,384540].map(face);
  for(const ready of [false,true]){
    if(ready)section.connect(await joins.decode(readFileSync(require.resolve('../explore/joins.bin')),model,data));
    section(false,true);
    const around=test=>[hull,section.joins].filter(Boolean).flatMap(o=>localFaces(o,test));
    const landing=around(p=>p.y> -3.7 && p.x<3.5 && Math.abs(p.z)<5);
    separate(landing,deck,'Landing');
    const bed=around(p=>p.y< -23 && p.z>6);
    separate(bed,strips,'Grate');
    separate(bed,underside,'Underside of backing');
    // All 110 samples along the original fitted strips must remain in
    // front of the wet surface, including the short bent end.
    const eye=point([4.04,-25.04,10.39]);
    for(let i=0;i<80;i+=8){
      const a=metal(i+1).lerp(metal(i+3),.5),b=metal(i+5).lerp(metal(i+7),.5);
      for(let j=0;j<=10;j++){
        const q=a.clone().lerp(b,j/10);
        const gap=distance(bed,eye,q)-eye.distanceTo(q);
        assert(gap>.005 && gap<.4,'Grate face '+i+' gap '+gap);
      }
    }
    for(let i=166577;i<166999;i++){
      const q=new T.Vector3().fromArray(data.positions,3*i);
      const gap=distance(bed,eye,q)-eye.distanceTo(q);
      assert(Number.isFinite(gap)&&gap>=-1e-6,'Wet face in front of apron point '+i+' by '+(-gap));
    }
    // Probe both long and short sides from the top toward the bottom
    // of the 25 mm opaque plate. A floating plate will fail this check.
    for(const [i,j] of [[81,83],[83,87],[87,85],[85,81]])for(let s=0;s<=20;s++){
      const a=metal(i).lerp(metal(j),s/20),b=metal(i-1).lerp(metal(j-1),s/20);
      const gap=distance(bed,a,b);
      // Part of the fourth edge is embedded in the raised rock apron.
      const embedded=i===85 && s<9 && distance(bed,a,a.clone().add(a.clone().sub(b)))<.15;
      assert(embedded || (gap>0 && gap<a.distanceTo(b)),'Plate gap '+gap);
    }
    const {top,up,radius,height}=model.fixture(),axis=point(up);
    const floor=around(p=>p.y< -19 && p.x>13 && p.z<0);
    const side=point([1,0,0]).cross(axis).setLength(radius);
    for(let i=0;i<48;i++){
      const a=point(top).add(side.clone().applyAxisAngle(axis,Math.PI*i/24));
      const depth=distance(floor,a,a.clone().sub(axis));
      assert(depth>0 && depth<height,'Exposed lid edge '+i+' at '+depth);
    }
  }
});

'use strict';
// BH-025. Use synthetic seats to catch a second rotation or a missed grade
// without depending on an external plan, illustrations or photo assets.
const test=require('node:test');
const assert=require('node:assert/strict');
const T=require('../vendor/three.min.js');
const {shades}=require('../tools/shades.cjs');
const seats=[
  {id:'shade1',centerXYZ:[-3,.7,22],axisXZ:[1,0],widthM:3.96},
  {id:'shade2',centerXYZ:[18,0,-27],axisXZ:[0,1],widthM:3.96},
  {id:'shade3',centerXYZ:[29,-.2,18],axisXZ:[-.8,.6],widthM:3.96}
];

// Validate each closed part separately. A single total volume would hide
// inside-out legs and a count of exterior edges would miss reversed faces.
function parts({positions,indices}){
  const p=Array.from({length:positions.length/3},(_,i)=>
    new T.Vector3().fromArray(positions,3*i));
  const links=p.map(()=>new Set());
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
    const a=indices[i+j],b=indices[i+(j+1)%3];
    assert(!links[a].has(b));
    links[a].add(b);
  }
  const bodies=[],owner=new Map();
  for(let i=0;i<p.length;i++)if(!owner.has(i)){
    const ids=new Set([i]);
    for(const a of ids)for(const b of links[a]){
      assert(links[b].has(a));
      ids.add(b);
    }
    const box=new T.Box3().setFromPoints([...ids].map(j=>p[j]));
    const body={box,triangles:[],volume:0};
    for(const j of ids)owner.set(j,body);
    bodies.push(body);
  }
  for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=indices.slice(i,i+3).map(j=>p[j]);
    const part=owner.get(indices[i]),tri=new T.Triangle(a,b,c);
    assert(tri.getArea()>1e-6);
    part.triangles.push(tri);
    part.volume+=a.dot(new T.Vector3().crossVectors(b,c))/6;
  }
  assert(bodies.every(b=>b.volume>0));
  return bodies;
}

// Test physical contact. Overlapping envelopes alone can leave a floating
// brace inside the box occupied by a diagonal rafter or a curved seat.
function crosses(a,b){
  if(!a.box.intersectsBox(b.box))return false;
  const ray=new T.Ray(),hit=new T.Vector3();
  for(const t of a.triangles){
    if(!b.box.intersectsTriangle(t))continue;
    const corners=[t.a,t.b,t.c];
    for(let i=0;i<3;i++){
      ray.origin.copy(corners[i]);
      ray.direction.subVectors(corners[(i+1)%3],corners[i]);
      const length=ray.direction.lengthSq();
      ray.direction.normalize();
      for(const s of b.triangles)
        if(ray.intersectTriangle(s.a,s.b,s.c,false,hit)&&ray.origin.distanceToSquared(hit)<=length)return true;
    }
  }
  return false;
}

test('BH-025 · three square folded roofs, each joined to a post, round table and four curved benches',()=>{
  const all=shades(seats);
  assert.deepEqual(all.map(x=>x.id),seats.map(s=>s.id));
  for(const [i,{positions,indices,groups}] of all.entries()){
    const {centerXYZ:[x,y,z],axisXZ:[ax,az],widthM}=seats[i];
    const points=positions.map(Math.fround);
    let previous=0;
    for(const {faces:[start,end],previewSrgb} of groups){
      assert.equal(start,previous);
      assert(end>start&&Number.isInteger(end));
      assert.equal(previewSrgb.length,3);
      assert(previewSrgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
      previous=end;
    }
    assert.equal(previous*3,indices.length);
    const bodies=parts({positions:points,indices});
    const supports=bodies.filter(b=>b.box.min.y<y&&b.box.max.y>y);
    assert.equal(supports.length,9);
    const [pole]=supports.filter(b=>b.box.max.y>y+2);
    assert(pole.box.containsPoint(new T.Vector3(z,y,-x)));
    const connected=new Set([pole]);
    for(const a of connected)for(const b of bodies)
      if(!connected.has(b)&&(crosses(a,b)||crosses(b,a)))connected.add(b);
    assert.equal(connected.size,bodies.length);
    const roof=bodies.filter(b=>b.box.min.y>y+2.35&&b.box.max.y>y+3);
    assert.equal(roof.length,1);
    const corners=new Set();
    for(const t of roof[0].triangles)for(const p of [t.a,t.b,t.c]){
      const u=az*(p.x-z)-ax*(p.z+x),v=ax*(p.x-z)+az*(p.z+x);
      if(Math.abs(Math.abs(u)-widthM/2)<1e-4&&Math.abs(Math.abs(v)-widthM/2)<1e-4)
        corners.add([Math.sign(u),Math.sign(v)].join(','));
    }
    assert.equal(corners.size,4);
    const table=bodies.filter(b=>Math.abs(b.box.max.y-y-.79)<.001);
    const arcs=bodies.filter(b=>Math.abs(b.box.max.y-y-.44)<.001);
    assert.equal(table.length,1);
    assert.equal(arcs.length,4);
    for(const part of [...table,...arcs]){
      const radii=part.triangles.map(t=>Math.hypot(t.a.x-z,t.a.z+x));
      const [inner,outer]=part===table[0]?[.07,.69]:[.91,1.24];
      assert(Math.abs(Math.min(...radii)-inner)<.001);
      assert(Math.abs(Math.max(...radii)-outer)<.001);
    }
  }
  assert(all.reduce((n,x)=>n+x.indices.length/3,0)<12000);
});

test('BH-025 · incomplete, duplicated or invalid shade placements cannot produce a partial campus',()=>{
  assert.throws(()=>shades(seats.slice(1)));
  assert.throws(()=>shades(new Array(3)));
  for(const change of [{id:'shade2'},{centerXYZ:[0,0,NaN]},{centerXYZ:[0,,1]},{axisXZ:[0,0]},{widthM:0}])
    assert.throws(()=>shades([{...seats[0],...change},...seats.slice(1)]));
});

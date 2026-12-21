'use strict';
// BH-004, BH-018, BH-021. Checks on a particular model in metres.
const test=require('node:test'),assert=require('node:assert/strict');
const {Vector3,Triangle,Box3}=require('../vendor/three.min.js');
const model=require('../explore/model.js');
const {read}=require('../tools/wall-coverage.cjs');
const parsed=read();
const vertex=(p,i)=>new Vector3().fromArray(p,3*i);

test('BH-021 · separate rock surfaces near the line leave both contacts unresolved',async()=>{
  const data=await parsed, {indices:f,positions:p}=data;
  const points=Array.from({length:model.terrain-model.wallEnd},(_,i)=>vertex(p,model.wallEnd+i));
  const bounds=new Box3().setFromPoints(points).expandByScalar(.25);
  const {foot,tail}=model.descent();
  const probes=[foot,tail.at(-1)[1]].map(q=>new Vector3(...q));
  const gaps=[Infinity,Infinity];
  const hit=new Vector3();
  let area=0, longest=0, previous=Infinity;
  for(let i=0;i<model.terrainFaces;i++) {
    const j=3*i;
    if(!model.underwater(f[j]))continue;
    const t=new Triangle(vertex(p,f[j]),vertex(p,f[j+1]),vertex(p,f[j+2]));
    if(i<315150) {
      if(!bounds.intersectsTriangle(t))continue;
      const b=new Box3().setFromPoints([t.a,t.b,t.c]).expandByScalar(.25);
      for(const point of points) {
        if(!b.containsPoint(point))continue;
        previous=Math.min(previous,point.distanceTo(t.closestPointToPoint(point,hit)));
      }
      continue;
    }
    assert(Math.min(f[j],f[j+1],f[j+2])>=model.wallEnd);
    longest=Math.max(longest,t.a.distanceTo(t.b),t.b.distanceTo(t.c),t.c.distanceTo(t.a));
    for(const [k,probe] of probes.entries())
      gaps[k]=Math.min(gaps[k],probe.distanceTo(t.closestPointToPoint(probe,hit)));
    assert(t.getArea()>0);
    area+=t.getArea();
  }
  assert(Math.abs(area-1.090285)<.00001);
  assert(longest<.0492);
  assert(previous-longest>.111,'lower bound to prior rock');
  assert(Math.abs(previous-.16056)<.0001,previous);
  assert(gaps[0]>.20 && gaps[0]<.21 && gaps[1]>.15 && gaps[1]<.17,JSON.stringify(gaps));
  const slab={positions:p,indices:f.subarray(3*315150,3*319485)};
  assert.equal(model.section(slab).length,42*6);
});
// In a view down the shaft, inverse depth is affine over a projected
// triangle. Check each corner of every overlap polygon, including edge
// crossings where testing only the original vertices could miss a cut.
function slabClearance(mesh,guide,eye){
  const reach=22+eye[1];
  function face(p,i,j,k) {
    const poly=[i,j,k].map(id=>{
      const a=3*id, d=1/(eye[1]-p[a+1]);
      return [(p[a]-eye[0])*d*reach,(p[a+2]-eye[2])*d*reach,d];
    });
    const [a,b,c]=poly;
    if(a[2]<=0 || b[2]<=0 || c[2]<=0)return;
    const u=b[0]-a[0],v=b[1]-a[1],x=c[0]-a[0],y=c[1]-a[1];
    const det=u*y-v*x;
    if(Math.abs(det)<1e-15)return;
    const sx=((b[2]-a[2])*y-(c[2]-a[2])*v)/det;
    const sy=(u*(c[2]-a[2])-x*(b[2]-a[2]))/det;
    return {poly,sign:Math.sign(det),area:Math.abs(det),
      value:t=>a[2]+sx*(t[0]-a[0])+sy*(t[1]-a[1]),
      x0:Math.min(a[0],b[0],c[0]),x1:Math.max(a[0],b[0],c[0]),
      y0:Math.min(a[1],b[1],c[1]),y1:Math.max(a[1],b[1],c[1])};
  }
  function intersect(poly,other) {
    for(let i=0;i<3;i++) {
      const a=other.poly[i],b=other.poly[(i+1)%3];
      const side=t=>other.sign*((b[0]-a[0])*(t[1]-a[1])-(b[1]-a[1])*(t[0]-a[0]));
      const next=[];
      let u=poly.at(-1),l=side(u);
      for(const v of poly){
        const r=side(v);
        if((l>=0)!==(r>=0)){
          const t=l/(l-r);
          next.push([u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])]);
        }
        if(r>=0)next.push(v);
        u=v;l=r;
      }
      if(next.length<3)return [];
      poly=next;
    }
    return poly;
  }
  const grid=new Map(),bin=x=>Math.floor(x*5);
  function boxes(f,visit) {
    for(let y=bin(f.y0);y<=bin(f.y1);y++)
      for(let x=bin(f.x0);x<=bin(f.x1);x++)visit(y*10000+x);
  }
  for(let i=0;i<guide.indices.length;i+=3){
    const ids=guide.indices;
    if(guide.positions[ids[i]*3+1]>-16)continue;
    const t=face(guide.positions,ids[i],ids[i+1],ids[i+2]);
    if(!t)continue;
    boxes(t,key=>{
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(t);
    });
  }
  let minimum=Infinity,missing=0,covered=0,largest=0,wrong=0;
  for(let i=315150*3;i<3*model.terrainFaces;i+=3) {
    const f=mesh.indices,t=face(mesh.positions,f[i],f[i+1],f[i+2]);
    if(!t)continue;
    let area=0;
    const nearby=new Set();
    boxes(t,key=>{for(const f of grid.get(key)||[])nearby.add(f);});
    for(const p of nearby){
      if(t.x0>p.x1 || t.x1<p.x0 || t.y0>p.y1 || t.y1<p.y0)continue;
      const poly=intersect(t.poly,p);
      for(let j=0;j<poly.length;j++) {
        const a=poly[j],b=poly[(j+1)%poly.length];
        const gap=1/p.value(a)-1/t.value(a);
        minimum=Math.min(minimum,gap);
        largest=Math.max(largest,gap);
        if(gap<0)wrong++;
        area+=t.sign*(a[0]*b[1]-b[0]*a[1]);
      }
    }
    if(Math.abs(area-t.area)>1e-8)missing++;
    covered++;
  }
  return {minimum,largest,missing,covered,wrong};
}

test('BH-018 · the striped floor stays behind all 4,335 new triangles',async()=>{
  const data=await parsed;
  const guide=model.guide(data.positions);
  for(const eye of [[model.cx,-9,model.cz],model.descent().top]) {
    const q=slabClearance(data,guide,eye);
    assert.equal(q.covered,4335);
    assert.equal(q.missing,0);
    assert.equal(q.wrong,0);
    assert(q.minimum>.04 && q.largest<.8,JSON.stringify(q));
  }
});

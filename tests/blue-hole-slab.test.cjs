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
  const points=Array.from({length:model.slabEnd-model.wallEnd},(_,i)=>vertex(p,model.wallEnd+i));
  const bounds=new Box3().setFromPoints(points).expandByScalar(.25);
  const {foot,tail}=model.descent();
  const probes=[foot,tail.at(-1)[1]].map(q=>new Vector3(...q));
  const gaps=[Infinity,Infinity],nearest=[-1,-1];
  const hit=new Vector3();
  let area=0, longest=0, previous=Infinity;
  for(let i=0;i<model.terrainFaces;i++) {
    const j=3*i;
    if(!model.underwater(f[j]))continue;
    const t=new Triangle(vertex(p,f[j]),vertex(p,f[j+1]),vertex(p,f[j+2]));
    for(const [k,probe] of probes.entries()){
      const gap=probe.distanceTo(t.closestPointToPoint(probe,hit));
      if(gap<gaps[k]){gaps[k]=gap;nearest[k]=i;}
    }
    if(i>=319485)continue;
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
    assert(t.getArea()>0);
    area+=t.getArea();
  }
  assert(Math.abs(area-1.090285)<.00001);
  assert(longest<.0492);
  assert(previous-longest>.111,'lower bound to prior rock');
  assert(Math.abs(previous-.16056)<.0001,previous);
  assert(nearest.every(i=>i>=315150&&i<319485),'closest contact checks include all underwater rock');
  assert(gaps[0]>.20 && gaps[0]<.21 && gaps[1]>.15 && gaps[1]<.17,JSON.stringify(gaps));
  const slab={positions:p,indices:f.subarray(3*315150,3*319485)};
  assert.equal(model.section(slab).length,42*6);
});
// On each plane of a perspective view, inverse depth is affine over a projected
// triangle. Check each corner of every overlap polygon, including edge
// crossings where testing only the original vertices could miss a cut.
function clearance(mesh,guide,eye,first,end,wall=false,axis=1,direction=-1){
  const reach=wall?12:22+eye[1];
  const uAxis=(axis+1)%3,vAxis=(axis+2)%3;
  // Assign each complete wall triangle to its nearest cube face. Keep its
  // outer corners even when they project just outside that face.
  function assigned(p,i,j,k){
    const q=[0,1,2].map(a=>p[3*i+a]+p[3*j+a]+p[3*k+a]-3*eye[a]);
    const d=q.map(Math.abs);
    return d.indexOf(Math.max(...d))===axis && q[axis]*direction>0;
  }
  function face(p,i,j,k) {
    const poly=[];
    for(const id of [i,j,k]){
      const a=3*id;
      const depth=direction*(p[a+axis]-eye[axis]);
      if(depth<=0)return;
      const scale=reach/depth;
      poly.push([(p[a+uAxis]-eye[uAxis])*scale,(p[a+vAxis]-eye[vAxis])*scale,1/depth]);
    }
    const [a,b,c]=poly;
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
    const edge=wall?bin(reach*1.1):bin(8);
    for(let y=Math.max(-edge,bin(f.y0));y<=Math.min(edge,bin(f.y1));y++)
      for(let x=Math.max(-edge,bin(f.x0));x<=Math.min(edge,bin(f.x1));x++)visit(y*10000+x);
  }
  for(let i=0;i<guide.indices.length;i+=3){
    const ids=guide.indices;
    if(!wall && guide.positions[ids[i]*3+1]>-16)continue;
    const t=face(guide.positions,ids[i],ids[i+1],ids[i+2]);
    if(!t)continue;
    if(wall && Math.max(t.x0,t.y0,-t.x1,-t.y1)>reach*1.1)continue;
    boxes(t,key=>{
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(t);
    });
  }
  let minimum=Infinity,missing=0,covered=0,largest=0,wrong=0;
  for(let i=first*3;i<3*end;i+=3) {
    const f=mesh.indices;
    if(wall&&!assigned(mesh.positions,f[i],f[i+1],f[i+2]))continue;
    const t=face(mesh.positions,f[i],f[i+1],f[i+2]);
    if(!t)continue;
    assert(Math.max(-t.x0,t.x1,-t.y0,t.y1)<(wall?reach*1.1:8));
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

test('BH-018 · the striped floor stays behind the slab and all the neighboring rubble',async()=>{
  const data=await parsed;
  const guide=model.guide(data.positions);
  const original=[];
  for(let i=0;i<model.terrainFaces*3;i+=3) {
    const tri=data.indices.subarray(i,i+3);
    if(tri.includes(78276))original.push(...tri);
  }
  assert.equal(original.length,21);
  for(const eye of [[model.cx,-9,model.cz],model.descent().top]) {
    const prior=clearance({positions:data.positions,indices:original},guide,eye,0,7);
    assert.equal(prior.covered,7);
    assert.equal(prior.missing,0);
    assert.equal(prior.wrong,0);
    assert(prior.minimum>.04,JSON.stringify(prior));
    for(const [start,end] of [[315150,319485],[342706,363828],[363828,368324]]) {
      const q=clearance(data,guide,eye,start,end);
      assert.equal(q.covered,end-start);
      assert.equal(q.missing,0);
      assert.equal(q.wrong,0);
      assert(q.minimum>.04 && q.largest<.8,JSON.stringify(q));
    }
  }
});

test('BH-018 · wall patches on either side of the seam stay in front of the drawing from the basin center',async()=>{
  const data=await parsed;
  const guide=model.guide(data.positions);
  const eye=[model.cx,-9,model.cz];
  for(const [first,end] of [[319485,342706],[368324,371971],[371971,373138],[373138,373810]]) {
    let count=0;
    for(const axis of [0,1,2])for(const sign of [1,-1]) {
      const q=clearance(data,guide,eye,first,end,true,axis,sign);
      assert.equal(q.missing,0);
      assert.equal(q.wrong,0);
      assert(q.minimum>.04,JSON.stringify(q));
      count+=q.covered;
    }
    assert.equal(count,end-first);
  }
});
test('BH-019 · every new entry triangle clears the drawing from across and above',async()=>{
  const data=await parsed, guide=model.guide(data.positions);
  // A deep eye looks into the underside of the V. Use open-water
  // sightlines above that obstruction. Test entire projected faces.
  for(const eye of [[9.2,-3.4,.5],[10,.3,-2.9]]) {
    const q=clearance(data,guide,eye,373810,380475,true,0,-1);
    assert.equal(q.covered,6665);
    assert.equal(q.missing,0);
    assert.equal(q.wrong,0);
    assert(q.minimum>.04 && q.largest<.45,JSON.stringify(q));
  }
});

test('BH-019 · recorded lip stays in front of the drawing beside the landing',async()=>{
  const data=await parsed, guide=model.guide(data.positions);
  const deck=guide.landing;
  const count=guide.positions.length/3;
  const bank={positions:[...guide.positions,...deck.positions],
    indices:[...guide.indices,...deck.indices.map(i=>i+count)]};
  for(const eye of [[9.2,-3.4,.5],[10,.3,-2.9],[8,-3.2,3.2],[8,-5,3.2],[8,-3,6]]) {
    const q=clearance(data,bank,eye,380475,382876,true,0,-1);
    assert.equal(q.covered,2401);
    assert.equal(q.missing,0,JSON.stringify(q));
    assert.equal(q.wrong,0,JSON.stringify(q));
    // A grazing ray follows the wall farther than a frontal one.
    const grazing=eye[1]===-5 || eye[2]===6;
    assert(q.minimum>.04 && q.largest<(grazing?.6:.45),JSON.stringify(q));
  }
});

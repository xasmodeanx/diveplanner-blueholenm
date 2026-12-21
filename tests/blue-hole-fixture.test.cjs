'use strict';
// BH-004, BH-005, BH-018, BH-021. Source integrity and the separate round object.
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const T=require('../vendor/three.min.js');
const model=require('../explore/model.js');
require('../explore/scene.js');
const bytes=readFileSync(require.resolve('../explore/blue-hole.glb'));
const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length);
const original=model.source(buffer);
const display=model.decode(buffer);
const point=v=>new T.Vector3(...v);
const close=(value,expected,tolerance=.00001)=>assert(Math.abs(value-expected)<tolerance,value+' vs '+expected);
const hash=v=>createHash('sha256').update(v).digest('hex');

test('BH-005 · keep the source and omit only duplicate shelf, contradicted foreground and old cap',async()=>{
  const source=await original, shown=await display;
  assert.notEqual(shown.indices.buffer,buffer);
  assert.deepEqual(shown.colors,source.colors);
  assert.deepEqual(shown.positions,source.positions);
  assert.equal(hash(new Uint8Array(buffer)),model.digest);
  const used=new Uint8Array(model.vertices), changes=[];
  for(let i=0;i<source.indices.length;i+=3) {
    const a=shown.indices[i], b=shown.indices[i+1], c=shown.indices[i+2];
    assert.equal(a,source.indices[i]);
    if (a===b){
      assert.equal(a,c);
      assert(i/3<model.terrainFaces);
      changes.push(i/3);
    } else {
      assert.equal(b,source.indices[i+1]);assert.equal(c,source.indices[i+2]);
      used[a]=used[b]=used[c]=1;
    }
  }
  assert.equal(changes.length,822);
  const bank=changes.filter(i=>source.indices[3*i]>=model.land && source.indices[3*i]<model.original);
  assert.deepEqual(bank,[156007,156916,156917,157634,157635]);
  const deep=changes.filter(i=>i<241115 && model.underwater(source.indices[i*3]));
  assert.equal(deep.length,131);
  // Independent ordered list from clipping the cap and checking unobstructed views.
  assert.equal(hash(deep.join(',')),'3b30f3af36adc90c7188bd493703935c1a04256155d741fdd05895a7d89e58e1');
  for(const id of [123253,125723,125157,125726,122213,122731,123252,123488,124745])assert(changes.includes(id));
  for(const id of [30396,35411,35412,126902,128336])assert(!changes.includes(id));
  const other=shown.positions.slice();
  let unused=0;
  for(let i=0;i<used.length;i++) {
    assert.equal(model.observed(i),model.underwater(i)&&!!used[i]);
    if(used[i])continue;
    unused++;
    other.set([model.cx+5,-9,model.cz+.01],3*i);
  }
  assert.equal(used[98390],0);
  assert.equal(unused,79+454+1);
  assert.deepEqual(model.guide(other),model.guide(shown.positions),'no residual pull on the illustration');
  assert.deepEqual(model.section(shown),model.section(source));
});

test('BH-005 · repeat spacing and edge connectivity after moving the returns', async()=>{
  // Independently reproduce the original screen after rescaling the camera
  // solution. Use unfiltered triangles and all other underwater vertices.
  const {positions:p,indices:f}=await original, view=await display;
  const start=151688,end=152990;
  const inside=i=>i>=start && i<end;
  const margin=.235*.948881, occupied=new Map();
  const key=(x,y,z)=>((x+256)*512+y+256)*512+z;
  const cell=i=>[0,1,2].map(k=>Math.floor(p[3*i+k]/margin));
  for(let i=0;i<model.terrain;i++) {
    if(inside(i)||!model.underwater(i)||p[3*i]>14||p[3*i+1]<-15)continue;
    const id=key(...cell(i));
    if(!occupied.has(id))occupied.set(id,[]);
    occupied.get(id).push(i);
  }
  function clear(i){
    const [x,y,z]=cell(i);
    assert(p[3*i]<14-margin && p[3*i+1]>-15+margin);
    for(let a=x-1;a<=x+1;a++)for(let b=y-1;b<=y+1;b++)for(let c=z-1;c<=z+1;c++)
      for(const j of occupied.get(key(a,b,c))||[]) {
        const d=k=>p[3*i+k]-p[3*j+k];
        if(d(0)**2+d(1)**2+d(2)**2<margin**2)return false;
      }
    return true;
  }
  const ok=Array.from({length:end-start},(_,i)=>clear(start+i));
  const ids=[], byEdge=new Map(), neighbors=new Map();
  for(let i=241115;i<246952;i++) {
    const face=f.subarray(3*i,3*i+3);
    if(!face.some(inside))continue;
    assert(face.every(inside));
    ids.push(i);
    if(!face.every(v=>ok[v-start])) continue;
    neighbors.set(i,[]);
    face.forEach((v,k)=>{
      const w=face[(k+1)%3];
      const edge=Math.min(v,w)*end+Math.max(v,w);
      const j=byEdge.get(edge);
      if(j!==undefined){neighbors.get(i).push(j);neighbors.get(j).push(i);}
      byEdge.set(edge,i);
    });
  }
  const keep=new Set(), seen=new Set();
  let patches=0;
  for(const i of neighbors.keys()){
    if(seen.has(i))continue;
    const group=[i];seen.add(i);
    for(const j of group)for(const k of neighbors.get(j)){
      if(!seen.has(k)){seen.add(k);group.push(k);}
    }
    if(group.length<36)continue;
    for(const j of group)keep.add(j);
    patches++;
  }
  assert.deepEqual([ids.length,neighbors.size,patches,keep.size],[1868,1282,14,1182]);
  for(const id of ids)assert.equal(view.indices[3*id]!==view.indices[3*id+1],keep.has(id));
});

test('BH-021 · the partial tether is not the buoy line and has two strands at the lid',()=>{
  const {top,up,radius,height,loop,strand,mark}=model.fixture();
  assert.deepEqual(top,[14.94439,-22.01643,-3.64433]);
  const o=point(top), n=point(up), q=point(mark);
  close(n.length(),1);close(n.y,.938928);
  close(radius,.2562);close(height,.31);
  assert(o.clone().addScaledVector(n,-height).distanceTo(point([15.00892,-22.30750,-3.55939]))<.00002);
  close(o.distanceTo(point(model.descent().foot)),4.176,.001);
  const axial=v=>v.clone().sub(o).dot(n);
  close(axial(q),0);assert(q.distanceTo(o)>.17 && q.distanceTo(o)<radius);
  assert.equal(strand.length,5);
  const [base,start,end]=strand.map(point);
  close(axial(base),0);close(base.distanceTo(start),.01203);
  close(start.distanceTo(end),.50904);
  assert.deepEqual(loop[0],strand[1]);assert.deepEqual(loop[3],strand[2]);
  assert.deepEqual(strand.slice(-2),[[15.119,-21.126,-3.780],[15.486,-19.536,-4.001]]);
  close(strand.at(-1)[1]-start.y,2.47194);
  const bend=new T.CubicBezierCurve3(...loop.map(point)), straight=new T.Line3(start,end);
  close(bend.getLength(),.6998,.001);
  const pts=bend.getPoints(128);
  const bow=Math.max(...pts.map(v=>v.distanceTo(straight.closestPointToPoint(v,true,new T.Vector3()))));
  close(bow,.1331,.001);
  assert(pts.every(v=>axial(v)>.0119));
});

test('BH-004 · the cut removes every part of the lid and tether, with no added gold or rock pigment',async()=>{
  const data=await display,scene=new T.Scene();
  const clip=globalThis.buildBasin(T,model,data,scene,1);
  const obj=scene.getObjectByName('Round fixture'), rock=scene.getObjectByName('Blue Hole');
  const {top,up,radius,height,loop,strand,mark}=model.fixture();
  const {position,pigment,normal}=obj.geometry.attributes;
  assert.equal(obj.geometry.index.count,688*3);
  assert.equal(position.count,629);
  assert(obj.material.uniforms.cut===rock.material.uniforms.cut);
  assert(normal.array.every(Number.isFinite));
  const n=point(up),o=point(top),p=new T.Vector3();
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    assert(p.x>model.cx+3.45);
    assert.equal(pigment.getW(i),1);
    if(i<148) {
      const h=p.sub(o).dot(n);
      close(h,i<99?0:-height);
      close(p.addScaledVector(n,-h).length(),i===0?0:radius);
    }
  }
  const f=obj.geometry.index.array;
  for(let i=0;i<144*3;i+=3)assert([f[i],f[i+1],f[i+2]].some(k=>k<99),'no underside');
  const ray=new T.Raycaster();
  function cast(start,aim,things) {
    ray.set(start,aim.clone().sub(start).normalize());
    return ray.intersectObjects(things,false)[0];
  }
  const target=o.clone().addScaledVector(new T.Vector3(0,0,-1).projectOnPlane(n).normalize(),.16);
  const above=target.clone().add(new T.Vector3(0,2,0));
  const raw=await original;
  const old=rock.clone();
  old.geometry=new T.BufferGeometry();
  old.geometry.setAttribute('position',rock.geometry.attributes.position);
  old.geometry.setIndex(new T.BufferAttribute(raw.indices,1));
  const prior=cast(above,target,[old]);
  assert.equal(prior.faceIndex,125157);
  close(2-prior.distance,.5241,.0001);
  const things=[rock,obj,scene.getObjectByName('Estimated outline'),scene.getObjectByName('Descent line')];
  for(const flag of [true,false]) {
    clip(false,flag);
    assert.equal(obj.material.uniforms.cut.value,0);
    const hit=cast(above,target,things.filter(t=>t.visible));
    assert.equal(hit.object.name,'Round fixture');
    assert(hit.faceIndex<48);
    close(hit.distance,2);
    const eye=o.clone().add(new T.Vector3(-2,1.15,-.35));
    const curve=new T.CubicBezierCurve3(...loop.map(point));
    const pick=v=>cast(eye,v,things.filter(t=>t.visible));
    for(const v of [point(mark),curve.getPointAt(.5),point(strand[1]).lerp(point(strand[2]),.55)])
      assert.equal(pick(v).object.name,'Round fixture');
    clip(true,flag);
    assert.equal(obj.material.uniforms.cut.value,1);
  }
});

test('BH-021 BH-024 · keep all rock and fill clear of the fitted lid, loop and strand', async () => {
  const data = await display, scene = new T.Scene();
  const section = globalThis.buildBasin(T,model,data,scene,1);
  const returns = require('../explore/joins.js');
  const raw = readFileSync(require.resolve('../explore/joins.bin'));
  section.connect(await returns.decode(raw,model,data));
  section(false,true);
  const hardware = scene.getObjectByName('Round fixture').geometry;
  const point = (g,i) => new T.Vector3().fromBufferAttribute(g.attributes.position,g.index.getX(i));
  const corners = (g,i) => [0,1,2].map(k=>point(g,3*i+k));
  const tri = new T.Triangle(), ray = new T.Ray(), hit = new T.Vector3();
  function crosses(face,other) {
    for (let j=0; j<3; j++) {
      const a=face[j], b=face[(j+1)%3];
      ray.origin.copy(a);
      ray.direction.subVectors(b,a).normalize();
      if (ray.intersectTriangle(...other,false,hit) && hit.distanceTo(a)<=a.distanceTo(b)+1e-7)
        return true;
    }
    return false;
  }
  const box = face=>new T.Box3().setFromPoints(face);
  const region = new T.Box3().setFromBufferAttribute(hardware.attributes.position).expandByScalar(.04);
  for (const obj of [scene.getObjectByName('Blue Hole'),scene.getObjectByName('Estimated outline'),section.joins]) {
    const near = [], mesh = obj.geometry;
    for (let i=0; i<mesh.index.count/3; i++) {
      const face=corners(mesh,i);
      if (region.intersectsTriangle(tri.set(...face)) && tri.getArea()>0)
        near.push({i,face,bounds:box(face)});
    }
    for (let i=0; i<hardware.index.count/3; i++) {
      // Only the illustrated bed may meet the side below the exposed lid.
      if (obj.name==='Estimated outline' && i>=48 && i<144) continue;
      const face=corners(hardware,i), bounds=box(face);
      for (const other of near) {
        if (!other.bounds.intersectsBox(bounds)) continue;
        assert(!crosses(face,other.face) && !crosses(other.face,face),
          obj.name+' face '+other.i+' crosses fixture face '+i);
      }
    }
  }
});

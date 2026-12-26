'use strict';
// BH-008, BH-011, BH-014, BH-025. Exercise the actual shipped binary,
// including the edges across material splits and the legacy display mask.
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const T=require('../vendor/three.min.js');
const model=require('../explore/model.js');
const api=require('../explore/rim.js');
const {read}=require('../tools/wall-coverage.cjs');
require('../explore/scene.js');
require('../explore/controller.js');
const bytes=Uint8Array.from(readFileSync(require.resolve('../explore/rim.bin')));
const hash=x=>createHash('sha256').update(x).digest('hex');
const terrain=read(), image=terrain.then(data=>api.decode(bytes,model,data));
const basin=terrain.then(data=>require('../explore/joins.js').decode(
  Uint8Array.from(readFileSync(require.resolve('../explore/joins.bin'))),model,data));

test('BH-014 BH-025 · a ray outside the visible land cannot measure old ground or hide a label',async()=>{
  const data=await terrain, scene=new T.Scene(), section=buildBasin(T,model,data,scene,1);
  const rock=scene.getObjectByName('Blue Hole');
  const {visibleHit,obscured}=globalThis.SpringScene;
  const eye=new T.Vector3(3.0341616,12,-22.2203693);
  const below=eye.clone().setY(0), ray=new T.Raycaster(eye,new T.Vector3(0,-1,0));
  assert.equal(ray.intersectObject(rock,false)[0].faceIndex,156083);
  const drawing=await image;
  section.installRim(api,drawing);
  const inside=new T.Raycaster(new T.Vector3(2, .43,-4.07),new T.Vector3(-1,0,0));
  for(const [cut,fill] of [[false,true],[true,true],[false,false]]){
    section(cut,fill);
    const limit=cut?model.cx+.0001:Infinity;
    assert(!visibleHit(T,ray,[rock],limit));
    assert(!obscured(T,rock,null,below)(eye,limit));
    const hit=visibleHit(T,inside,[rock],limit);
    assert(hit && hit.faceIndex>=150082 && hit.faceIndex<152614);
    assert(obscured(T,rock,null,new T.Vector3(-1,.43,-4.07))(inside.ray.origin,limit));
  }
});

test('BH-008 · detect an incompatible bank, ground mask or lighting sample',async()=>{
  const data=await terrain;
  assert.equal(bytes.length,933393);
  assert.equal(hash(bytes),'155bca15496488522d5b93a4213caf4f842ce547d728350f0a141211ed301bc8');
  const source=readFileSync(require.resolve('../explore/model.js'),'utf8').replaceAll('\r\n','\n');
  assert.equal(hash(Buffer.concat([Buffer.from(source),bytes])),
    '5b7c2fbc21729b6755f040d4f5ad27c6443e6a494fdcc576dd69079e5f1c5441');
  await assert.rejects(api.decode(bytes,{...model,digest:'stale'},data),/model/);
  await assert.rejects(api.decode(bytes,{...model,bankRevision:undefined},data),/model/);
  const legacy={...model,guide(values){
    const guide=model.guide(values);
    delete guide.landing.jambStart;
    return guide;
  }};
  const scene=new T.Scene();
  buildBasin(T,legacy,data,scene,1);
  assert(scene.getObjectByName('Entry platform').geometry.attributes.pigment.array.every(v=>v===0));
  await assert.rejects(api.decode(bytes.subarray(1),model,data),/size/);
  for(const k of [20,44128,bytes.length-1]){
    const other=bytes.slice();
    other[k]^=1;
    await assert.rejects(api.decode(other,model,data),/revision/);
  }
  const damaged=data.indices.slice(), face=(await image).mask[0];
  damaged[face*3]=95147;
  await assert.rejects(api.decode(bytes,model,{...data,indices:damaged}),/ground/);
});

test('BH-011 BH-025 · one continuous ring through the recorded ledge, from water to the dry edge',async()=>{
  const data=await terrain, rim=await image;
  const land=model.surround(data.positions,model.guide(data.positions).profile);
  const positions=new Map(), light=new Map(), joins=new Map();
  const key=(a,b)=>Math.min(a,b)*65536+Math.max(a,b);
  function id(p,i){
    const k=p[3*i]+','+p[3*i+1]+','+p[3*i+2];
    if(!positions.has(k))positions.set(k,positions.size);
    return positions.get(k);
  }
  const p=rim.positions;
  assert.equal(rim.indices.length,51961*3);
  assert.equal(rim.replace,5760);
  for(let i=0;i<p.length/3;i++){
    const r=id(p,i);
    if(light.has(r))assert.equal(rim.light[i],light.get(r));
    light.set(r,rim.light[i]);
    assert(Number.isFinite(p[3*i]) && Math.abs(p[3*i])<40);
  }
  let matched=0,wall=0;
  for(let i=93665;i<97096;i++){
    const r=id(data.positions,i);
    if(!light.has(r))continue;
    assert.equal(rim.ledge[i-93665],light.get(r));
    if(i<95147)wall++;
    else matched++;
  }
  assert.equal(matched,624);
  assert.equal(wall,444);
  const ring=new Float32Array(land.positions);
  const edge=new Set();
  for(let i=0;i<192;i++)for(const k of [0,15])
    edge.add(key(id(ring,i*16+k),id(ring,(i+1)%192*16+k)));
  let triangles=0,shared=0,wallSeams=0;
  function add(p,f,source){
    for(let i=0;i<f.length;i+=3){
      triangles++;
      const v=[0,1,2].map(j=>id(p,f[i+j]));
      for(let j=0;j<3;j++){
        const a=v[j],b=v[(j+1)%3],k=key(a,b);
        assert.notEqual(a,b);
        if(joins.has(k)){
          const other=joins.get(k);
          assert(other,'Third face at '+k);
          if(source==='ledge' && other==='new')shared++;
          if(source==='wall' && other==='new')wallSeams++;
          joins.set(k,null);
        }else joins.set(k,source);
      }
    }
  }
  add(p,rim.indices,'new');
  add(data.positions,data.indices.subarray(3*150082,3*152614),'wall');
  add(data.positions,data.indices.subarray(3*152614,3*155909),'ledge');
  add(ring,land.indices.slice(rim.replace*3),'rest');
  assert.equal(shared,631);
  assert.equal(wallSeams,446);
  assert.equal(triangles,57788);
  assert.equal(positions.size,29068);
  const open=new Set([...joins].filter(([,type])=>type).map(([k])=>k));
  assert.equal(open.size,384);
  assert.deepEqual(open,edge);
});

test('BH-011 BH-014 BH-025 · remove old ground above the path only while the full illustration is visible',async()=>{
  const data=await terrain, drawing=await image;
  const before=[data.positions,data.indices,data.colors].map(hash);
  const scene=new T.Scene(), section=buildBasin(T,model,data,scene,1);
  const rock=scene.getObjectByName('Blue Hole'), g=rock.geometry;
  const ground=scene.getObjectByName('Lined ground estimate');
  const original=g.attributes.daylight.array.slice(), ids=data.indices;
  const mask=new Set(drawing.mask);
  assert.equal(mask.size,2105);
  for(const id of [155977,159916,161470])assert(mask.has(id));
  let skipped=0;
  for(let i=0;i<ids.length;i+=3)if(ids[i]===ids[i+1])skipped++;
  assert.equal(skipped,822);
  section(true,true);
  section.installRim(api,drawing);
  const expected=ids.slice();
  for(const id of mask)expected[3*id+1]=expected[3*id+2]=ids[3*id];
  assert.notEqual(g.index.array,ids);
  const check=active=>{
    assert.equal(section.rim.visible,active);
    assert.equal(ground.geometry.drawRange.start,active?17280:0);
    assert.deepEqual(g.index.array,active?expected:ids);
    assert.deepEqual(g.attributes.daylight.array.subarray(93665,97096),
      active?drawing.ledge:original.subarray(93665,97096));
  };
  check(true);
  for(const [cut,fill] of [[false,true],[false,false],[true,true],[false,true],[false,true]]){
    section(cut,fill);
    check(fill);
    assert.equal(scene.getObjectByName('East entry').visible,false);
  }
  section.dropRim();
  assert(!section.rim);
  assert.equal(ground.geometry.drawRange.start,0);
  assert.deepEqual(g.index.array,ids);
  assert.deepEqual(g.attributes.daylight.array,original);
  assert.deepEqual([data.positions,data.indices,data.colors].map(hash),before);
});

test('BH-011 BH-019 BH-025 · the wet wall reaches the dry bends beneath both banks',async()=>{
  const data=await terrain, scene=new T.Scene(), section=buildBasin(T,model,data,scene,1);
  section.installRim(api,await image);
  section(false,true);
  const shell=scene.getObjectByName('Estimated outline'),deck=scene.getObjectByName('Entry platform');
  const edges=[];
  for(const obj of [shell,deck]){
    const {index:f,attributes:{position:p}}=obj.geometry;
    for(let i=0;i<f.count;i+=3){
      const a=f.getX(i),b=f.getX(i+1),c=f.getX(i+2);
      const water=[a,b,c].filter(j=>Math.abs(p.getY(j))<.00001);
      if(water.length===2)
        edges.push(new T.Line3(...water.map(j=>new T.Vector3().fromBufferAttribute(p,j))));
    }
  }
  assert.equal(edges.length,130);
  const edge=section.rim.geometry.attributes.position;
  const shore=new Set();
  const nearest=(p,rows)=>Math.min(...rows.map(l=>
    l.closestPointToPoint(p,true,new T.Vector3()).distanceTo(p)));
  for(let i=0;i<edge.count;i++){
    if(edge.getY(i)!==0)continue;
    const q=new T.Vector3().fromBufferAttribute(edge,i);
    shore.add(q.toArray().join(','));
    assert(nearest(q,edges)<.00001,q.toArray());
  }
  assert.equal(shore.size,192);
  // Check in both directions. A corner missed by a chord can leave
  // an opening even when both meshes use the same named mouth.
  const p=model.waterline.map(([x,z])=>new T.Vector3(x,0,z));
  const outline=p.map((v,i)=>new T.Line3(v,p[(i+1)%p.length]));
  for(const l of edges)for(const t of [0,.25,.5,.75,1]){
    const q=l.at(t,new T.Vector3());
    assert(nearest(q,outline)<.00001,q.toArray());
  }
  // A smoothed normal at the sharp bend rejected both faces here,
  // exposing a distant plinth. Lighting must not affect visibility.
  const origin=new T.Vector3(7,-.2,6);
  const bend=new T.Vector3(5.2021965,-.0666509,6.2699146);
  const sight=new T.Raycaster(origin,bend.clone().sub(origin).normalize());
  const near=SpringScene.visibleHit(T,sight,[shell,deck,section.rim],Infinity,shell);
  assert(near?.object===shell && near.point.distanceTo(bend)<.001);
  assert(SpringScene.obscured(T,scene.getObjectByName('Blue Hole'),shell,
    new T.Vector3(2.504,.134,6.675))(origin,Infinity));
  // Tilt down three times from the east stop. A reverse fold in
  // the near wall must not reappear between two outward faces.
  const eye=new T.Vector3(.946,-4.174,-4.793);
  const dir=new T.Vector3(.377672,.584001,.718545).normalize();
  const crossing=new T.Raycaster(eye,dir);
  assert.equal(crossing.intersectObject(shell,false).length,0);
  assert.equal(SpringScene.visibleHit(T,crossing,[shell],Infinity,shell),undefined);
  assert.equal(SpringScene.obscured(T,scene.getObjectByName('Blue Hole'),shell,
    eye.clone().addScaledVector(dir,2.1))(eye,Infinity),false);
  const goal=new T.Vector3(21.6758,0,6.681);
  for(const eye of [new T.Vector3(model.cx,1,model.cz),new T.Vector3(19.7,.5,-2.4)]){
    const ray=new T.Raycaster(eye,goal.clone().sub(eye).normalize());
    const hit=SpringScene.visibleHit(T,ray,[shell,deck,section.rim],Infinity,shell);
    assert(hit?.object===shell && hit.point.y>-.01 && hit.point.y<0,hit?.point.toArray());
  }
});

test('BH-014 BH-019 · an oblique view cannot see or tap through the wet jamb',async()=>{
  const data=await terrain, scene=new T.Scene(), section=buildBasin(T,model,data,scene,1);
  section.installRim(api,await image);
  section(false,true);
  const shell=scene.getObjectByName('Estimated outline'), deck=scene.getObjectByName('Entry platform');
  const eye=new T.PerspectiveCamera(64,820/512,.045,400);
  eye.position.set(1.75,1.46,2.27);
  eye.lookAt(-1.69,.31,-1.61);
  eye.updateMatrixWorld();
  const ray=new T.Raycaster();
  ray.setFromCamera({x:433.5/410-1,y:1-482.5/256},eye);
  const hit=SpringScene.visibleHit(T,ray,[shell,deck,section.rim],Infinity,shell);
  assert(hit?.object===deck);
  assert(hit.point.distanceTo(new T.Vector3(.0046,-1.0526,.0141))<.0002,hit.point.toArray());
  const mask=deck.geometry.attributes.pigment;
  assert(mask.normalized);
  assert.equal(mask.array[hit.face.a*4+3],255);
  assert.equal(deck.material.depthWrite,true);
});

for(const ready of [false,true])test('BH-011 BH-020 BH-026 · both banks meet the '+
  (ready?'fitted':'fallback')+' basin and retain the open concrete lip',async()=>{
  const data=await terrain, scene=new T.Scene(), section=buildBasin(T,model,data,scene,1);
  const drawing=await image;
  const profile=ready?(await basin).profile:model.guide(data.positions,true).profile;
  section.installRim(api,drawing);
  if(ready)section.connect(await basin);
  section(true,true);
  const mesh=scene.getObjectByName('Rim section');
  assert(mesh.parent.visible && mesh.visible);
  const {attributes:{position:p},index:f}=mesh.geometry;
  assert.deepEqual(p.array,new Float32Array(api.sectionBorder(model,drawing,profile).flat()));
  assert.equal(p.count,profile.length+125+2);
  assert.equal(f.count/3,p.count-2);
  const pt=j=>new T.Vector3().fromBufferAttribute(p,j);
  let area=0,outline=0;
  for(let i=0;i<f.count;i+=3){
    const triangle=new T.Triangle(...[0,1,2].map(j=>pt(f.getX(i+j))));
    area+=triangle.getArea();
  }
  for(let j=0;j<p.count;j++){
    const a=pt(j),b=pt((j+1)%p.count);
    assert(Math.abs(a.x-model.cx)<.000001);
    outline+=a.y*b.z-a.z*b.y;
  }
  assert(Math.abs(area-(ready?574.1593:572.4302))<.0003,area);
  assert(Math.abs(area-Math.abs(outline/2))<.0001);
  const gold=scene.getObjectByName('Terrain at the rim section');
  const original=scene.getObjectByName('Blue Hole').geometry.index.array;
  const dry=original.subarray(3*model.dryStart,3*model.dryEnd);
  const expected=model.section({positions:data.positions,indices:dry},model.extent);
  if(ready){
    const wet=section.joins.geometry;
    expected.push(...model.section({positions:wet.attributes.position.array,indices:wet.index.array}));
  }
  assert.deepEqual(gold.geometry.attributes.position.array,new Float32Array(expected));
  const {position:q}=section.rim.geometry.attributes;
  const corners=[[6.569,.765,5.748],[5.471,.765,5.374],[5.058,.765,6.585],[6.156,.765,6.959]];
  const vertices=new Set(Array.from({length:q.count},(_,i)=>
    new T.Vector3().fromBufferAttribute(q,i).toArray().map(x=>x.toFixed(3)).join(',')));
  for(const v of corners)assert(vertices.has(v.map(x=>x.toFixed(3)).join(',')));
  section(false,true);
  // Near the leading edge there is daylight below the concrete.
  const ray=new T.Raycaster(new T.Vector3(6.02-.0323,1.1,5.561+.0947),new T.Vector3(0,-1,0));
  const hits=ray.intersectObject(section.rim,false).map(h=>h.point.y);
  assert(Math.abs(hits[0]-.765)<.00001 && Math.abs(hits[1]-.608)<.002,hits);
  assert(hits.slice(2).every(y=>y<.01));
  assert(!mesh.parent.visible && !scene.getObjectByName('East entry').visible);
  section.dropRim();
  assert(!mesh.parent && !gold.parent && scene.getObjectByName('East entry').visible);
});

test('BH-024 BH-025 BH-026 · neither installation order needs a stencil or changes the rail cut',async()=>{
  const data=await terrain,mesh=await basin;
  const scene=new T.Scene(),section=buildBasin(T,model,data,scene,1);
  section(false,true);
  const rock=scene.getObjectByName('Blue Hole');
  const index=rock.geometry.index.array;
  for(const first of [true,false]){
    if(first)section.connect(mesh);
    section.installRim(api,await image);
    const masked=rock.geometry.index.array;
    assert.notEqual(masked,index);
    if(!first)section.connect(mesh);
    const plate=scene.getObjectByName('Rim section');
    assert.equal(plate.geometry.attributes.position.count,mesh.profile.length+127);
    assert.equal(rock.geometry.index.array,masked);
    for(const part of [section.rim,section.joins,section.gear]){
      assert(!part.material.stencilWrite && part.material.depthWrite);
      assert.equal(part.material.uniforms.cut,rock.material.uniforms.cut);
    }
    section(true,false);
    assert(!section.rim.visible && !section.joins.visible && !section.gear.visible);
    assert.equal(rock.geometry.index.array,index);
    section(false,true);
    assert.equal(rock.geometry.index.array,masked);
    if(first)section.dropRim();
    section.disconnect();
    if(!first){
      assert.equal(plate.geometry.attributes.position.count,237);
      assert.equal(rock.geometry.index.array,masked);
      section.dropRim();
    }
    assert.equal(rock.geometry.index.array,index);
  }
});

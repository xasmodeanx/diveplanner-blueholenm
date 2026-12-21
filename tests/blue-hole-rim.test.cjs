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
  assert.equal(bytes.length,628773);
  assert.equal(hash(bytes),'36269e7d7b5f1b1abba87c04da712a1489f369f6c7e8149b2248cdcae0cc00c4');
  const source=readFileSync(require.resolve('../explore/model.js'),'utf8').replaceAll('\r\n','\n');
  assert.equal(hash(Buffer.concat([Buffer.from(source),bytes])),
    '82b7d35a2bdaa7cdf1cd149c37b346e1ed025f5c69c4d99b484166936fb963c3');
  await assert.rejects(api.decode(bytes,{...model,digest:'stale'},data),/model/);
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
  assert.equal(rim.indices.length,36421*3);
  assert.equal(rim.replace,2580);
  for(let i=0;i<p.length/3;i++){
    const r=id(p,i);
    if(light.has(r))assert.equal(rim.light[i],light.get(r));
    light.set(r,rim.light[i]);
    assert(p[i*3]>model.cx);
  }
  let matched=0;
  for(let i=95147;i<97096;i++){
    const r=id(data.positions,i);
    if(!light.has(r))continue;
    assert.equal(rim.ledge[i-95147],light.get(r));
    matched++;
  }
  assert.equal(matched,624);
  const ring=new Float32Array(land.positions);
  const edge=new Set();
  for(let i=0;i<192;i++)for(const k of [0,15])
    edge.add(key(id(ring,i*16+k),id(ring,(i+1)%192*16+k)));
  let triangles=0,shared=0;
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
          joins.set(k,null);
        }else joins.set(k,source);
      }
    }
  }
  add(p,rim.indices,'new');
  add(data.positions,data.indices.subarray(3*152614,3*155909),'ledge');
  add(ring,land.indices.slice(rim.replace*3),'rest');
  assert.equal(shared,631);
  assert.equal(triangles,42896);
  assert.equal(positions.size,21628);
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
  assert.equal(mask.size,860);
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
    assert.equal(ground.geometry.drawRange.start,active?7740:0);
    assert.deepEqual(g.index.array,active?expected:ids);
    assert.deepEqual(g.attributes.daylight.array.subarray(95147,97096),
      active?drawing.ledge:original.subarray(95147,97096));
  };
  check(false);
  for(const [cut,fill] of [[false,true],[false,false],[true,true],[false,true],[false,true]]){
    section(cut,fill);
    check(!cut && fill);
  }
  section.dropRim();
  assert(!section.rim);
  assert.equal(ground.geometry.drawRange.start,0);
  assert.deepEqual(g.index.array,ids);
  assert.deepEqual(g.attributes.daylight.array,original);
  assert.deepEqual([data.positions,data.indices,data.colors].map(hash),before);
});

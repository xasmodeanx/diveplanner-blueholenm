'use strict';
// BH-011, BH-025. Compile only geometry and material IDs from the screened
// transfers. The rock GLB and measured visibility masks are read-only inputs.
const assert=require('node:assert/strict');
const {hash,descriptor,transfer,display}=require('./site-packet.cjs');
const {readFileSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const model=require('../explore/model.js');
const {read}=require('./wall-coverage.cjs');
const {exposure}=require('./rim-light.cjs');

const packets=[
  ['east','20bea2aee70fe61020fcbed682d0747dcf27f274d7feca9f166ddaa72f54edc9'],
  ['west','85b02b623f8ea78cb9d09a1ffa973143f750cc7a7f9564ae7a363a0d166ec6f8'],
  ['access','860065d5d56466f77704dc9c624718073b24dc4e8c6b3ade664eff237c27adcb']
];
// Each class has a distinct finish in the local renderer.
const kinds=['bank','rubble','lowerRock','mainRock','ledge','recess','bedParting','return',
  'masonry','joint','coping','walk','step','railYellow',
  'cutBank','copingLight','limeMortar','stoneFace','stonePale','stoneShade','plinth','outlet',
  'concrete','stepEdge','brushedRail','tube','shoe','treadGrip','apron'];
function expand(ranges) {
  return ranges.flatMap(([a,b])=>Array.from({length:b-a},(_,i)=>a+i));
}
function point(array,i) {return Array.from(array.subarray(3*i,3*i+3));}

// Both cliff pieces originally tapered to meet a temporary bank.
// Check all original pins before replacing the interior crest rows on
// copies. The packet and its correction are in the same site frame.
function crest(dir,parts){
  const packet=descriptor(dir,'topside-crest-v1',
    'ea8c09bb11eb51396790a0429138ca88c076168b4e16f5e42f03e21d6b3f5e24');
  const bytes=readFileSync(join(dir,packet.file));
  assert.equal(hash(bytes),packet.sha256);
  const triples=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
  let count=0;
  for(const change of packet.changes){
    const part=parts.get(change.side);
    const {p,m}=part;
    assert.equal(hash(p),change.originalPositionSha256);
    assert.equal(m.sha256,change.glbSha256);
    const ids=expand(change.packetVertexRuns);
    assert.equal(ids.length,change.count);
    assert.equal(change.firstTriple,count);
    const copy=p.slice();
    for(const k of ids){
      copy.set(triples.subarray(3*count,3*count+3),3*k);
      count++;
    }
    assert.equal(hash(copy),change.adjustedPositionSha256);
    part.positions=display(copy);
    assert.equal(hash(part.positions),change.displayPositionSha256);
  }
  assert.equal(3*count,triples.length);
  const end=(side,name)=>{
    const {m,positions}=parts.get(side);
    return m.integrate.seams[0].packetBoundary[name].map(i=>point(positions,i));
  };
  assert.deepEqual(end('east','finish'),end('west','start'));
}

async function assemble(dir) {
  const data=await read(), guide=model.guide(data.positions);
  const land=model.surround(data.positions,guide.profile);
  const base=new Float32Array(land.positions);
  const site=new Float32Array(base.length);
  for(let i=0;i<base.length;i+=3)site.set([-base[i+2],base[i+1],base[i]],i);
  const omit=[];
  for(let i=0;i<data.indices.length;i+=3)
    if(data.indices[i]===data.indices[i+1])omit.push(i/3);
  assert.equal(omit.length,822);
  const ground=new Set(), XYZ=[], triangles=[], color=[];
  const parts=new Map();
  let replaced=0;
  for(const [side,pin] of packets){
    const part=transfer(dir,'topside-'+side+'-v1',pin);
    const {m,positions}=part;
    parts.set(side,part);
    for(let i=0;i<positions.length;i+=3)
      assert(side==='access'?positions[i+1]>=-1.1:positions[i]>model.cx && positions[i+1]>=0);
    assert(positions.every(v=>Math.abs(v)<40));
    assert.equal(hash(site),m.parent.surroundSiteXYZFloat32Sha256);
    assert.equal(hash(omit.join(',')),m.parent.displayMaskSha256);
    const {seams,recordedBoundary,rawGroundContactFaces}=m.integrate;
    for(const seam of seams){
      const [a,b]=seam.baseColumns, {water,edge,start,finish}=seam.packetBoundary;
      assert.deepEqual(seam.replaceSurroundFaces,[replaced,b*30]);
      assert.equal(replaced,a*30);
      replaced=b*30;
      const same=(k,j)=>assert.deepEqual(point(positions,k),point(base,j));
      for(let j=a;j<=b;j++){
        same(water[j-a],(j%192)*16);
        same(edge[j-a],(j%192)*16+15);
      }
      for(let j=0;j<16;j++){
        same(start[j],a*16+j);
        same(finish[j],(b%192)*16+j);
      }
    }
    if(recordedBoundary){
      const raw=expand(recordedBoundary.rawVertexRuns), rim=expand(recordedBoundary.packetVertexRuns);
      assert.equal(raw.length,side==='access'?444:624);assert.equal(raw.length,rim.length);
      raw.forEach((id,i)=>assert.deepEqual(point(data.positions,id),point(positions,rim[i])));
    }
    for(const id of expand(rawGroundContactFaces)) {
      const source=point(data.indices,id);
      assert(source.every(v=>v>=model.land && v<model.original) && new Set(source).size===3);
      ground.add(id);
    }
  }
  crest(dir,parts);
  for(const {m,positions,f} of parts.values()){
    // A corner can be shared across multiple finishes. Split only the
    // display vertex there. Every position and triangle is preserved.
    let offset=0;
    for(const {faces:[a,b],name,previewSrgb} of m.materialGroups){
      const ids=new Map(), group=kinds.indexOf(name);
      assert(group>=0 && a===offset && b>a);
      for(const id of f.subarray(a*3,b*3)){
        if(!ids.has(id)){
          ids.set(id,XYZ.length/3);
          XYZ.push(...point(positions,id));
          color.push(...previewSrgb,group);
        }
        triangles.push(ids.get(id));
      }
      offset=b;
    }
    assert.equal(offset,m.triangles);
  }
  assert.equal(ground.size,435);
  // Intersections alone miss old triangles above a new walk. Suppress
  // the entire historical layer inside the illustrated ring, including
  // any triangles crossing its visible boundary.
  for(let i=0;i<data.indices.length;i+=3){
    const a=data.indices[i];
    if(a<model.land || a>=model.original || a===data.indices[i+1])continue;
    const tri=point(data.indices,i/3);
    assert(tri.every(k=>k>=model.land && k<model.original));
    const x=k=>data.positions[k*3], z=k=>data.positions[k*3+2];
    if(tri.some(k=>Math.hypot(x(k)-model.cx,z(k)-model.cz)<=model.extent))ground.add(i/3);
  }
  console.log(ground.size,'historical faces including 435 contacts');
  for(const id of [155977,159916,161470])assert(ground.has(id));
  assert.equal(ground.size,2105);
  assert.equal(replaced,5760);
  assert.equal(triangles.length,51961*3);
  assert(XYZ.length/3<65536);
  const header=[0x32524842,XYZ.length/3,triangles.length/3,replaced,ground.size];
  const bytesByField=[new Uint32Array(header),new Uint32Array([...ground].sort((a,b)=>a-b)),
    new Float32Array(XYZ),new Uint8Array(color),new Uint16Array(triangles)];
  bytesByField.push(exposure(bytesByField[2],bytesByField[4],data));
  const bytes=Buffer.concat(bytesByField.map(a=>Buffer.from(a.buffer)));
  assert.equal(bytes.toString('ascii',0,4),'BHR2');
  return bytes;
}
if(require.main===module) {
  const [dir,target]=process.argv.slice(2);
  if(!dir || !target)throw Error('Use node tools/build-rim.cjs INPUT_DIRECTORY NEW_FILE');
  assemble(dir).then(bytes=>{
    writeFileSync(target,bytes,{flag:'wx'});
    console.log('BHR2',bytes.readUInt32LE(4),'vertices,',bytes.readUInt32LE(8),'faces,',bytes.length,'bytes');
    console.log(hash(bytes));
  });
}
module.exports={assemble};

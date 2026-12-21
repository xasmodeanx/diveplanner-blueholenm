'use strict';
// BH-011, BH-025. Compile only geometry and material IDs from the screened
// transfers. The rock GLB and measured visibility masks are read-only inputs.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const model=require('../explore/model.js');
const {read}=require('./wall-coverage.cjs');
const {exposure}=require('./rim-light.cjs');

const packets=[
  ['east','20bea2aee70fe61020fcbed682d0747dcf27f274d7feca9f166ddaa72f54edc9'],
  ['west','85b02b623f8ea78cb9d09a1ffa973143f750cc7a7f9564ae7a363a0d166ec6f8']
];
// Each class has a distinct finish in the local renderer.
const kinds=['bank','rubble','lowerRock','mainRock','ledge','recess','bedParting','return',
  'masonry','joint','coping','walk','step','railYellow'];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function expand(ranges) {
  return ranges.flatMap(([a,b])=>Array.from({length:b-a},(_,i)=>a+i));
}
function point(array,i) {return Array.from(array.subarray(3*i,3*i+3));}

function transfer(dir,side,pin){
  const name='topside-'+side+'-v1';
  const descriptor=readFileSync(join(dir,name+'.json'));
  assert.equal(hash(descriptor),pin);
  const m=JSON.parse(descriptor);
  const file=readFileSync(join(dir,name+'.glb'));
  assert.equal(file.length,m.bytes);
  assert.equal(hash(file),m.sha256);
  assert.equal(m.parent.rawGlbSha256,model.digest);
  assert.equal(file.toString('ascii',0,4),'glTF');
  assert.equal(file.readUInt32LE(4),2);
  assert.equal(file.readUInt32LE(8),file.length);
  const n=file.readUInt32LE(12), start=28+n;
  const json=JSON.parse(file.toString('utf8',20,20+n));
  assert.deepEqual(json.buffers,[{byteLength:file.length-start}]);
  assert.deepEqual(json.meshes,[{primitives:[{indices:0,attributes:{POSITION:1,COLOR_0:2},mode:4,material:0}]}]);
  assert.deepEqual(json.nodes,[{mesh:0}]);
  assert.deepEqual(json.bufferViews.map(v=>[v.byteOffset,v.byteLength]),
    [[0,m.triangles*12],[m.triangles*12,m.vertices*12],[(m.triangles+m.vertices)*12,m.vertices*4]]);
  assert.equal(start+12*m.triangles+16*m.vertices,file.length);
  const f=new Uint32Array(file.buffer,file.byteOffset+start,m.triangles*3);
  const p=new Float32Array(file.buffer,file.byteOffset+start+f.byteLength,m.vertices*3);
  const positions=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){
    // [site Z, site Y, -site X], one rotation, no elevation correction.
    positions[i]=p[i+2];positions[i+1]=p[i+1];positions[i+2]=-p[i];
    assert(p[i+2]>model.cx && p[i+1]>=0);
  }
  assert(positions.every(v=>Number.isFinite(v) && Math.abs(v)<40));
  assert(f.every(i=>i<m.vertices));
  return {m,f,positions};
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
  let replaced=0;
  for(const [side,pin] of packets){
    const {m,f,positions}=transfer(dir,side,pin);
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
        same(water[j-a],j*16);
        same(edge[j-a],j*16+15);
      }
      for(let j=0;j<16;j++){
        same(start[j],a*16+j);
        same(finish[j],b*16+j);
      }
    }
    if(recordedBoundary){
      const raw=expand(recordedBoundary.rawVertexRuns), rim=expand(recordedBoundary.packetVertexRuns);
      assert.equal(raw.length,624);assert.equal(raw.length,rim.length);
      raw.forEach((id,i)=>assert.deepEqual(point(data.positions,id),point(positions,rim[i])));
    }
    for(const id of expand(rawGroundContactFaces)) {
      const source=point(data.indices,id);
      assert(source.every(v=>v>=model.land && v<model.original) && new Set(source).size===3);
      ground.add(id);
    }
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
  assert.equal(ground.size,187);
  // The packets identify intersections. Some old ground also hangs
  // entirely above a new walk. Withdraw competing historical triangles
  // across the same sector while both new slopes are in view.
  const bearing=(x,z)=>Math.atan2(z-model.cz,x-model.cx);
  const startAngle=bearing(base[0],base[2]);
  const endAngle=bearing(base[86*48],base[86*48+2]);
  for(let i=0;i<data.indices.length;i+=3){
    const a=data.indices[i];
    if(a<model.land || a>=model.original || a===data.indices[i+1])continue;
    const tri=point(data.indices,i/3);
    assert(tri.every(k=>k>=model.land && k<model.original));
    const x=k=>data.positions[k*3], z=k=>data.positions[k*3+2];
    if(!tri.some(k=>Math.hypot(x(k)-model.cx,z(k)-model.cz)<=model.extent))continue;
    if(tri.some(k=>{
      const t=bearing(x(k),z(k));
      return t>=endAngle && t<=startAngle;
    }))ground.add(i/3);
  }
  console.log(ground.size,'historical faces including 187 contacts');
  for(const id of [155977,159916,161470])assert(ground.has(id));
  assert.equal(replaced,2580);
  assert.equal(triangles.length,36421*3);
  assert(XYZ.length/3<65536);
  const header=[0x31524842,XYZ.length/3,triangles.length/3,replaced,ground.size];
  const parts=[new Uint32Array(header),new Uint32Array([...ground].sort((a,b)=>a-b)),
    new Float32Array(XYZ),new Uint8Array(color),new Uint16Array(triangles)];
  parts.push(exposure(parts[2],parts[4],data));
  const bytes=Buffer.concat(parts.map(a=>Buffer.from(a.buffer)));
  assert.equal(bytes.toString('ascii',0,4),'BHR1');
  return bytes;
}
if(require.main===module) {
  const [dir,target]=process.argv.slice(2);
  if(!dir || !target)throw Error('Use node tools/build-rim.cjs INPUT_DIRECTORY NEW_FILE');
  assemble(dir).then(bytes=>{
    writeFileSync(target,bytes,{flag:'wx'});
    console.log('BHR1',bytes.readUInt32LE(4),'vertices,',bytes.readUInt32LE(8),'faces,',bytes.length,'bytes');
    console.log(hash(bytes));
  });
}
module.exports={assemble};

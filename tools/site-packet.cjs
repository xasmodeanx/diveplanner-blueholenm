'use strict';
// BH-025. Read pinned public geometry offline. Only numeric positions,
// triangles and the descriptor are used. Never import a scene or resolve
// links, images or materials from a transfer.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const model=require('../explore/model.js');

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function descriptor(dir,name,pin){
  const bytes=readFileSync(join(dir,name+'.json'));
  assert.equal(hash(bytes),pin);
  return JSON.parse(bytes);
}

function transfer(dir,name,pin){
  const m=descriptor(dir,name,pin);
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
  assert(f.every(i=>i<m.vertices));
  assert(p.every(Number.isFinite));
  return {m,f,p,positions:display(p)};
}

// [site Z, site Y, -site X], one rotation, no elevation correction.
function display(p){
  const positions=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=3){
    positions[i]=p[i+2];positions[i+1]=p[i+1];positions[i+2]=-p[i];
  }
  return positions;
}
module.exports={hash,descriptor,transfer,display};

'use strict';
// BH-008, BH-025. Check the final distributed file and shared bank, including
// edges split for color. Ground and building groups are in display metres.
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const grounds=require('../explore/grounds.js');
const bank=require('../explore/rim.js');
const model=require('../explore/model.js');
const {read}=require('../tools/wall-coverage.cjs');
const load=file=>Uint8Array.from(readFileSync(require.resolve('../explore/'+file)));
const bytes=load('grounds.bin');
test('BH-008 · incompatible or damaged grounds stay out of the model',async()=>{
  assert.equal(bank.ref.digest,grounds.rim);
  await assert.rejects(grounds.decode(bytes.subarray(0,bytes.length-1)),/Incompatible/);
  const wrong=bytes.slice();
  wrong[150]^=1;
  await assert.rejects(grounds.decode(wrong),/revision/);
});
test('BH-025 · every shared perimeter edge meets the spring once on either side',async()=>{
  function border({positions:p,indices:f,ends}){
    const key=[];
    for(let i=0;i<p.length;i+=3){
      if(Math.abs(Math.hypot(p[i]-model.cx,p[i+2]-model.cz)-model.extent)<.0001)
        key[i/3]=p.slice(i,i+3).join();
    }
    const edges=[];
    const end=ends?3*ends[0]:f.length;
    for(let i=0;i<end;i+=3)for(let j=0;j<3;j++){
      const a=key[f[i+j]],b=key[f[i+(j+1)%3]];
      if(a && b)edges.push([a,b].sort().join('/'));
    }
    assert.equal(edges.length,192);
    assert.equal(new Set(edges).size,192);
    return edges.sort();
  }
  const campus=await grounds.decode(bytes);
  assert.deepEqual(border(campus),border(await bank.decode(load('rim.bin'),model,await read())));
  assert.equal(campus.trees.length,342*5);
  const {indices:f,colors:c}=campus;
  for(let i=0;i<f.length;i+=3){
    const k=c[4*f[i]+3];
    assert.equal(k,c[4*f[i+1]+3]);
    assert.equal(k,c[4*f[i+2]+3]);
    assert(i<19493*3?k<=20:k>20 && k<=26);
  }
});

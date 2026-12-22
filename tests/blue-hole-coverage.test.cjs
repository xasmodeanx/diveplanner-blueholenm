'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {cx, cz, section} = require('../explore/model.js');
const {cols, trace, tally, read, compare} = require('../tools/wall-coverage.cjs');

function plane(turn = 0) {
  return {
    positions:[[1,0,-1],[1,0,1],[1,-1,1],[1,-1,-1]].flatMap(([x,y,z]) =>
      turn ? [cx-x,y,cz-z] : [cx+x,y,cz+z]),
    indices:[0,1,2,0,2,3]
  };
}
test('BH-005 · the two seams and a diagonal give a quarter turn at every depth', () => {
  for (const turn of [0,1]) {
    const patch = plane(turn);
    const mask = trace(patch);
    assert.equal(tally(mask,0,1),10 * cols / 4);
    assert.equal(tally(mask,1,26),0);
    assert.equal(mask[0], 1 - turn);
    assert.equal(mask[cols / 2], turn);
    assert.deepEqual(trace({...patch, indices:patch.indices.concat(patch.indices).reverse()}),mask);
  }
});
test('BH-005 · no wall credit for flat sheets, equipment or land', () => {
  const patch = plane();
  const flat = patch.positions.map((v,i) => i % 3 === 1 ? -.05 : v);
  assert.equal(tally(trace({...patch, positions:flat}),0,26),0);
  for (const first of [97118, require('../explore/model.js').terrain]) {
    const positions = new Float32Array(first * 3 + patch.positions.length);
    positions.set(patch.positions, first * 3);
    assert.equal(tally(trace({positions, indices:patch.indices.map(i => i + first)}),0,26),0);
  }
});

test('BH-018 · only newly filmed rock increases the corrected baseline', async () => {
  const bands = compare(await read());
  assert.deepEqual(bands.map(row => row.first), [806,5094,2371,8835,8848,22]);
  assert.deepEqual(bands.map(row => row.added), [679,4749,6004,3078,712,47]);
  for (const {first,current,added,total} of bands) {
    assert.equal(first + added,current);
    assert(current > first && current < total);
  }
});

test('BH-022 only the exterior rock adds samples in the new deep band', async () => {
  const data=await read();
  const old=trace(data,265389), apron=trace(data,265861), rubble=trace(data,281923), now=trace(data);
  assert.deepEqual(apron.subarray(0,260*cols),old.subarray(0,260*cols));
  assert.deepEqual(rubble.subarray(0,260*cols),old.subarray(0,260*cols));
  assert.deepEqual(rubble.subarray(260*cols),now.subarray(260*cols));
  assert.equal(tally(old,26,28),22);
  assert.equal(tally(apron,26,28),37);
  assert.equal(tally(now,26,28),69);
  assert.equal(tally(trace(data,284645),0,26)-tally(old,0,26),108);
  assert.deepEqual(now,trace(data,data.indices.length/3));
});

test('BH-018 far wall is new rock, with no double count of the earlier projection', async () => {
  const data=await read(), prior=trace(data,284645), all=trace(data,315150);
  const part=(first,end)=>trace({...data,indices:data.indices.subarray(first*3,end*3)});
  const wall=part(284645,307060), opposite=part(307060,309955), reverse=part(309955,315150);
  const bounds=[0,5,10,15,20,26,28];
  assert.deepEqual(bounds.slice(1).map((hi,i)=>tally(wall,bounds[i],hi)),[118,2483,3023,865,0,0]);
  assert.deepEqual(bounds.slice(1).map((hi,i)=>tally(opposite,bounds[i],hi)),[0,0,377,425,0,0]);
  assert.deepEqual(bounds.slice(1).map((hi,i)=>tally(reverse,bounds[i],hi)),[148,577,372,611,157,0]);
  assert.equal(tally(prior,0,26),28437);
  assert.equal(tally(all,0,26),37593);
  for(let i=0;i<all.length;i++){
    const count=prior[i]+wall[i]+opposite[i]+reverse[i];
    assert(count<=1,'No shared sample directions at this resolution');
    assert.equal(all[i],count);
  }
});

test('BH-018 and BH-022 rubble narrows the gaps without joining or counting the metal', async()=>{
  const {gap}=require('../tools/floor-gaps.cjs');
  const data=await read(), result=gap(data);
  assert.equal(result.groups,33);
  assert(result.metres>.1179 && result.metres<.1181);
  assert.equal(gap(data,.117).metres,null);
  const positions=data.positions.slice();
  for(let i=166999;i<177797;i++) positions[3*i]+=4;
  assert.equal(gap({...data,positions}).metres,null);
});

test('BH-018 · the slab adds 155 directions alongside 18 already occupied', async () => {
  const data=await read(), old=trace(data,315150);
  const slab=trace({...data,indices:data.indices.subarray(315150*3,319485*3)});
  const current=trace(data,319485);
  assert.equal(tally(slab,20,26),173);
  assert.equal(tally(slab,0,28),173);
  assert.equal(tally(current,0,26),37748);
  assert.equal(tally(current,0,26)-tally(old,0,26),155);
  let repeated=0;
  for(let i=0;i<current.length;i++){
    assert.equal(current[i],old[i]|slab[i]);
    if(old[i]&&slab[i])repeated++;
  }
  assert.equal(repeated,18);
});

test('BH-018 · a direction counts only once across separate walls and earlier rubble',async()=>{
  const data=await read();
  let previous=trace(data,319485);
  for(const [a,b,extra,repeated,segments] of [
    [319485,333349,1622,0,29],[333349,342706,1075,0,0],[342706,363828,164,103,82],
    [363828,368324,31,34,0],[368324,371971,299,0,0],[371971,373138,105,0,0],[373138,373810,60,0,0],
    [373810,380475,47,0,0],[380475,382876,25,0,0]
  ]) {
    const part={positions:data.positions,indices:data.indices.subarray(3*a,3*b)};
    const mask=trace(part),next=trace(data,b);
    assert.equal(section(part).length,segments*6);
    assert.equal(tally(mask,0,26),extra+repeated);
    assert.equal(tally(next,0,26)-tally(previous,0,26),extra);
    for(let i=0;i<next.length;i++)assert.equal(next[i],mask[i]|previous[i]);
    previous=next;
  }
  assert.equal(tally(previous,0,26),41176);
});

test('BH-005 · keep the published baseline when discarding unsupported foreground',async()=>{
  const [full,view]=await Promise.all([read({rawSurvey:true}),read()]);
  // Recover the public Edition 14 sample grid independently of build-model.
  // GLB axes are site XYZ. Display axes are Z, Y, −X.
  const {Matrix4,Vector3}=require('../vendor/three.min.js');
  const inverse=new Matrix4().set(
    .940090,.008931,-.128555,2.229182,
    -.010052,.948798,-.007588,-.003281,
    .128473,.008879,.940102,-.929940,
    0,0,0,1).invert();
  const positions=full.positions.slice();
  for(const [a,b] of [[105214,124081],[135874,138298],[151688,152990]]) {
    for (let j=3*a;j<3*b;j+=3) {
      const q=new Vector3(-positions[j+2],positions[j+1],positions[j]).applyMatrix4(inverse);
      positions.set([q.z,q.y,-q.x],j);
    }
  }
  // The original slice runs exactly through vertices 137919 and
  // 137920 in face 219679. A float round trip nudges only the first
  // by one ULP below the boundary and loses ray 432 at 7.75 metres.
  const y=137919*3+1;
  assert(Math.abs(positions[y]+7.75)<5e-7);
  positions[y]=-7.75;
  const published=trace({...full,positions},371971);
  const before=trace(full,371971), retained=trace(view,371971), after=trace(view);
  assert.equal(tally(published,0,26),41639);
  assert.equal(tally(published.map((n,i)=>n&&!before[i]?1:0),0,26),1723);
  assert.equal(tally(before.map((n,i)=>n&&!published[i]?1:0),0,26),1089);
  assert.equal(tally(before,0,26),41005);
  assert.equal(tally(retained,0,26),40939);
  assert.equal(tally(after,0,26),41176);
  const lost=before.map((v,i)=>v&&!after[i]?1:0), added=after.map((v,i)=>v&&!before[i]?1:0);
  assert.equal(tally(lost,0,28),66);
  assert.equal(tally(lost,0,10),33);
  assert.equal(tally(lost,20,26),33);
  assert.equal(tally(added,0,28),237);
  assert(before.every((v,i)=>!retained[i]||v));
});

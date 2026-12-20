// BH-005 · BH-011. Check the one published mesh independently of the renderer.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const model = require('../explore/model.js');
const frames = require('../explore/terrain.js').rim;
const path = require('node:path');
const file = readFileSync(path.join(__dirname,'../explore/blue-hole.glb'));
const raw = file.buffer.slice(file.byteOffset,file.byteOffset + file.length);
const parsed = model.decode(raw);
const header = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
const start = 28+file.readUInt32LE(12);
const world = new Float32Array(raw,start+header.bufferViews[1].byteOffset,3*model.vertices);
const close = (x,y,tolerance=1e-5) => assert(Math.abs(x-y) < tolerance,`${x} vs ${y}`);

test('BH-011 one scene, one mesh, one primitive, embedded numeric attributes only', async () => {
  const {indices,positions,colors} = await parsed;
  assert.equal(file.toString('ascii',0,4),'glTF');
  assert.equal(file.readUInt32LE(4),2);
  assert.equal(file.readUInt32LE(8),file.length);
  assert.equal(file.toString('ascii',16,20),'JSON');
  assert.equal(file.toString('ascii',start-4,start),'BIN\0');
  assert.deepEqual(Object.keys(header).sort(),
    ['accessors','asset','bufferViews','buffers','materials','meshes','nodes','scene','scenes']);
  assert.equal(header.scene,0);
  assert.deepEqual(header.scenes,[{nodes:[0]}]);
  assert.deepEqual(header.nodes,[{mesh:0}]);
  assert.deepEqual(header.meshes,[{primitives:[{attributes:{POSITION:1,COLOR_0:2},indices:0,mode:4,material:0}]}]);
  assert.deepEqual(header.buffers,[{byteLength:raw.byteLength-start}]);
  assert.deepEqual(header.accessors.map(a=>[a.bufferView,a.componentType,a.type,a.count]),
    [[0,5125,'SCALAR',631770],[1,5126,'VEC3',130594],[2,5121,'VEC4',130594]]);
  assert.equal(header.accessors[2].normalized,true);
  assert.equal(colors.length,4*130594);
  for(let i=3;i<colors.length;i+=4) assert.equal(colors[i],255);
  assert(indices instanceof Uint32Array);
  assert.equal(new Set(indices).size,130594);
  assert(positions.every(Number.isFinite));
  assert.equal(header.bufferViews[2].byteOffset + colors.length + start,raw.byteLength);
});

test('BH-011 joined exports preserve every source position, winding and recorded color', async () => {
  const {indices,colors} = await parsed;
  // Independently computed from XYZ, local triangle indices and RGBA of each exchange file.
  for (const [v,n,f,nf,sha] of [
    [0,100422,0,162175,'297582478ce5d701d21d6e34510fff4bf9b4a5586a6ffe4859359d773082dcdd'],
    [100422,4792,162175,7553,'72fb2513edc20af47a3493a7b1ce8b62505b338732dbe8fb5d2b8f9dc84c31bd'],
    [105214,18867,169728,30540,'4d2550f7e5ab21cdbcd7987eb2e0d408ddfc9648811352cd17923a4e56d96ca0'],
    [124081,6513,200268,10322,'2fffb5801175c01a22ac45dddaf8abcf41b0dcfdc94c5461117c5c9834aad4d7']
  ]) {
    const local = indices.slice(3*f,3*(f+nf)).map(i => i-v);
    assert(local.every(i => i<n));
    const digest = createHash('sha256').update(world.subarray(3*v,3*(v+n))).update(local)
      .update(colors.subarray(4*v,4*(v+n))).digest('hex');
    assert.equal(digest,sha);
  }
});

test('BH-005 verify all eight constituent transforms against the independent review transfers', async () => {
  const {indices} = await parsed;
  let offset=0, tri=0;
  for (const [name,key] of [['floor'],['rising-rock'],['cross-wall'],['upper-wall'],
    ['entry-rim','masonry'],['exit-rim','outcrop'],['steps','steps'],['land']]) {
    const source = require('../explore/'+name+'.json');
    const p = source.positions;
    for (const i of source.indices) assert.equal(indices[tri++],i+offset);
    for(let j=0;j<p.length;j+=3) {
      const [x,y,z] = p.slice(j,j+3);
      let expected;
      if (key) {
        const {M,T} = frames[key];
        expected = M.map(([a,b,c],i) => (a*x+b*y+c*z+T[i])*2.4+(i===1?1.2:0));
      } else if(name==='land') {
        const east=x-.33, north=8.99-z, a=.98811789, b=.15369789;
        expected = [-a*east+b*north,y-1.564,b*east+a*north];
      } else {
        expected = [-Math.sqrt(3)*x-z+2.2, 2*y-22.4, x-Math.sqrt(3)*z+14.4];
      }
      expected.forEach((v,i)=>close(world[3*offset+j+i],v,name==='land' ? .000003 : .0014));
    }
    offset += p.length/3;
  }
  assert.equal(offset,100422);
  assert.equal(tri,162175*3);
});

test('BH-011 reject changed, truncated, padded and corrupt GLBs', async () => {
  const copy = raw.slice(0);
  new Uint8Array(copy)[copy.byteLength-17] ^= 1;
  for (const invalid of [copy,raw.slice(0,-1),new ArrayBuffer(raw.byteLength+1)])
    await assert.rejects(model.decode(invalid));
});

test('BH-004 central cut stops at the measured edges and the display boundary', async () => {
  const data = await parsed;
  const segments = model.section(data,model.extent);
  assert.equal(segments.length,1229*6);
  assert.equal(model.section(data).length,1285*6);
  for (let i=0;i<segments.length;i+=3) {
    assert.equal(segments[i],model.cx);
    assert(Math.abs(segments[i+2]-model.cz)<=model.extent+1e-6);
  }
  const x=model.cx;
  const two = {positions:[x-1,3,2,x+1,5,2,x-1,3,6, x-1,8,8,x+1,8,8,x+1,10,10],
    indices:[0,1,2,3,4,5]};
  assert.deepEqual(model.section(two), [x,4,2,x,4,4,x,9,9,x,8,8]);
});

test('BH-011 displayed coordinates keep metre lengths on every axis and a visible floor focus', async () => {
  const {positions:p} = await parsed;
  for(let j=0;j<p.length;j+=3) {
    close(p[j],world[j+2]);
    close(p[j+1],world[j+1]);
    close(p[j+2],-world[j]);
  }
  close(model.cx,11.17482076592508);
  close(model.cz,-3.6635826265091853);
  const [x,y,z]=model.lowPoint(p);
  assert(x<model.cx && y< -25.87);
  const i=p.findIndex((value,i)=>i%3===0 && value===x && p[i+1]===y && p[i+2]===z);
  assert(i>=0 && model.underwater(i/3));
});

test('BH-005 illustration is separate, starts at the opening and never edits the measured surface', async () => {
  const data = await parsed;
  const copy = data.positions.slice();
  const guide = model.guide(data.positions);
  const fill = model.surround(data.positions,guide.profile);
  assert.deepEqual(data.positions,copy);
  assert.equal(createHash('sha256').update(new Uint8Array(raw)).digest('hex'),model.digest);
  for(const layer of [guide,fill]) {
    assert(layer.positions.every(Number.isFinite));
    assert(layer.indices.every(v=>Number.isInteger(v) && v>=0 && v<layer.positions.length/3));
  }
  for (const [x,y] of guide.profile) {
    close(x,model.cx);
    assert(y<.001 && y> -27);
  }
  close(guide.profile[0][1],0);
  close(guide.profile.at(-1)[1],0);
  // A folded radial strip at the recessed entry once covered part of the stairs.
  for(let i=0;i<fill.indices.length;i+=3) {
    const [a,b,c] = fill.indices.slice(i,i+3).map(j=>fill.positions.slice(3*j,3*j+3));
    assert((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])>0);
  }
});

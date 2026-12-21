// BH-005 · BH-009 · BH-011. Check the one published mesh independently of the renderer.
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
  assert.equal(header.asset.extras.terrainVertices,231363);
  assert.equal(header.asset.extras.terrainTriangles,371971);
  assert.match(header.asset.extras.equipment,/Estimated/);
  assert.deepEqual(header.scenes,[{nodes:[0]}]);
  assert.deepEqual(header.nodes,[{mesh:0}]);
  assert.deepEqual(header.meshes,[{primitives:[{attributes:{POSITION:1,COLOR_0:2},indices:0,mode:4,material:0}]}]);
  assert.deepEqual(header.buffers,[{byteLength:raw.byteLength-start}]);
  assert.deepEqual(header.accessors.map(a=>[a.bufferView,a.componentType,a.type,a.count]),
    [[0,5125,'SCALAR',1120971],[1,5126,'VEC3',232246],[2,5121,'VEC4',232246]]);
  assert.equal(header.accessors[2].normalized,true);
  assert.equal(colors.length,4*232246);
  for(let i=3;i<colors.length;i+=4) assert.equal(colors[i],255);
  assert(indices instanceof Uint32Array);
  assert.equal(new Set(indices).size,232246);
  assert(positions.every(Number.isFinite));
  assert.equal(header.bufferViews[2].byteOffset + colors.length + start,raw.byteLength);
});

test('BH-011 joined exports preserve registered source position, winding and recorded color', async () => {
  const {indices,colors} = await parsed;
  // Independently computed from XYZ, local triangle indices and RGBA of each exchange file.
  for (const [v,n,f,nf,sha] of [
    [0,100422,0,162175,'297582478ce5d701d21d6e34510fff4bf9b4a5586a6ffe4859359d773082dcdd'],
    [100422,4792,162175,7553,'72fb2513edc20af47a3493a7b1ce8b62505b338732dbe8fb5d2b8f9dc84c31bd'],
    [105214,18867,169728,30540,'00f9665442b174662ca708cc288a12077dfeff091c40c9c15b5b115ca8bd29d8'],
    [124081,6513,200268,10322,'2fffb5801175c01a22ac45dddaf8abcf41b0dcfdc94c5461117c5c9834aad4d7'],
    [130594,3570,210590,5237,'ae370ba91f94d0900e7efee31e9ae047e22da5e1b121f698f790c1101b26d8b5'],
    [134164,1710,215827,2418,'a741d609ecf892d1e6bdba0eacd92c42f4a81a443ce21236e83f5c1463db85c1'],
    [135874,2424,218245,3302,'d99467fe6449b110082beeb4469cb8e4a93d257b6c0e2ab41ca460154b675724'],
    [138298,10825,221547,15961,'0484d1337cb2e024b4f140c54dad5567aa1289aceac0e0d0ed8bdf06c28b0ffc'],
    [149123,2565,237508,3607,'7550911de77b7503eb536353c277d0cbc0210f6cb23a79844888c78682b73735'],
    [151688,3723,241115,5837,'3f0a69d9767175e05794fbdf569d39ea568a2d65a512d9a89338e306c1abe1fd'],
    [155411,11078,246952,18325,'f8741f4e4225f8d5d7155e1cc7d3c177214d76a86e84897ab0ac066c43010e6b'],
    [166489,88,265277,112,'64c1cd1644ead4be6a8ec0b37b12fdd21af02d1ba9b40311fc1de6df4bdda034'],
    [166577,422,265389,472,'78577a12c86b0f6b85a1baf108b13e0f2fa205c7b72aba06a41631510487ee26'],
    [166999,10798,265861,16062,'7546d0763a2c95daf036f8b6c901e6b9b1faabf9fdf682bd87089552b048f4ad'],
    [177797,1005,281923,1357,'f2eba7d9d2e45854403601da0ad0a19015d018faf4db8a6c1a695bd2dae5f28c'],
    [178802,905,283280,1298,'b113b4b351faf6b5c46259fe99f8fbc80ddafb3bc1f571d82a5ad524f31fc361'],
    [179707,54,284578,67,'af04488365445350f22731a7212c314dcf19cc491d3ca884aa102af4251c5e23'],
    [179761,12568,284645,22415,'9da2fd234cca21f2a814943040147ccf2844937fb676bcaa2f7a2888ba45f640'],
    [192329,1768,307060,2895,'ce2e68bf0591d12cb4e0417d6ce6819e4ca943c93d527080113bfcaa7a9622b7'],
    [194097,3354,309955,5195,'914d909b6e3dd0c9a1d12de1de52e316be3848f22d4f3b99d6c85ef54513f2a5'],
    [197451,3055,315150,4335,'3614e7022a0ccc6b7590680a037987307c4021f69deae319699163c7cdf14da7'],
    [200506,8408,319485,13864,'e321d33262f20cef4120578a297f1c8f8d6a03acd4037791b4c249ab1318a471'],
    [208914,5311,333349,9357,'6fd3594b85ae9a322e4c442483f18172b30c98e8336c2b9bf7025137b809d280'],
    [214225,11963,342706,21122,'88f8e89bfff38196c3f31eab86059cb2d80c40e71a6b2a0add0ae2ee842998b2'],
    [226188,2889,363828,4496,'15e76308e2f29da12220112c1e7650a28d2167653504116e538037c88300e6e7'],
    [229077,2286,368324,3647,'015c3f6b32f2bc476026a5d94b946f302128db5227ab996539bb4de4a6e092e5'],
    [232147,80,373507,120,'562195599b103d4a44b3d2780984c01efaf19d77592102b1b182ae761978d9ee'],
    [232227,8,373627,12,'98d728717f3a2fad062c15ea67e2d10d0b4aa8898f77ee78e9db457a09180359'],
    [232235,11,373639,18,'aa9b1587a4a314441d37370e93bfc7a7d7f56d4e14c0d8d818a0b492b80693a5']
  ]) {
    const local = indices.slice(3*f,3*(f+nf)).map(i => i-v);
    assert(local.every(i => i<n));
    const digest = createHash('sha256').update(world.subarray(3*v,3*(v+n))).update(local)
      .update(colors.subarray(4*v,4*(v+n))).digest('hex');
    assert.equal(digest,sha);
  }
});

test('BH-018 the cut misses the marked wall and crosses the reverse side', async () => {
  const {positions,indices}=await parsed;
  const point=model.wallPoint(positions);
  const start=model.wallStart, end=model.wallEnd;
  assert.equal(end-start,17690);
  assert.equal(model.reverseStart,194097);
  assert.equal(start,179761);
  assert.equal(end,197451);
  let left=Infinity;
  const coords=new Set();
  for (let i=start;i<end;i++) {
    if(i<model.reverseStart) left=Math.min(left,positions[3*i]-model.cx);
    coords.add(positions.subarray(3*i,3*i+3).join(','));
    assert(model.underwater(i));
  }
  assert(left>.204 && left<.205);
  assert.equal(coords.size,17672); // split fans share positions at point contacts
  const f=indices.subarray(298992*3,298993*3);
  assert.deepEqual([...f],[186255,186329,186256]);
  for (let i=0;i<3;i++) {
    const expected=Array.from(f,j=>positions[3*j+i]).reduce((a,b)=>a+b,0)/3;
    close(point[i],expected,1e-6);
  }
  const reverse={positions,indices:indices.subarray(309955*3,315150*3)};
  assert.equal(model.section(reverse).length,77*6);
  const edges=new Map();
  for(let i=3*284645;i<3*315150;i+=3) {
    for(let j=i;j<i+3;j++) {
      const a=indices[j],b=indices[j===i+2 ? i : j+1];
      assert(a>=start && a<end);
      const id=Math.min(a,b)*end+Math.max(a,b);
      edges.set(id,1+(edges.get(id)||0));
    }
  }
  assert([...edges.values()].every(v=>v<=2));
  assert([...edges.values()].some(v=>v===1));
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
  assert.equal(segments.length,1598*6);
  let submerged=0;
  for(let i=0;i<segments.length;i+=6)if(segments[i+1]<0&&segments[i+4]<0)submerged++;
  assert.equal(submerged,1553);
  assert.equal(model.section(data).length,1654*6);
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

test('BH-004 the hatched section follows every refined edge on the cutting plane',async()=>{
  const {positions}=await parsed;
  const {ShapeUtils,Vector2}=require('../vendor/three.min.js');
  const {positions:p,indices:f,profile}=model.guide(positions);
  // Collect the actual edges on the two meridians, independent of the
  // angular ordering. Missing a midpoint left a 20 cm step on the plate.
  const points=new Map(), edges=new Set();
  const key=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b);
  for(let k=0;k<f.length;k+=3) {
    const crossing=f.slice(k,k+3).filter(i=>Math.abs(p[3*i]-model.cx)<1e-6);
    for(const i of crossing) points.set([p[3*i+1],p[3*i+2]].join(','),i);
    if(crossing.length===2) edges.add(key(...crossing));
    assert(crossing.length<3);
  }
  assert.equal(profile.length-1,278);
  const ids=profile.map(([,y,z])=>points.get([y,z].join(',')));
  assert(points.size>73 && !ids.includes(undefined));
  assert.equal(ids.length,points.size);
  for(let i=1;i<ids.length;i++) assert(edges.delete(key(ids[i-1],ids[i])));
  assert.equal(edges.size,0);
  const {border}=model.surround(positions,profile);
  assert.equal(ShapeUtils.triangulateShape(border.map(([,y,z])=>new Vector2(z,y)),[]).length,border.length-2);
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

// BH-009. The second estimate lies beyond the middle of the opening. Never move it
// to make it visible in the section. The first frame crosses the cut without a cap.
test('BH-009 two open training frames and their floats use nominal depths in fresh water and preserve the filmed sides of the cut', async () => {
  const {positions,indices,colors} = await parsed;
  assert.equal(model.terrain,231363);
  assert.equal(model.terrainFaces,371971);
  assert(indices.subarray(0,371971*3).every(i=>i<231363));
  assert(indices.subarray(371971*3).every(i=>i>=231363));
  const point = i=>Array.from(world.subarray(i*3,i*3+3));
  const average = (start,count) => {
    const xyz=[0,0,0];
    for(let i=start;i<start+count;i++) point(i).forEach((v,k)=>xyz[k]+=v/count);
    return xyz;
  };
  const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
  const {rims,ties}=model.equipment(positions);
  assert.equal(rims.length,48);
  assert.equal(ties.length,48);
  const oriented=([x,y,z])=>[z,y,-x];
  for (const [number,x,y,z,degrees] of [[0,-1.19,-20*.3048,11.05,42],[1,5.68,-25*.3048,18.71,18]]) {
    const start=231363+number*392;
    const corners=Array.from({length:4},(_,i)=>average(start+12*i,12));
    close(dist([x,y,z], average(start,48)),0);
    const a=corners[1].map((v,i)=>v-corners[0][i]);
    close(Math.atan2(a[0],a[2])*180/Math.PI,degrees,.0001);
    let kept=0;
    for (const [i,c] of corners.entries()) {
      close(dist(c,corners[(i+1)%4]),2);
      close(dist(c,corners[(i+2)%4]),Math.sqrt(8));
      const first=start+48+i*86;
      const buoy=average(first,86);
      close(dist(buoy,[c[0],.035,c[2]]),0);
      for(let j=first;j<first+86;j++) {
        close(dist(buoy,point(j)),.21);
        assert.deepEqual(Array.from(colors.slice(4*j,4*j+3)),number ? [251,250,236] : [250,47,39]);
      }
      const a=6*(number*4+i);
      close(dist(rims.slice(a,a+3),oriented(c)),0);
      close(dist(rims.slice(a+3,a+6),oriented(corners[(i+1)%4])),0);
      close(dist(ties.slice(a,a+3),oriented(c)),0);
      close(dist(ties.slice(a+3,a+6),oriented(buoy)),0);
      if (c[2] <= model.cx) kept++;
    }
    assert.equal(kept,number ? 0 : 3);
    const local=indices.subarray(3*(371971+768*number),3*(371971+768*(number+1)));
    assert(local.every(i=>i>=start && i<start+392 && !model.underwater(i)));
    // The first 96 faces form only the rim, with no triangles across the middle.
    let crossings=0;
    for(let j=0;j<96*3;j+=3) {
      const tri=Array.from(local.slice(j,j+3));
      assert(tri.every(i=>i<start+48));
      const rings=tri.map(i=>Math.floor((i-start)/12));
      assert.equal(new Set(rings).size,2);
      assert(rings.every(i=>!rings.includes((i+2)%4)));
      if(new Set(tri.map(i=>positions[3*i]<=model.cx)).size===2) crossings++;
    }
    assert.equal(crossings,number ? 0 : 48);
  }
});

test('BH-009 estimated training equipment never seeds rock, gold intersections or deepest focus', async () => {
  const site = await parsed;
  const positions = site.positions.slice();
  for (let i=3*231363;i<positions.length;i+=3) {
    positions[i] = model.cx + (i%2 ? -1 : 1);
    positions[i+1] = -39;
    positions[i+2] = model.cz;
  }
  assert.deepEqual(model.lowPoint(positions),model.lowPoint(site.positions));
  assert.deepEqual(model.guide(positions),model.guide(site.positions));
  assert.deepEqual(model.section({positions,indices:site.indices}),model.section(site));
});

test('BH-011 projecting lip keeps its edge, regional estimate rejoins the recomputed wall by row four', async () => {
  const {positions} = await parsed;
  const {positions:surface} = model.guide(positions);
  const range = (column,row,p=surface) => {
    const k = (row*96+column)*3;
    return Math.hypot(p[k]-model.cx, p[k+2]-model.cz);
  };
  const before=positions.slice();
  for(let i=model.wallStart;i<model.wallEnd;i++) before.set([model.cx,5,model.cz],3*i);
  const old=model.guide(before).positions;
  for(const [i,j,d] of [[7,4,14.59],[8,4,14.83],[5,1,13.22],[11,1,14.40]]) {
    assert(Math.abs(range(i,j,old)-d)<.01);
  }
  // The lip survey still determines the two top rows. Row four and
  // the adjacent columns now incorporate wall observations at depth.
  for (const [i,top,rock,deep] of [[7,11.41,14.83,14.0554], [8,11.98,14.97,14.1565]]) {
    assert(Math.abs(range(i,0)-top)<.01);
    assert(Math.abs(range(i,1)-rock)<.01);
    assert(Math.abs(range(i,4)-deep)<.01);
    for (let row=0;row<5;row++) {
      const k=(row*96+i)*3;
      assert(surface[k+1] > surface[k+96*3+1]);
    }
  }
  assert(Math.abs(range(5,1)-13.149)<.01);
  assert(Math.abs(range(11,1)-14.181)<.01);
  close(model.cx,11.17482076592508);
  close(model.cz,-3.6635826265091853);
});

// BH-010 · Preview input contract, independent of WebGL.
const test = require('node:test');
const assert = require('node:assert/strict');
const read = require('../explore/terrain.js');
const triangle = {positions:[0,0,0, 1,0,0, 0,2,1],indices:[0,1,2],colors:Array(9).fill(100)};
test('BH-010 preserves aspect, displacements and corners', () => {
  const {positions,indices,width} = read(triangle);
  assert.equal(width,1);
  assert.deepEqual([...positions],[-.5,-1,-.5, .5,-1,-.5, -.5,1,.5]);
  assert.deepEqual([...indices],[0,1,2]);
});
test('BH-010 rejects damaged, mismatched and unexpected data before display', () => {
  for (const invalid of [{indices:[0,1,3]}, {indices:[0,1,0]}, {indices:[1,2]},
    {indices:[0,1,1.5]}, {positions:Array(9).fill(Infinity)}, {positions:[0,0]},
    {positions:Array(9).fill(0)}, {indices:[0,1,65538]}, {colors:[]},{colors:Array(9).fill(256)},{metadata:'unexpected'}])
    assert.throws(() => read({...triangle,...invalid}));
});
test('BH-010 verified exports preserve their own topology', () => {
  for (const [name,points,faces] of [['rock-ledges',10269,17830],['rock-slope',11587,20575],['morning-wall',7123,12025],
    ['exit-rim',1949,3295],['entry-rim',1482,2532],['steps',22,20],['land',3304,6246],['floor',24595,42963]]) {
    const parsed = read(require('../explore/' + name + '.json'));
    assert.equal(parsed.positions.length,3*points);
    assert.equal(parsed.indices.length,3*faces);
    assert.equal(new Set(parsed.indices).size, points);
  }
});

test('BH-005 historical grid metres survive recentering, including height', () => {
  const {positions:p, scale, center} = read({...triangle,positions:[0,0,0,3,12,-4,1,2,0]});
  assert(Math.abs(Math.hypot(p[3]-p[0],p[4]-p[1],p[5]-p[2])/scale - 13)<.00001);
  assert(p[4]>p[1] && p[5]<p[2]);
  assert.deepEqual(center,[1.5,6,-2]);
  const land = require('../explore/land.json');
  const display = read(land);
  land.positions.forEach((n,i) => {
    assert(Math.abs(display.positions[i]/display.scale + display.center[i%3] - n)<.00001);
    if (i%3===1) assert(n>=1.70 && n<=8.10);
  });
  for (let i=0; i<land.indices.length; i+=3) {
    const [a,b,c] = land.indices.slice(i,i+3).map(v=>land.positions.slice(3*v,3*v+3));
    for (const [u,v] of [[a,b],[b,c],[c,a]]) {
      assert(Math.hypot(u[0]-v[0],u[2]-v[2]) <= 2.20001);
      assert(Math.abs(u[1]-v[1]) <= 1.40001);
      assert(Math.hypot(u[0],u[2]) > 8.5);
    }
  }
});

test('BH-005 land contours interpolate within faces and stop at gaps', () => {
  const p=[0,1.7,0, 2,2.3,0, 0,1.7,2, 4,1.7,0];
  assert.deepEqual(read.contours(p,[0,1,2],1,0),[1,2,0,1,2,1]);
  assert.deepEqual(read.contours(p,[0,2,3],1,0),[]);
  assert.deepEqual(read.contours([0,2,0, 2,2.3,0, 0,2.3,2],[0,1,2],1,0),[]);
  const d=read(require('../explore/land.json'));
  const lines=read.contours(d.positions,d.indices,d.scale,d.center[1]);
  assert(lines.length>0 && lines.length%6===0);
  for (let i=1; i<lines.length; i+=3) {
    const metres=lines[i]/d.scale + d.center[1];
    assert(Math.abs(metres-Math.round(metres)) < .00001);
  }
});

test('BH-010 sparse samples have no faces and a section can be empty', () => {
  const data={positions:[-1,0,0,0,0,0,1,0,0]};
  const points=read(data,'points');
  assert.equal(points.indices,undefined);
  assert.deepEqual(read.band(points.positions,0,.4),[1]);
  assert.deepEqual(read.band(points.positions,.5,.5),[1,2]);
  assert.deepEqual(read.band(points.positions,.5,.49),[]);
  for (const bad of [triangle,{...data,positions:[0,0,Infinity,...data.positions.slice(3)]},
    {...data,colors:Array(9).fill(200)},{...data,indices:[]}])
    assert.throws(()=>read(bad,'points'));
  assert.throws(()=>read(data));
  const bottom=read(require('../explore/bottom.json'),'points');
  assert.equal(bottom.positions.length,3*2021);
});

test('BH-010 both trial placements use the common point frame without reflecting axes', () => {
  const cloud=read(require('../explore/bottom.json'),'points');
  const samples = {"ledges":[[0,-0.74749,0.356679,-1.688534],[2053,-1.383172,0.028792,-0.772325],[5134,-1.349402,-0.06974,-0.671745],[10268,-0.76103,-0.069703,-0.461183]],"slope":[[0,2.001986,0.376495,1.346026],[2317,0.755327,-0.337202,1.489414],[5793,0.651377,-0.525807,2.202796],[11586,0.290589,-0.594176,2.481697]]};
  for (const [key,anchors] of Object.entries(samples)) {
    const mesh=read(require('../explore/rock-'+key+'.json'));
    const placed=read.place(mesh,key,cloud.center,cloud.scale);
    for (const [i,...xyz] of anchors)
      xyz.forEach((v,k)=>assert(Math.abs(placed[3*i+k]/cloud.scale+cloud.center[k]-v)<.000002));
    const mean=[0,0,0];
    placed.forEach((v,i)=>{ mean[i%3]+=v; });
    mean.forEach((v,k)=>assert(Math.abs(v*3/placed.length/cloud.scale + cloud.center[k]
      - read.placements[key].vertexMean[k])<.000002));
  }
});

test('BH-010 denser floor preserves upward faces, short edges and 13 open pieces', () => {
  const {positions:p,indices:f}=require('../explore/floor.json');
  const parent=Array.from({length:f.length/3},(_,i)=>i);
  function root(i) {
    while (parent[i]!==i) i=parent[i]=parent[parent[i]];
    return i;
  }
  const edges=new Map();
  for (let i=0;i<f.length;i+=3) {
    const tri=f.slice(i,i+3);
    const [a,b,c]=tri.map(n=>p.slice(3*n,3*n+3));
    assert((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
    for (let j=0;j<3;j++) {
      const l=tri[j], r=tri[(j+1)%3];
      const edge=Math.min(l,r)*65536+Math.max(l,r);
      assert(Math.hypot(...[0,1,2].map(k=>p[3*l+k]-p[3*r+k]))<.104);
      if (edges.has(edge)) parent[root(i/3)] = root(edges.get(edge));
      else edges.set(edge,i/3);
    }
  }
  assert.equal(new Set(parent.map((_,i)=>root(i))).size,13);
});

test('BH-010 the two recordings and fitted steps share one approximate rim scale', () => {
  // Independent reference vertices in BHSHORE1 before display conversion.
  const rim = {
    masonry:['entry-rim', [1.055073,-.131447,-.007985],[2.373852,-.241307,-.046276],[2.106478,-.503893,-.029754]],
    outcrop:['exit-rim',[.044549,1.193521,10.275167],[-.220712,.228161,9.366834],[.427402,-.364847,10.577396]],
    steps:['steps',[.000092,-.943595,.002372],[.410142,-.799277,-.448301],[.383675,-.571715,-.708619]]
  };
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  const diff = (a,b) => a.map((x,i)=>x-b[i]);
  const norm = a => Math.hypot(...a);
  const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
  const centres = {};
  assert.equal(read.metresPerOpening,2.4);
  for (const [key,[name,...anchors]] of Object.entries(rim)) {
    const mesh = read(require('../explore/'+name+'.json'));
    assert.throws(()=>read.place(mesh,key,[0,0,0],1,read.placements));
    const p = read.place(mesh,key,[0,0,0],read.metresPerOpening,read.rim);
    const vertex = i => Array.from(p.slice(i*3,i*3+3),x=>x/2.4);
    const {M,centroid} = read.rim[key];
    const [a,b,c] = M;
    assert(dot(cross(a,b),c)>0);
    for (const [x,y] of [[a,b],[b,c],[c,a]]) {
      assert(Math.abs(dot(x,y))<1e-7);
      assert(Math.abs(norm(x)-norm(y))<1e-7);
    }
    [0,Math.floor(p.length/6),p.length/3-1].forEach((idx,i)=>{
      assert(norm(diff(vertex(idx),anchors[i]))<.000002,key+' anchor '+i);
    });
    const weighted = [0,0,0];
    let total = 0;
    for (let i=0;i<mesh.indices.length;i+=3) {
      const [u,v,w] = Array.from(mesh.indices.slice(i,i+3),vertex);
      const weight = norm(cross(diff(v,u),diff(w,u)));
      for (let j=0;j<3;j++) weighted[j] += weight*(u[j]+v[j]+w[j])/3;
      total += weight;
    }
    centres[key] = weighted.map(x=>x/total);
    assert(norm(diff(centres[key],centroid))<.0001);
  }
  const [dx,,dz] = diff(centres.masonry,centres.outcrop);
  assert(Math.abs(Math.hypot(dx,dz)*2.4-24.5884)<.001);
});

test('BH-010 floor and rising rock share one frame and three index buffers', () => {
  const raw = [require('../explore/floor.json'), require('../explore/rising-rock.json'),
    require('../explore/cross-wall.json')];
  const meshes = raw.map(x=>read(x));
  const {layers,center,scale,width} = read.together(meshes);
  const expected = [1.4575,2.9015,2.442];
  center.forEach((v,i)=>assert(Math.abs(v-expected[i])<1e-10));
  assert(Math.abs(scale-2/15.083)<1e-10 && Math.abs(width-2)<1e-10);
  assert.equal(layers.length,3);
  assert.equal(read.floorSpan(width/scale),30);
  assert.equal(read.floorSpan(meshes[0].width/meshes[0].scale),20);
  for (const [i,layer] of layers.entries()) {
    assert(layer.indices instanceof Uint16Array);
    assert.strictEqual(layer.indices,meshes[i].indices);
    assert.strictEqual(layer.colors,meshes[i].colors);
    assert.equal(layer.positions.length,3*[24595,48038,12477][i]);
    assert.equal(layer.indices.length,3*[42963,73520,19195][i]);
    layer.positions.forEach((v,j)=>{
      assert(Math.abs(v/scale+expected[j%3]-raw[i].positions[j])<.000002);
    });
    const p=layer.positions, f=layer.indices;
    let crossing=0, allLayers=0;
    const throughWall = (.35-.5)*width;
    for(let j=0;j<f.length;j+=3) {
      const x = [p[3*f[j]],p[3*f[j+1]],p[3*f[j+2]]];
      if (Math.min(...x)<0 && Math.max(...x)>0) crossing++;
      if (Math.min(...x)<throughWall && Math.max(...x)>throughWall) allLayers++;
    }
    assert.equal(crossing,[331,92,0][i]);
    assert.equal(allLayers,[150,40,172][i]);
  }
});

for (const [name,count,groups,down,flat] of [['rising-rock',48038,492,8845,57],['cross-wall',12477,133,2938,31],['upper-wall',8555,45,3007,67]]) {
  test('BH-010 '+name+' keeps overhangs and stops at the observed edges', () => {
    const {positions:p,indices:f}=require('../explore/'+name+'.json');
    assert.equal(new Set(f).size,count);
    const parent=Array.from({length:f.length/3},(_,i)=>i);
    function root(i) {
      while (parent[i]!==i) i=parent[i]=parent[parent[i]];
      return i;
    }
    const edges=new Map();
    let tilted=0, vertical=0;
    for (let i=0;i<f.length;i+=3) {
      const tri=f.slice(i,i+3);
      const [a,b,c]=tri.map(n=>p.slice(3*n,3*n+3).map(v=>Math.round(v*1000)));
      const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
      if (up<0) tilted++;
      if (!up) vertical++;
      for (let j=0;j<3;j++) {
        const l=tri[j],r=tri[(j+1)%3];
        const edge=Math.min(l,r)*65536+Math.max(l,r);
        assert(Math.hypot(...[0,1,2].map(k=>p[3*l+k]-p[3*r+k]))<.120);
        if (edges.has(edge)) parent[root(i/3)]=root(edges.get(edge));
        else edges.set(edge,i/3);
      }
    }
    const sizes=new Map();
    for (let i=0;i<parent.length;i++) sizes.set(root(i),(sizes.get(root(i))||0)+1);
    assert.equal(sizes.size,groups);
    assert.equal(Math.min(...sizes.values()),name==='upper-wall' ? 46 : 40);
    // Integer source coordinates avoid classifying exact verticals by round-off.
    assert.deepEqual([tilted,vertical],[down,flat]);
  });
}

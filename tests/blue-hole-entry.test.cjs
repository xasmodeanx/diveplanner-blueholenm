// BH-019, BH-020. Assembly tolerances test the illustration, not the real dimensions.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {Ray,Vector3,Triangle} = require('../vendor/three.min.js');
const model = require('../explore/model.js');
const file = readFileSync(join(__dirname,'../explore/blue-hole.glb'));
const parsed = model.decode(file.buffer.slice(file.byteOffset,file.byteOffset + file.length));
const v = (p,i) => new Vector3().fromArray(p,3*i);
function triangles({positions,indices},pick=()=>true) {
  const result=[];
  for(let i=0;i<indices.length;i+=3) {
    if(!pick(indices[i],indices[i+1],indices[i+2])) continue;
    result.push([0,1,2].map(k=>v(positions,indices[i+k])));
  }
  return result;
}

test('BH-019 one last riser lands on the concrete along the wall above the filmed V', async () => {
  const {positions}=await parsed;
  const before=positions.slice();
  const {landing}=model.guide(positions);
  assert.deepEqual(positions,before);
  const points=Array.from({length:landing.positions.length/3},(_,i)=>v(landing.positions,i));
  for(const i of [97096,97097]){
    const edge=v(positions,i), foot=edge.clone().add(new Vector3(-.003,-.1775,.005));
    assert(points.some(p=>p.distanceTo(edge)<1e-5));
    assert(points.some(p=>p.distanceTo(foot)<.001));
    assert(foot.y < -1.23 && foot.y > -1.28);
  }
  // The previous test stopped inside one edge of the stair. Keep its
  // original wing and test the missing wing past the other jamb too.
  const floor=triangles(landing);
  const hits=new Vector3(),down=new Vector3(0,-1,0);
  const fromAbove=(x,z)=>{
    const ray=new Ray(new Vector3(x,0,z),down);
    for(const t of floor) if(ray.intersectTriangle(...t,false,hits))return hits.clone();
  };
  const ends=[Math.min(...points.map(q=>q.z)),Math.max(...points.map(q=>q.z))];
  assert(Math.abs(ends[0]+4.11)<.01 && Math.abs(ends[1]-4.09)<.01);
  const left=v(positions,97096),center=v(positions,97097);
  const right=center.clone().multiplyScalar(2).sub(left);
  assert(points.some(p=>p.distanceTo(right)<1e-5));
  assert(right.z-ends[0]>1.9 && ends[1]-left.z>4);
  assert(left.distanceTo(right)>2.19);
  for(let i=-40;i<=40;i++){
    const z=i/10;
    const x=1.458+.0431*z;
    const y=-1.323+.0133*z;
    // Two earlier sightlines at an assumed height and the new face fit.
    // Compare as estimates. Do not force a fit through the old endpoints.
    if(z>=-.8&&z<=3.9) {
      assert(Math.abs(x-(1.472+.036*z))<.06);
      assert(Math.abs(x-(1.46+.011*z))<.14);
    }
    const along=z<=.25 ? 0 : z<3.15 ? .16*(z-.25)/2.9 : .16+.57*(z-3.15)/.99;
    for(const u of [.16,.66,.82,1.21,x-.02,x+.02]){
      const hit=fromAbove(u,z);
      assert.equal(!!hit,u<x && u>=along-1e-8,JSON.stringify({u,z}));
      if(hit)assert(hit.y< -1.23 && hit.y> -1.39);
    }
    assert(Math.abs(fromAbove(x-.002,z).y-y)<.002);
    const hitAt=h=>{
      const ray=new Ray(new Vector3(7,h,z),new Vector3(-1,0,0));
      return floor.some(t=>ray.intersectTriangle(...t,false,hits)&&Math.abs(hits.x-x)<.005);
    };
    assert(hitAt(y-.39));
    assert(!hitAt(y+.01));
    if(Math.abs(z)<1.5) assert(hitAt(-2.54));
  }
  // Independent probes along the face. The visible contact is irregular.
  for(const [z,depth] of [[3.95,1.84],[1.7,2.58],[.08,2.93],[-.8,3.03],[-3.8,2.98]]) {
    const x=1.458+.0431*z,cast=y=>{
      const ray=new Ray(new Vector3(7,y,z),new Vector3(-1,0,0));
      return floor.some(t=>ray.intersectTriangle(...t,false,hits)&&Math.abs(hits.x-x)<.005);
    };
    assert(cast(-depth+.005));
    assert(!cast(-depth-.005));
  }
  for(const [z,depth,x] of [[.72,2.05,1.46],[-1.44,2.3,1.40]]) {
    const ray=new Ray(new Vector3(7,-depth,z),new Vector3(-1,0,0));
    assert(floor.some(t=>ray.intersectTriangle(...t,false,hits)&&Math.abs(hits.x-x)<.06));
  }
  // An existing observation close to the contact area, not a synthetic vertex.
  const ledge=v(positions,115822);
  assert(model.underwater(115822));
  assert(ledge.distanceTo(new Vector3(4.181,-4.847,-2.351))<.002);
  assert(ledge.x>Math.max(...points.map(p=>p.x))+2.54);
  assert(ledge.y<fromAbove(.76,1.47).y-3.5);
  assert(ledge.y<Math.min(...points.map(p=>p.y))-1.8);
  assert(points.every(p=>p.x<model.cx) && ledge.x<model.cx);
});

test('BH-019 · two lanes share a wet tread and a vertical rise back to the lip',async()=>{
  const {positions}=await parsed, hull=model.guide(positions);
  const panels=triangles(hull.landing);
  const rock=triangles(hull).filter(t=>t.some(p=>p.x<0 && p.y>-.35));
  const left=v(positions,97116),mid=v(positions,97117);
  const right=mid.clone().multiplyScalar(2).sub(left);
  const rear=[43,44].map(i=>v(hull.positions,i));
  // The three previous shell faces descended 14–20 cm over this run.
  // Check for the tread in both lanes and exclude an overlapping slope.
  for(const a of [.02,.16,.35,.5,.69,.83,.985]){
    const lip=rear[0].clone().lerp(rear[1],a);
    const front=left.clone().lerp(right,a);
    assert.equal(lip.y,0);
    const heel=lip.clone().setY(front.y);
    assert(heel.distanceTo(front)>.3 && heel.distanceTo(front)<.33);
    const q=new Vector3();
    for(const t of [.032,.46,.925]){
      const p=heel.clone().lerp(front,t);
      const ray=new Ray(p.clone().setY(.1),new Vector3(0,-1,0));
      const heights=panels.flatMap(f=>ray.intersectTriangle(...f,false,q)?[q.y]:[]);
      assert(heights.length && heights.every(y=>Math.abs(y-front.y)<.002),[a,t,heights].join('/'));
      assert(!rock.some(f=>ray.intersectTriangle(...f,false,q) && q.y>-.3));
      const rise=heel.clone().lerp(lip,t);
      const back=new Ray(rise.clone().add(new Vector3(.14,0,0)),new Vector3(-1,0,0));
      assert(panels.some(f=>back.intersectTriangle(...f,false,q) && q.distanceTo(rise)<.00001));
    }
  }
});

test('BH-019 the wall clears every step and the platform, including the former stair intersection', async () => {
  const data=await parsed;
  const hull=model.guide(data.positions);
  const stairs=triangles(data,(a,b,c)=>[a,b,c].every(i=>i>=97096&&i<97118));
  const ledge=triangles(hull.landing);
  const wall=triangles(hull).filter(t=>t.some(p=>p.y>=-1.5 && p.x<4 && p.z>-5 && p.z<7));
  assert.equal(stairs.length,20);
  assert(wall.length>10);
  const q=new Vector3();
  function clear(A,B) {
    for(const t of A){
      assert(new Triangle(...t).getArea()>1e-8);
      for(const [j,p] of t.entries()){
        const r=t[(j+1)%3];
        const ray=new Ray(p,r.clone().sub(p).normalize());
        for(const u of B){
          if(ray.intersectTriangle(...u,false,q) &&
              q.distanceTo(p)>1e-5 && q.distanceTo(p)<p.distanceTo(r)-1e-5 &&
              Triangle.getBarycoord(q,...u,new Vector3()).toArray().every(w=>w>1e-5))
            assert.fail('Crossing at '+q.toArray()+' between '+p.toArray()+' and '+r.toArray());
        }
      }
    }
  }
  clear([...stairs,...ledge],wall);
  clear(wall,[...stairs,...ledge]);
  clear(wall,wall);
  clear(ledge,ledge);
  clear(stairs,ledge);
  clear(ledge,stairs);
});

const T=require('../vendor/three.min.js');
function mesh({positions,indices}) {
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(Array.isArray(indices) ? indices : new T.BufferAttribute(indices,1));
  geo.computeVertexNormals();
  return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}));
}
const vector=p=>new T.Vector3(...p);
const look=(eye,p)=>new T.Raycaster(eye,p.clone().sub(eye).normalize());

// Use the same float coordinates as the renderer. Reject entire triangle
// groups only when the ray misses their enclosing box. Cross-check the
// accelerated readings against the full Three.js raycaster below.
function firstDistance({geometry:{index,attributes:{position}}}) {
  const point=new Vector3(), hit=new Vector3(), a=new Vector3(), b=new Vector3();
  const at=(p,j)=>p.fromBufferAttribute(position,index.getX(j));
  const blocks=[];
  for(let start=0;start<index.count;start+=192) {
    const box=new T.Box3(), end=Math.min(index.count,start+192);
    for(let j=start;j<end;j++)box.expandByPoint(at(point,j));
    blocks.push({box,start,end});
  }
  return ({ray})=>{
    let distance=Infinity;
    for(const {box,start,end} of blocks){
      if(!ray.intersectsBox(box))continue;
      for(let j=start;j<end;j+=3){
        if(ray.intersectTriangle(at(a,j),at(b,j+1),at(point,j+2),false,hit))
          distance=Math.min(distance,ray.origin.distanceTo(hit));
      }
    }
    return distance;
  };
}

test('BH-019 · the walk, rail and stone walls leave the dry flight clear',async()=>{
  const data=await parsed, {positions}=data;
  const dry=model.eastEntry(true), first=model.eastEntry().positions.length/3;
  assert.deepEqual(dry.positions.slice(0,3*first),model.eastEntry().positions);
  const posts=[];
  for(let i=first;i<dry.stone.length;i++){
    const q=v(dry.positions,i);
    assert(Number.isFinite(q.length()) && q.x<.1 && q.y<1.7);
    if(dry.stone[i]===.5) posts.push(q);
  }
  assert.equal(posts.length,7*8*4);
  assert(Math.max(...posts.map(p=>p.y))>1.60);
  assert(Math.min(...posts.map(p=>p.y))< -1.08);
  // At the waterline the two cheeks join the top step. Continue the
  // flight on either side of the rail for four illustrated rises.
  const entry=mesh(dry), ground=mesh(model.surround(positions,model.guide(positions).profile));
  const old=mesh(data);
  const drop=(x,z)=>new T.Raycaster(new Vector3(x,3,z),new Vector3(0,-1,0));
  for(let j=0;j<4;j++) for(const t of [.18,.82]) {
    const a=model.rim[30],b=model.rim[29];
    const x=a[0]+t*(b[0]-a[0])-.317*(j+.5);
    const z=a[1]+t*(b[1]-a[1])+.039*(j+.5);
    const hit=drop(x,z).intersectObjects([old,ground,entry],false)[0];
    assert(hit?.object===entry,'Obstructed tread '+j+' at '+t);
    assert(Math.abs(hit.point.y-(j+1)*.1775)<.0001);
  }
  // This specific point used to project historical ground over the stairs.
  const probe=look(vector([8.5,4.8,-3.7]),vector([-1.75,.29,.12]));
  assert(probe.intersectObjects([entry,ground,old],false)[0]?.object===entry);
  assert(dry.stone.slice(first).includes(1));
});

test('BH-019 estimated shelf meets the filmed patch behind its surface without new seams', async () => {
  const {positions}=await parsed;
  const guide=model.guide(positions);
  const hull=mesh(guide);
  const focus=vector(model.contactPoint(positions));
  const nearest=firstDistance(hull);
  // Retain both earlier oblique cameras and check the new view at both
  // phone heights. In particular the landing must not hide the contact.
  const distance=width=>width*742/390/(2*Math.tan(39*Math.PI/360));
  const eyes=[focus.clone().add(new Vector3(1,.61,-.43).setLength(distance(6.7))),
    vector([2.86,-3.66,-1.51]).add(new Vector3(1,.42,-.73).setLength(distance(8.1))),
    ...[578.14,742].map(h=>vector([2.89,-3.66,-1.56]).add(
      new Vector3(1,.94,-.52).setLength(distance(9.4)*h/742)))];
  for(const [view,eye] of eyes.entries()){
    const gaps=[];
    for(let i=0;i<model.terrain;i++) {
      if(!model.observed(i)) continue;
      const q=v(positions,i);
      if(q.distanceTo(focus)>1) continue;
      const ray=look(eye,q),distance=nearest(ray);
      assert(Number.isFinite(distance));
      if(gaps.length%211===0)
        assert(Math.abs(ray.intersectObject(hull)[0].distance-distance)<.00001);
      gaps.push(distance-q.distanceTo(eye));
    }
    gaps.sort((a,b)=>a-b);
    assert.equal(gaps.length,1337);
    assert(gaps[0]>.01);
    // A prior interpolant put the median 0.61 m behind the rock, 1.77 m
    // at worst. Looking down more steeply lengthens the farthest rays.
    assert(gaps[Math.floor(gaps.length/2)]<.15 && gaps.at(-1)<(view<2?.50:.80));
    const tip=vector(model.vPoint(positions));
    const hit=look(eye,tip).intersectObject(hull)[0];
    assert(hit.distance>eye.distanceTo(tip)+.04);
    assert(hit.distance<eye.distanceTo(tip)+.45);
  }
  // Assemble the actual tread, deck and backing edges by position. A
  // closed pair on the guide alone missed T-junctions at the last riser.
  const data=await parsed, edges=new Map();
  const key=p=>p.map(Math.fround).join(',');
  function include({positions:p,indices:f},onlyStairs=false) {
    for(let i=0;i<f.length;i+=3) {
      if(onlyStairs && !(f[i]>=97096 && f[i]<97118))continue;
      const names=[0,1,2].map(j=>key(Array.from(p.slice(3*f[i+j],3*f[i+j]+3))));
      for(let j=0;j<3;j++) {
        const a=names[j], b=names[(j+1)%3];
        const id=a<b?a+'/'+b:b+'/'+a;
        const count=edges.get(id)||0;
        edges.set(id,count+1);
      }
    }
  }
  include(guide); include(guide.landing); include(data,true);
  const rim=[];
  for (const [edge,count] of edges) {
    if(count===1) rim.push(edge);
    else assert.equal(count,2,edge);
  }
  // 34 additional corners across 32 previous chords.
  assert.equal(rim.length,130);
  for(const line of rim) for(const end of line.split('/'))
    assert(Math.abs(+end.split(',')[1])<1e-6);
});

test('BH-019 side profiles show the upper lip and the return under the V',async()=>{
  const {positions}=await parsed;
  const hull=mesh(model.guide(positions));
  // View across local horizontal slices. The central cut does not
  // intersect the flight of stairs. Keep this in the same metre frame.
  for(const z of [-2.2,-2.35,-2.5]){
    const x=depth=>look(vector([8,-depth,z]),vector([0,-depth,z])).intersectObject(hull)[0].point.x;
    const lip=x(12*.3048), recess=x(6.6);
    // A distinct ledge at the reported depth, then an outward step
    // through the filmed point, with space below the projection.
    assert(lip>x(3.4)+.24 && lip>2.1 && lip<2.55);
    assert(x(4.2)>lip && x(4.2)-lip<.32);
    assert(x(5.4)>recess+.48);
    assert(x(5.4)>x(4.2)+2.4);
  }
  // The reported upper reference and the lower filmed target are distinct.
  const contact=vector(model.contactPoint(positions)), tip=vector(model.vPoint(positions));
  assert(Math.abs(-contact.y-4.847)<.01);
  assert(tip.distanceTo(new Vector3(5.267,-5.133,-2.393))<.018);
  assert(model.observed(120921));
  assert(tip.distanceTo(v(positions,120921))<.00001);
  assert(tip.x-contact.x>1 && contact.y-tip.y>.27 && -tip.y-12*.3048>1.4);
});

test('BH-020 east entry is a supported projection over water, clear of the stairs and the central cut', async () => {
  const {positions}=await parsed;
  const deck=model.eastEntry();
  const entry=mesh(deck);
  const center=vector(model.eastFocus);
  const corners=[[6.569,.765,5.748],[5.471,.765,5.374],[5.058,.765,6.585],[6.156,.765,6.959]];
  for(const q of corners) {
    assert(Array.from({length:deck.positions.length/3},(_,i)=>v(deck.positions,i)).some(p=>p.distanceTo(vector(q))<.002));
  }
  assert(center.distanceTo(vector(model.landingFocus))>6);
  assert(center.distanceTo(vector(model.vPoint(positions)))>7);
  const guide=model.guide(positions);
  const ground=mesh(model.surround(positions,guide.profile));
  const down=new Vector3(0,-1,0);
  for(const t of triangles(deck)){
    assert(new Triangle(...t).getArea()>.002);
    for(const p of t) {
      assert(p.x<model.cx && p.y>0);
      assert(Math.hypot(p.x-model.cx,p.z-model.cz)>9);
    }
  }
  const across=new Vector3(.947,0,.323).normalize();
  const landward=new Vector3(-.323,0,.947).normalize();
  const probe=(s,d)=>center.clone().addScaledVector(across,s).addScaledVector(landward,d).setY(2);
  for(const s of [-.53,0,.53]){
    const ray=new T.Raycaster(probe(s,.1),down);
    const front=ray.intersectObject(entry);
    assert.equal(front.length,2);
    assert(Math.abs(front[0].point.y-.765)<.001 && Math.abs(front[1].point.y-.621)<.001);
    assert(!ray.intersectObject(ground).length);
    for(const d of [1.01,1.53]) {
      const behind=new T.Raycaster(probe(s,d),down);
      const high=behind.intersectObject(entry);
      const bank=behind.intersectObject(ground)[0];
      assert(bank && high.length);
      assert(high[0].point.y>bank.point.y && high.at(-1).point.y<bank.point.y);
    }
  }
});

test('BH-014 visible estimates occlude ruler hits and transparent outer walls do not', async () => {
  const {runInNewContext}=require('node:vm');
  const ctx={};
  runInNewContext(readFileSync(join(__dirname,'../explore/controller.js'),'utf8'),ctx);
  const data=await parsed, guide=model.guide(data.positions);
  const wall=mesh(guide), rock=mesh(data);
  const east=mesh(model.eastEntry()), landing=mesh(guide.landing);
  const pick=(ray,objects,cut=false)=>ctx.SpringScene.visibleHit(T,ray,objects,cut?model.cx+.0001:Infinity,wall);
  for(const [from,to] of [
    // Follow a recorded vertex below the relocated shelf from above.
    [[4,0,-2.35],v(data.positions,105855).toArray()],[[8,-5,1],[5.808,-5.678,-1.512]]
  ]) {
    const ray=look(vector(from),vector(to));
    for(const cut of [false,true]) {
      const hit=pick(ray,[rock,wall],cut), solid=pick(ray,[rock],cut);
      assert(hit?.object===wall && solid?.object===rock);
      assert(solid.distance>hit.distance+.5);
    }
  }
  // With the filmed shelf in its corrected place, the old sightline
  // ends on the estimated far side. It must not acquire a ruler hit.
  const empty=look(vector([5.4,0,-.9]),vector([5.484,-5.053,-1.395]));
  assert(!pick(empty,[rock]));
  assert(pick(empty,[rock,wall])?.object===wall);
  for (const [point,block] of [[model.eastFocus,east],[model.landingFocus,landing]]) {
    const q=vector(point);
    const ray=look(q.clone().setY(6),q);
    assert(pick(ray,[rock,block,wall],true)?.object===block);
  }
  const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({side:T.DoubleSide}));
  const near=back.clone();
  near.geometry=back.geometry.clone();
  back.position.z=-1;
  back.updateMatrixWorld();
  const eye=vector([0,0,1]);
  const visible=dir=>ctx.SpringScene.visibleHit(T,look(eye,dir),[near,back],Infinity,near);
  assert(visible(vector([0,0,0])).object===back);
  near.geometry.rotateY(Math.PI);
  assert(visible(vector([0,0,0])).object===near);
});

// Keep the source and original construction-guide controls for rebuilding.
// The active filled lip blocks the low ray. blue-hole-joins.test.cjs checks
// that obstruction and the restored sightline from a higher eye.
test('BH-018 · the source and offline guide preserve the original rubble and ledge rays',async()=>{
  const ctx={};
  require('node:vm').runInNewContext(readFileSync(join(__dirname,'../explore/controller.js'),'utf8'),ctx);
  const data=await parsed, {positions:p,indices:ids}=data;
  const wall=mesh(model.guide(p)), rock=mesh(data);
  const center=vector([model.cx,-9,model.cz]), top=vector(model.descent().top);
  const low=vector([10.8,-20.7,-4.6]);
  const middle=f=>v(p,ids[3*f]).add(v(p,ids[3*f+1])).add(v(p,ids[3*f+2])).divideScalar(3);
  function sight(eye,point,face) {
    const ray=look(eye,point);
    for(const objects of [[rock],[rock,wall]]){
      const hit=ctx.SpringScene.visibleHit(T,ray,objects,Infinity,wall);
      assert(hit?.object===rock);
      assert.equal(hit.faceIndex,face);
      const gap=point.distanceTo(eye)-hit.distance;
      if(face===164836) assert(gap>5.53 && gap<5.56);
      else assert(Math.abs(gap)<.0001);
    }
  }
  for(const eye of [top,center,low]) sight(eye,middle(364682),364682);
  for(const f of [369023,369060]) {
    sight(center,middle(f),f);
    sight(top,middle(f),164836);
  }
  sight(top,v(p,229493),164836);
});

test('BH-020 the estimated east bank follows the photographed arc to the stair recess', async () => {
  const faces=triangles(model.eastEntry());
  const xyz=([x,y,z])=>new Vector3(z,y,-x);
  const controls=[
    [-0.55,1.16,-0.04],
    [-1.16,1.16,-0.04],
    [-1.09,1.15,-0.09],
    [-1.82,1.16,0.06],
    [-3.16,1.22,0.19],
    [-5.25,1.19,1.02],
    [-5.67,1.24,1.66],
    [-6.36,1.23,1.99],
    [-6.45,1.29,2.24],
    [-0.37,0.06,-0.05],
    [-0.41,0.14,-0.03],
    [-3.91,0.45,0.67],
    [-5.04,0.33,1.12],
    [-5.19,0.4,1.51],
    [-5.72,0.35,1.68],
    [-5.94,0.17,1.65],
    [-6.24,0.33,2.02],
    [-6.73,0.14,2.54],
    [-7.12,0.44,3.08],
    [-7.22,1.18,4.9]
  ];
  // Replay of the fit, including the weak rear pick. These tolerances
  // bound the drawing residuals only. No toe elevations were observed.
  const gaps=controls.map(x=>xyz(x)).map(point=>Math.min(...faces.map(t=>
    new Triangle(...t).closestPointToPoint(point,new Vector3()).distanceTo(point))));
  assert(gaps.slice(0,9).every(g=>g<.08));
  // The last pick is on the back, not an observation of the front lip.
  assert(gaps[19]<.08);
  assert(gaps[13]>.23 && gaps[13]<.26);
  assert(gaps.filter(g=>g<.13).length>=19);
  assert(Math.max(...gaps)<.26);
  const {positions}=await parsed;
  const land=mesh(model.surround(positions,model.guide(positions).profile));
  const front=vector(model.eastFocus);
  for(let u=-.53;u<.54;u+=.05){
    const ray=new T.Raycaster(front.clone().addScaledVector(new Vector3(.947,0,.323),u)
      .addScaledVector(new Vector3(-.323,0,.947),.62).setY(1.7),new Vector3(0,-1,0));
    assert(!ray.intersectObject(land).length);
  }
});

test('BH-018 rock tracks constrain empty cells and preserve the marker sightlines', async () => {
  const {positions,indices}=await parsed;
  const hull=mesh(model.guide(positions));
  const center=new Vector3(model.cx,-9,model.cz);
  const offset=([x,y,z],shell=hull)=>{
    const q=new Vector3(z,y,-x);
    return look(center,q).intersectObject(shell)[0].distance-q.distanceTo(center);
  };
  const rock=[
    [-5.66,-4.55,4.23],
    [-5.71,-4.07,4.45],
    [7.96,-12.02,7.06],
    [12,-14.37,12.03],
    [11.27,-14.43,11.31],
    [11.49,-14.76,11.75]
  ];
  // Suppress later wall groups to replay the same two historical fits.
  // Keep the original sparse controls and the floor unchanged.
  const earlier=positions.slice();
  for(const [a,b] of [[model.slabEnd,model.morningEnd],[model.bedEnd,model.terrain]])
    for(let i=a;i<b;i++) earlier.set([model.cx,5,model.cz],3*i);
  const before=earlier.slice();
  for(let i=model.wallStart;i<model.wallEnd;i++) before.set([model.cx,5,model.cz],3*i);
  const previous=mesh(model.guide(before));
  assert(rock.every(q=>Math.abs(offset(q,previous))<.31));
  const farOnly=earlier.slice();
  for(let i=model.reverseStart;i<model.wallEnd;i++) farOnly.set([model.cx,5,model.cz],3*i);
  const firstTwo=mesh(model.guide(farOnly));
  assert(rock.slice(0,3).every(q=>Math.abs(offset(q,firstTwo))<.31));
  const gaps=rock.map(q=>offset(q));
  assert(gaps.slice(0,2).every(r=>Math.abs(r)<.31));
  // An isolated bright spot under a lip and the reverse wall are distinct
  // constraints. Keep the open gap between them. Replaying both estimates
  // guards against treating the spot as an extra wall triangle.
  const bright=[8.155,-11.674,6.600], q=v(positions,195446);
  const reverse=mesh({positions,indices:indices.subarray(309955*3,315150*3)});
  for(const [pick,miss] of [[rock[2],.2066],[bright,.921]]) {
    const eye=look(center,vector([pick[2],pick[1],-pick[0]]));
    assert.equal(eye.intersectObject(reverse).length,0);
    assert(Math.abs(eye.ray.distanceToPoint(q)-miss)<.002);
  }
  assert(gaps[2]>2.4 && gaps[2]<2.7);
  const oldFit=mesh(model.guide(earlier));
  assert(offset(bright,oldFit)>.30 && offset(bright,oldFit)<.55);
  // The new entry-side patch borders this gap. The drawing moves
  // behind that rock while the sightline still misses the surface.
  const ray=look(center,vector([bright[2],bright[1],-bright[0]]));
  const morning=mesh({positions,indices:indices.subarray(333349*3,342706*3)});
  assert.equal(ray.intersectObject(morning).length,0);
  const neighbor=v(positions,210363);
  assert(Math.abs(ray.ray.distanceToPoint(neighbor)-.46455)<.001);
  assert(Math.abs(neighbor.distanceTo(center)-vector([6.600,-11.674,-8.155]).distanceTo(center)-1.66768)<.001);
  assert(offset(bright)>1.25 && offset(bright)<1.35);
  // The three isolated estimates opposite the entry were once within
  // 31 cm of the drawing. Across two dives the filmed rock beside these
  // rays lies farther out. Keep the discrepancy, never pull it forward.
  const near=v(positions,193237), target=new Vector3(12.03,-14.37,-12);
  assert(Math.abs(look(center,target).ray.distanceToPoint(near)-.05775)<.0001);
  assert(Math.abs(near.distanceTo(center)-target.distanceTo(center)-.881)<.005);
  const without=positions.slice();
  for(let i=model.bedEnd;i<model.terrain;i++) without.set([model.cx,5,model.cz],3*i);
  const prior=mesh(model.guide(without)), all=mesh({positions,indices});
  const rows=[
    [229606,.14644,.99422,1.00983,1.25087],
    [229576,.34689,.97328,1.06719,1.54511],
    [229908,.14630,1.57393,1.16371,1.66839]
  ];
  // Three rays still miss every triangle. A point close to a ray
  // constrains the illustration but cannot close that gap.
  for(const [i,[index,side,far,oldGap,gap]] of rows.entries()){
    const [x,y,z]=rock[3+i], point=new Vector3(z,y,-x);
    const ray=look(center,point), filmed=v(positions,index);
    assert.equal(ray.intersectObject(all).length,0);
    assert(Math.abs(ray.ray.distanceToPoint(filmed)-side)<.001);
    assert(Math.abs(filmed.distanceTo(center)-point.distanceTo(center)-far)<.001);
    assert(Math.abs(offset(rock[3+i],prior)-oldGap)<.001);
    assert(Math.abs(gaps[3+i]-gap)<.001);
  }
  // The shallow line once passed through a gap between two pieces of
  // foreground rock. They moved with the shelf. Do not keep claiming
  // support on that ray. The deep control remains behind the foreground.
  for(const [q,shallow] of [[[-3.13,-4.9,3.17],true],[[9.49,-20.88,5.24],false]]){
    const target=new Vector3(q[2],q[1],-q[0]), r=look(center,target);
    let nearby=0;
    for(let i=0;i<model.terrain;i++){
      if(!model.observed(i)) continue;
      const p=v(positions,i);
      if(r.ray.distanceToPoint(p)<.1 && p.distanceTo(center)+2<target.distanceTo(center)) nearby++;
    }
    if(shallow) {
      assert.equal(nearby,0);
      // The revised shoulder behind the curved end puts this empty
      // ray 0.46 m short of the backing, formerly 0.40 m.
      assert(offset(q)>.44 && offset(q)<.48);
    } else {
      assert(nearby>=4);
      assert(offset(q)< -2);
    }
  }
  const water=[
    [-1.45,-12.59,25.2],
    [-1.51,-12.87,25.12],
    [-1.54,-13.53,25.23],
    [-1.65,-13.43,25.14],
    [-1.57,-13.23,25.12],
    [-1.61,-13.09,25.08]
  ];
  // A bright marker supplies six empty sightlines, never a measured
  // distance to the rock beyond it. Keep the previous check and verify
  // both the rock and the new drawing at each of these rays.
  const wall=mesh({positions,indices:indices.subarray(284645*3,model.terrainFaces*3)});
  for(const q of water) {
    assert(offset(q,previous)>1.6);
    const [x,y,z]=q;
    assert.equal(look(center,new Vector3(z,y,-x)).intersectObject(wall).length,0);
    assert(offset(q)>1);
  }
});

test('BH-018 every new wall vertex is in front of the estimated fill from the basin',async()=>{
  const {positions}=await parsed;
  const guide=model.guide(positions);
  const eye=new Vector3(model.cx,-9,model.cz);
  const covered=new Set();
  const hit=new Vector3();
  // Project onto all six cube faces. Bin rays to limit triangle tests.
  // A true intersection determines the gap, independent of the angle
  // chart and refinement used to draw the shell.
  const points=Array.from({length:guide.positions.length/3},(_,i)=>v(guide.positions,i));
  const res=40;
  const bin=v=>Math.min(res-1,Math.max(0,Math.floor((v+1)*res/2)));
  for (const [axis,u,w,sign] of [
    ['x','z','y',1],['x','z','y',-1],['y','x','z',1],
    ['y','x','z',-1],['z','x','y',-1],['z','x','y',1]
  ]) {
    const bins=Array.from({length:res*res},()=>[]);
    function locate(p) {
      const d=(p[axis]-eye[axis])*sign;
      if(d<=0) return;
      return [(p[u]-eye[u])/d,(p[w]-eye[w])/d];
    }
    for(let i=model.wallStart;i<model.wallEnd;i++) {
      const p=v(positions,i), xy=locate(p);
      if(!xy || Math.max(...xy.map(Math.abs))>1) continue;
      const distance=p.distanceTo(eye);
      const ray=new Ray(eye,p.sub(eye).normalize());
      bins[bin(xy[0])*res+bin(xy[1])].push({i,ray,distance});
    }
    const chart=points.map(locate);
    const f=guide.indices;
    for(let k=0;k<f.length;k+=3) {
      const a=f[k],b=f[k+1],c=f[k+2];
      const A=chart[a],B=chart[b],C=chart[c];
      if(!A || !B || !C) continue;
      const x1=bin(Math.max(A[0],B[0],C[0])), y1=bin(Math.max(A[1],B[1],C[1]));
      for(let x=bin(Math.min(A[0],B[0],C[0]));x<=x1;x++) {
        for(let y=bin(Math.min(A[1],B[1],C[1]));y<=y1;y++) {
          for(const {i,ray,distance} of bins[x*res+y]) {
            if(!ray.intersectTriangle(points[a],points[b],points[c],false,hit)) continue;
            assert(hit.distanceTo(eye)-distance>.08,'Fill covers rock at '+i);
            covered.add(i);
          }
        }
      }
    }
  }
  assert.equal(covered.size,model.wallEnd-model.wallStart);
});

test('BH-019 and BH-020 orient cap, front, deck and two different ends into the light',async () => {
  const face=t=>new Triangle(...t).getNormal(new Vector3());
  const {positions}=await parsed;
  const {landing}=model.guide(positions);
  const normals=triangles(landing).map(face);
  const stair=normals.slice(0,landing.jambStart),sides=normals.slice(landing.jambStart);
  assert.equal(sides.length,28);
  // At the foot the near wall turns back toward the pool for two
  // faces. The remaining panels face into the recess on both sides.
  for(const [i,n] of sides.entries()) {
    if(i===0 || i===2)assert(n.x>.99);
    else assert(i%2?n.z>.25:n.z<-.25,n.toArray());
  }
  const top=stair.filter(n=>n.y>.95), straight=stair.filter(n=>n.x>.9);
  assert(top.length>60 && straight.length>125);
  assert.equal(top.length+straight.length+2,stair.length);
  assert.equal(stair.filter(n=>n.z>.9).length,1);
  assert.equal(stair.filter(n=>n.z<-.9).length,1);
  const wall=triangles(model.eastEntry());
  for(let i=0;i<10;i++){
    const j=i?50+8*i:48;
    for(const k of [j,j+1]) {
      const center=new Vector3(model.cx,0,model.cz);
      assert(face(wall[k]).dot(center.sub(wall[k][0]))>0);
      assert(face(wall[k+4]).y>.96 && face(wall[k+6]).y<-.99);
    }
  }
});

test('BH-021 one buoy and three suspended bars on a single taut line', async () => {
  const {buoy,top,bars,cords,foot,tail}=model.descent();
  const {positions}=await parsed;
  const {ties}=model.equipment(positions);
  for(let i=3;i<ties.length;i+=6) assert(vector(buoy).distanceTo(v(ties,i/3))>2);
  assert(buoy[0]>model.cx+.225 && buoy[1]>0 && foot[1]<-22);
  assert.equal(bars.length,3);
  assert.equal(cords.length,16);
  assert.deepEqual(top,[buoy[0],0,buoy[2]]);
  let prev=top;
  for(const [i,bar] of bars.entries()) {
    const [p,q]=bar.tips.map(vector);
    const mid=vector(bar.center);
    assert.equal(mid.y,[-5.24,-11.01,-17.04][i]);
    assert(Math.abs(p.distanceTo(q)-[.93,.93,.87][i])<1e-5 && p.y===q.y);
    assert(p.clone().lerp(q,.5).distanceTo(mid)<1e-6);
    // The single, straight drawing still follows the observations
    // at their three heights. Preserve the split cord attachments.
    const chord=new T.Line3(vector(top),vector(foot));
    for (const point of [bar.above,bar.center,bar.below]) {
      const pos=vector(point);
      const hit=chord.closestPointToPoint(pos,true,new Vector3());
      assert(pos.distanceTo(hit)<1e-6,'A bar or junction kinks the line');
    }
    assert(p.x<model.cx && q.x>model.cx);
    assert(Math.abs((model.cx-p.x)/(q.x-p.x)-[.259,.392,.705][i])<.012);
    assert(Math.abs(vector(bar.above).y-mid.y-[.78,.77,.70][i])<1e-5);
    assert(Math.abs(mid.y-vector(bar.below).y-[.77,.78,.67][i])<1e-5);
    const [to,a,b,c,d]=cords.slice(5*i,5*i+5);
    assert.deepEqual(to,[prev,bar.above]);
    assert.deepEqual([a[0],b[0],c[1],d[1]],[bar.above,bar.above,bar.below,bar.below]);
    assert.deepEqual([a[1],b[1]],[c[0],d[0]]);
    assert(a[0][1]>p.y && c[1][1]<p.y);
    assert(Math.abs(p.distanceTo(vector(a[1]))-.05)<1e-6);
    assert(Math.abs(q.distanceTo(vector(b[1]))-.05)<1e-6);
    prev=bar.below;
  }
  assert.deepEqual(cords.at(-1),[prev,foot]);
  // First and last separate fits of the line's contact with the slab.
  for(const pick of [[10.94,-22.07,-4.97],[10.98,-21.99,-4.92]]) {
    assert(vector(foot).distanceTo(vector(pick))<.065);
  }
  assert.equal(tail.length,4);
  prev=foot;
  for(const [start,end] of tail) {
    assert.deepEqual(start,prev);
    assert(end[1]<start[1] && vector(end).distanceTo(vector(start))<.09);
    prev=end;
  }
  assert(vector(tail[1][1]).distanceTo(vector([10.891,-22.141,-4.909]))<.001);
  assert.deepEqual(prev,[10.852,-22.273,-4.918]);
  // The earlier estimate hid every point of the bend from both angles.
  const hull=mesh(model.guide((await parsed).positions));
  for(const eye of [vector([model.cx,-9,model.cz]),vector(top)]) {
    for(const point of [foot,...tail.map(s=>s[1])]) {
      const q=vector(point);
      const extra=look(eye,q).intersectObject(hull)[0].distance-eye.distanceTo(q);
      assert(extra>.01 && extra<.22,'clearance behind bend '+extra);
    }
  }
});

test('BH-021 the shipping renderer assembles and cuts the descent gear with the frames', async () => {
  require('../explore/scene.js');
  const scene=new T.Scene();
  const change=globalThis.buildBasin(T,model,await parsed,scene,1);
  const part=k=>scene.getObjectByName(k);
  const body=part('Descent line'), cut=part('Blue Hole').material.uniforms.cut;
  assert(body.geometry.attributes.position.array.every(Number.isFinite));
  assert.equal(body.material.uniforms.cut,cut);
  const {bars,cords,tail}=model.descent();
  for(const [key,points] of [['Descent bars',bars.flatMap(b=>b.tips)],['Descent cords',cords.concat(tail).flat()]]) {
    const strokes=part(key).geometry.attributes.position;
    assert.equal(strokes.count,points.length);
    points.forEach((p,i)=>assert(new Vector3().fromBufferAttribute(strokes,i).distanceTo(vector(p))<2e-6));
  }
  // A ray through each retained and clipped portion hits the corresponding
  // solid bar. Its clipping plane must match the line and outline strokes.
  for(const bar of bars) {
    const [p,q]=bar.tips.map(vector);
    const fraction=(model.cx-p.x)/(q.x-p.x);
    for(const t of [fraction/2,(1+fraction)/2]) {
      const point=p.clone().lerp(q,t);
      const ray=new T.Raycaster(point.clone().add(new Vector3(0,.08,0)),new Vector3(0,-1,0),0,.12);
      const hits=ray.intersectObject(body,false);
      assert(hits.length && hits.some(h=>Math.abs(h.point.y-point.y)<.023));
      assert.equal(hits[0].point.x<=model.cx,t<fraction);
    }
  }
  assert.equal(part('Descent bars').geometry.attributes.position.count,6);
  assert.equal(part('Descent cords').geometry.attributes.position.count,40);
  for(const active of [true,false,true]) {
    change(active,true);
    assert.equal(cut.value,Number(active));
    for(const name of ['Descent bars','Descent cords']) {
      const planes=part(name).material.clippingPlanes;
      assert.equal(planes.length,Number(active));
      if(active) assert.equal(planes[0].constant,model.cx);
    }
  }
});

test('BH-010 a chosen place wins a collision, and a cut-away buoy no longer suppresses other pins',async () => {
  const {runInNewContext}=require('node:vm');
  const ctx={SpringAtlas:{centers:()=>[[4,-6,4],[12,-7,3]]}};
  runInNewContext(readFileSync(join(__dirname,'../explore/places.js'),'utf8'),ctx);
  const {names,arrange}=ctx.SpringPlaces;
  const pins=names.map(()=>({offsetWidth:88,offsetHeight:32,setAttribute(){},
    classList:{remove(){},add(){},toggle(){}},lastChild:{textContent:''},style:{setProperty(){}}}));
  const world={T,model,data:await parsed,end:[2,-26,-2]};
  // Project every label onto one point. This tests actual priority,
  // independently of the guide order and any one phone layout.
  const state={width:390,height:680,plan:'landmark',cut:false,project:()=>({x:195,y:350,visible:true})};
  const draw=active=>arrange(world,pins,state,{enabled:true,fill:true,metric:true,top:32,bottom:50,active});
  for(const key of ['entry','ledge','east','lip','red','white','line','slab','wall','shelf','grate']) {
    const i=names.indexOf(key);
    draw(i);
    assert(!pins[i].hidden,key);
    assert.equal(pins.filter(pin=>!pin.hidden).length,1);
  }
  state.cut=true;
  draw(names.indexOf('slab'));
  assert(pins[names.indexOf('slab')].hidden);
  draw(names.indexOf('wall'));
  assert(pins[names.indexOf('wall')].hidden);
  assert(pins.some(pin=>!pin.hidden));
  draw(names.indexOf('line'));
  assert(pins[names.indexOf('line')].hidden);
  assert(pins.some(pin=>!pin.hidden));
});

// BH-022 matches the photographed (open-water) face of each span. Retain
// hidden intervals, not a rectangular grid extrapolated through the cover.
const spans=[
  [[-13.095,-27.469,3.579],[-11.355,-27.196,3.881],.055],
  [[-12.985,-27.502,3.340],[-12.585,-27.439,3.410],.055],
  [[-11.950,-27.339,3.520],[-11.265,-27.232,3.639],.055],
  [[-11.881,-27.378,3.275],[-11.486,-27.316,3.343],.055],
  [[-12.196,-27.428,3.220],[-12.036,-27.403,3.248],.055],
  [[-12.166,-27.473,2.968],[-11.606,-27.385,3.065],.040],
  [[-12.055,-27.251,4.040],[-12.000,-27.297,3.769],.050],
  [[-12.055,-27.251,4.040],[-11.870,-27.222,4.072],.050],
  [[-11.955,-27.340,3.519],[-11.906,-27.382,3.270],.045],
  [[-12.735,-27.413,3.641],[-12.690,-27.451,3.415],.055]
];
const display=([x,y,z])=>new Vector3(z,y,-x);
function checkSpans(positions) {
  for(const [i,[a,b,width]] of spans.entries()) {
    const k=model.grateStart+i*8;
    for(const j of [0,4]) {
      const x=v(positions,k+j+1), y=v(positions,k+j+3);
      assert(Math.abs(x.distanceTo(y)-width)<.00001,'width');
      assert(Math.abs(x.distanceTo(v(positions,k+j))-.035)<.00001,'illustrated thickness');
      assert(x.lerp(y,.5).distanceTo(display(j?b:a))<.00001,'endpoint');
    }
  }
}

test('BH-022 metal, cover and backing use the fitted exterior, distinct from rock and depth',async()=>{
  const data=await parsed, p=data.positions;
  assert.equal(model.grateStart,238878);
  checkSpans(p);
  const floor=vector(model.lowPoint(p)), mark=vector(model.gratePoint(p));
  assert(mark.distanceTo(display([-11.6623,-27.29406,3.56998]))<.00001);
  assert(floor.distanceTo(display([-10.28617,-26.89393,3.694]))<.0001);
  assert(mark.y<floor.y && floor.y< -26.89);
  assert.equal(Math.round(-mark.y/.3048),90);
  assert.equal(Math.round(-floor.y/.3048),88);
  for(let i=model.grateStart;i<model.vertices;i++) {
    const x=v(p,i);
    assert(!model.underwater(i));
    assert(x.x < model.cx-6 && x.y< -23-.32);
    assert(Math.hypot(x.x-model.cx,x.z-model.cz)>8.6+.32);
  }
  const surface=mesh(data);
  for(const eye of [vector([4.04,-25.04,10.39]),vector([model.cx,-9,model.cz])]) {
    const hit=look(eye,mark).intersectObject(surface)[0];
    assert(hit.point.distanceTo(mark)<.0001);
    assert(hit.faceIndex>=384412 && hit.faceIndex<384532);
  }
  const shifted=p.slice();
  for(let i=model.grateStart;i<model.vertices;i++) shifted[3*i]+=.257;
  assert.throws(()=>checkSpans(shifted),/endpoint/);
  assert.equal(model.gratePoint(shifted)[1],mark.y);
  assert.deepEqual(model.lowPoint(shifted),floor.toArray());
});

test('BH-022 hatched floor stays behind the visible spans and adjacent filmed rock',async()=>{
  const {positions:p}=await parsed, g=model.guide(p);
  const hull=mesh(g), eye=vector([4.04,-25.04,10.39]);
  const front=q=>look(eye,q).intersectObject(hull)[0]?.distance-q.distanceTo(eye);
  for(const [a,b] of spans) for(let i=0;i<=10;i++) {
    const gap=front(display(a).lerp(display(b),i/10));
    assert(gap>.005 && gap<.4,'strip clearance '+gap);
  }
  for(let i=166577;i<166999;i+=7)
    assert(front(v(p,i))>.001,'rock '+i);
});

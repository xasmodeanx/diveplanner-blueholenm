// BH-014. The swimmer always sees the intact pool. A small sphere sweeps in
// steps less than its radius. The conservative envelope and the backfill both
// stop travel through a missing patch. Neither is evidence of true clearance.
function springBoundary(world) {
  // The first visible frame can reject a material that loaded while
  // estimates were hidden. Always test the surface that survived.
  let geometry, permits;
  return point=>{
    if(geometry!==world.hull.geometry) {
      geometry=world.hull.geometry;
      permits=swimSpace(world);
    }
    return permits(point);
  };
}
function swimSpace(world) {
  const {T, model:m} = world;
  const key = (i,j,k) => (i+50)*10000+(j+50)*100+k+50;
  const buckets = new Map(), size=.32, tri = new T.Triangle(), nearest=new T.Vector3();
  for (const obj of [world.rock,world.hull,world.joins,world.landing,world.east,world.line,world.fixture].filter(Boolean)) {
    const xyz=obj.geometry.getAttribute('position').array, idx=obj.geometry.index.array;
    // Entering from evidence mode restores fill. Collide against that
    // same interior, the dry range and the original equipment.
    for(let f=0;f<idx.length;f+=3) {
      if (obj===world.rock && world.clip?.gear && f<3*m.terrainFaces &&
          (f<3*m.dryStart || f>=3*m.dryEnd)) continue;
      const a=idx[f]*3, b=idx[f+1]*3, c=idx[f+2]*3;
      if (a===b) continue;
      const x=Math.min(xyz[a],xyz[b],xyz[c]), X=Math.max(xyz[a],xyz[b],xyz[c]);
      const y=Math.min(xyz[a+1],xyz[b+1],xyz[c+1]), Y=Math.max(xyz[a+1],xyz[b+1],xyz[c+1]);
      const z=Math.min(xyz[a+2],xyz[b+2],xyz[c+2]), Z=Math.max(xyz[a+2],xyz[b+2],xyz[c+2]);
      if (x>m.cx+10 || X<m.cx-10 || y>.4 || Y<-24 || z>m.cz+10 || Z<m.cz-10) continue;
      for(let i=Math.floor(x-size);i<=X+size;i++) for(let j=Math.floor(y-size);j<=Y+size;j++)
        for(let k=Math.floor(z-size);k<=Z+size;k++) {
          const id=key(i,j,k);
          let table=buckets.get(id);
          if (!table) buckets.set(id,table=[]);
          table.push(xyz,a,b,c);
        }
    }
  }
  return p => {
    if (p.y>0 || p.y< -23 || Math.hypot(p.x-m.cx,p.z-m.cz)>8.6) return false;
    const table=buckets.get(key(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z)));
    if (!table) return true;
    for(let i=0;i<table.length;i+=4){
      const xyz=table[i];
      tri.a.fromArray(xyz,table[i+1]);tri.b.fromArray(xyz,table[i+2]);tri.c.fromArray(xyz,table[i+3]);
      tri.closestPointToPoint(p,nearest);
      if (nearest.distanceToSquared(p)<size*size) return false;
    }
    return true;
  };
}

function createSpringSwim(world, ui, finish) {
  const { $,show,report }=ui;
  const { T,model:m,canvas }=world;
  const compass=$('bearings'), glass=$('swim-map'), controller=new AbortController();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:controller.signal});
  const eye = new T.Vector3(), heading = new T.Vector3(), aim = new T.Vector3();
  const allowed=springBoundary(world);
  const gauge=BuddyInstrument.freeSwim(Spring.ascentMPerMinute);
  let pitch, yaw, moving=false, touch, lastSecond=-1, dirty=true, atSurface=false, wasMoving=false;
  let wet=$('water').selectedIndex===1, lamp=world.night, view=0;
  const keys=new Set();
  const places=[[m.cx-5,-1.2,m.cz+1,.04,-.47],[m.cx,-4,m.cz-1,.95,-.62],
    [m.cx-1,-9,m.cz-.8,-1.86,-.15],[m.cx,-15,m.cz,2.11,-.43],[m.cx,-20,m.cz,2.63,-.61]];
  const value = d => (d/(CoveSettings.metric()?1:.3048)).toFixed(1)+(CoveSettings.metric()?' m':' ft');
  const resume = ()=> {glass.close();canvas.focus({preventScroll:true});};
  const paused=()=>glass.open||$('definition').open||document.hidden||!document.hasFocus();
  function place(i) {
    const [x,y,z,a,b]=places[i];
    eye.set(x,y,z);
    if(!allowed(eye)) eye.set(m.cx,-1.3,m.cz);
    yaw=a; pitch=b; dirty=true;lastSecond=-1;
  }
  function halt() {keys.clear();touch=null;moving=false;}
  function move(dt) {
    let go=false;
    const steps = Math.ceil(dt/.055);
    for(let i=0;i<steps;i++) {
      const next=aim.copy(eye).addScaledVector(heading,1.25*dt/steps);
      next.y=Math.min(0,next.y);
      if(!allowed(next)) break;
      eye.copy(next); go=true;
    }
    $('swim-tip').textContent=go?'Release to stop · Drag to steer':'Edge of practice area · Turn toward open water';
    dirty ||= go;
  }
  function instruments(s) {
    const seconds=Math.floor(s.seconds);
    $('elapsed').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    $('gas-left').textContent=CoveSettings.metric()?(s.psi*DiveProfile.psiBar).toFixed(1)+' bar':Math.round(s.psi)+' psi';
    const surface=s.metres===0;
    if(seconds!==lastSecond || surface!==atSurface){
      atSurface=surface;
      lastSecond=seconds;
      const n=gauge.projection();
      $('no-stop').textContent=surface?'Surface':n.status==='boundary'?n.minutes+' min':n.status==='capped'?'≥99 min':'Limit exceeded';
    }
    const message=s.low?(surface?'Low gas · Exit this swim':'Low gas · Surface or exit this swim'):'';
    const warning=$('swim-warning');
    if (warning.textContent!==message) warning.textContent=message;
    const bearing=Math.round(360+(Math.atan2(Math.sin(yaw)*SpringAtlas.north[0]-
      Math.cos(yaw)*SpringAtlas.north[1],Math.cos(yaw)*SpringAtlas.north[0]+Math.sin(yaw)*SpringAtlas.north[1]))*180/Math.PI)%360;
    const label='≈'+String(bearing).padStart(3,'0')+'°';
    $('view-depth').textContent=surface?'Surface':'≈'+value(s.metres);
    $('water-temp').textContent='SIM';
    $('instruments').setAttribute('aria-label','Simulated depth '+value(s.metres)+' · estimated bearing '+bearing+' degrees');
    compass.width=320; compass.height=98;
    const c=compass.getContext('2d');
    compass.hidden=!c;
    if (!c) return;
    c.fillStyle='#dcfcff';c.textAlign='center';c.font='bold 30px system-ui';c.fillText(label,160,34);
    c.font='bold 18px system-ui';
    const letters=['N','NE','E','SE','S','SW','W','NW'];
    for(let i=-9;i<=9;i++){
      const d=(Math.round(bearing/5)+i)*5;
      const x=160+(d-bearing)*3.7;
      c.fillRect(x,46,2,d%15?7:16);
      if(!(d%45)) c.fillText(letters[((d/45)%8+8)%8],x,86);
    }
    c.fillStyle='#ffb259';c.fillRect(158,40,4,26);
  }
  function step(dt,force=false) {
    if(paused()&&!force) {
      halt();
      if(!wasMoving)return;
      dt=0;
    }
    const steer=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);
    const tilt=(keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0);
    if(steer||tilt){yaw+=steer*dt*1.4;pitch+=tilt*dt;dirty=true;}
    pitch=T.MathUtils.clamp(pitch,-1.54,1.54);
    heading.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch));
    const forward=moving||keys.has('w')||keys.has('W');
    if(forward)move(Math.min(.25,dt));
    const state=gauge.step(-eye.y,dt);
    if(state.end){finish();report('Your simulated swim ended at low gas. You’re back over the spring.');return;}
    // Paint the first stationary frame at full resolution. A held key
    // at the boundary and an idle view need no further scene draws.
    if (force||dirty||Math.floor(state.seconds)!==lastSecond)
      instruments(state);
    if (dirty||force||wasMoving) {
      wasMoving=dirty && !!(steer||tilt||forward);
      world.firstPerson(eye,aim.copy(eye).add(heading),
        {haze:wet?1.6/+$('swim-range').value:0,torch:lamp,fov:78,moving:wasMoving});
      dirty=false;
    }
  }
  function pointerUp(e) {
    if(touch?.id!==e.pointerId) return;
    halt();
    $('swim-tip').textContent='Hold to swim · Drag to steer';
  }
  listen(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0) return halt();
    touch={id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId); moving=true;
  });
  listen(canvas,'pointermove',e=>{
    if(e.pointerId!==touch?.id) return;
    yaw-=(e.clientX-touch.x)*.007;
    pitch+=(e.clientY-touch.y)*.007;
    touch.x=e.clientX; touch.y=e.clientY;dirty=true;
  });
  for(const name of ['pointercancel','pointerup','lostpointercapture'])listen(canvas,name,pointerUp);
  listen(window,'blur',halt);listen(document,'visibilitychange',halt);
  listen(document,'keydown',e=>{
    if(paused()||e.ctrlKey||e.metaKey||e.altKey) return;
    if(['w','W','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();keys.add(e.key);
    }
  });
  listen(document,'keyup',e=>keys.delete(e.key));
  function pocket() {
    $('wet').setAttribute('aria-pressed',String(wet));
    $('lamp').setAttribute('aria-pressed',String(lamp));
    show('swim-visibility',wet);
    show('season-tip',!wet);
    $('swim-distance').textContent=value(+$('swim-range').value);
  }
  function openPocket() {
    halt();
    pocket();
    const chart=$('pocket-chart');
    chart.width=650; chart.height=388;
    chart.hidden=!SpringAtlas.draw(chart,{guest:eye});
    const where=eye.y===0?'At the surface':'≈'+value(-eye.y)+' below the surface';
    $('pocket-reading').textContent=where+(chart.hidden?' · map unavailable':' · approximate north');
    glass.showModal();
    glass.scrollTop=0;
  }
  listen($('pocket'),'click',openPocket);
  // The stationary frame may already have drawn while the dialog was
  // open. Apply the chosen visibility and light on either way out.
  listen(glass,'close',()=>{dirty=true;});
  listen($('resume-swim'),'click',resume);
  listen($('wet'),'click',()=>{wet=!wet;pocket();});
  listen($('lamp'),'click',()=>{lamp=!lamp;pocket();});
  listen($('swim-range'),'input',pocket);
  listen($('swim-auto'),'click',()=>{$('swim-range').value=10;pocket();});
  listen($('reset-v'),'click',()=>{place(0);resume();});
  listen($('find'),'click',()=>{view=1+view%(places.length-1);place(view);resume();});
  place(0);
  return {step,paused,dispose(){halt();controller.abort();glass.close();}};
}

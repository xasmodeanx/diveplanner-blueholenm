// BH-010–014, BH-018. The map, the section and both first-person experiences
// use one model, one renderer and one camera. Changing the parent canvas leaves
// the underlying position and index arrays intact.
globalThis.SpringScene = (() => {
  'use strict';
  let cache,attempt=0;
  // BH-008. Bound both network assets and the decoded tile stream.
  async function receive(stream,size) {
    const reader=stream.getReader();
    const bytes=new Uint8Array(size);
    let used=0;
    try {
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        if(used+value.length>size)throw Error('Extra asset data');
        bytes.set(value,used);
        used+=value.length;
      }
      if(used!==size)throw Error('Truncated asset');
      return bytes;
    } catch(err) {
      reader.cancel().catch(()=>{});
      throw err;
    } finally { reader.releaseLock(); }
  }
  async function asset(name,ref,signal) {
    // BH-008. File and web editions share the same checks. A missing
    // inline asset must never trigger a network request.
    if(globalThis.document?.documentElement?.dataset?.portable==='true') {
      const id={'wall.bin':'wall-bytes','joins.bin':'join-bytes','rim.bin':'rim-bytes','grounds.bin':'grounds-bytes','blue-hole.glb':'basin-bytes'}[name];
      if(!id)throw Error('Unknown local asset');
      const data=document.getElementById(id)?.textContent;
      if(data?.length!==4*Math.ceil(ref.size/3))throw Error('Invalid local asset');
      const raw=atob(data);
      if(raw.length!==ref.size)throw Error('Invalid asset length');
      const bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      return bytes;
    }
    const response=await fetch('./explore/'+name+'?revision='+ref.digest.slice(0,12),
      {signal,mode:'same-origin',redirect:'error',credentials:'omit'});
    if(!response.ok)throw Error('Asset unavailable');
    return receive(response.body,ref.size);
  }
  async function load(model) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),30000);
    try {
      const data=await asset('blue-hole.glb',model,controller.signal);
      return await model.decode(data.buffer);
    } finally {
      clearTimeout(timer);
    }
  }

  async function open(get, update, failed, selected) {
    const model = globalThis.BlueHole;
    if (!model || !globalThis.buildBasin) throw Error('Model reader unavailable');
    let timer;
    try {
      // The module map remembers a failed import, including a failed fetch.
      // Give a user-requested retry a fresh local URL.
      const key=attempt ? '?retry=' + attempt : '';
      const current=++attempt;
      const libs = async () => {
        if(globalThis.document?.documentElement?.dataset?.portable==='true' && !globalThis.THREE?.OrbitControls)
          throw Error('Local graphics unavailable');
        if (!globalThis.THREE) await import('../vendor/three.min.js'+key);
        if (!globalThis.THREE?.OrbitControls) await import('../vendor/OrbitControls.js'+key);
      };
      if (!cache || cache.digest!==model.digest) {
        const entry={digest:model.digest, promise:load(model)};
        cache=entry;
        entry.promise.catch(()=>{if(cache===entry)cache=null;});
      }
      const [data] = await Promise.race([Promise.all([cache.promise,libs()]),
        new Promise((_,reject)=>{timer = setTimeout(()=>reject(Error('Startup timed out')),32000);})]);
      // A late read must never replace a newer scene or its atlas.
      if(current!==attempt || model!==globalThis.BlueHole || cache?.digest!==model.digest)
        throw Error('The model changed while loading');
      return mount(globalThis.THREE, model, data, get, update, failed, false, selected);
    } finally {
      clearTimeout(timer);
    }
  }

  // BH-014. The estimates can cover real terrain but cannot be measured.
  // The fitted mesh and fallback expose only the basin side of each
  // triangle. Retain the smooth-normal check only for comparisons with
  // the older, double-sided construction guide.
  function opaqueWall(T,wall,point,corners,direction) {
    const {position,normal}=wall.geometry.attributes;
    const v=i=>new T.Vector3().fromBufferAttribute(position,i);
    const triangle=corners.map(v);
    const n=T.Triangle.getNormal(...triangle,new T.Vector3());
    if(n.dot(direction)<=0)return false;
    if(wall.material.side===T.BackSide)return true;
    const center=wall.material.uniforms?.center?.value;
    if(!center || (point.x-center.x)*direction.x+(point.z-center.y)*direction.z>=0)return true;
    const weights=T.Triangle.getBarycoord(point,...triangle,new T.Vector3()).toArray();
    n.set(0,0,0);
    corners.forEach((i,j)=>n.addScaledVector(new T.Vector3().fromBufferAttribute(normal,i),weights[j]));
    return n.normalize().dot(direction)>=.02;
  }
  // Same dry-land crop as the rock shader. The historical grid
  // continues well past the visible edge, even with estimates hidden.
  function cropped(part,point){
    const rim=part.userData?.groundCrop;
    return rim && point.y>0 && Math.hypot(point.x-rim.x,point.z-rim.z)>rim.radius;
  }
  function visibleHit(T, ray, objects, limit, wall) {
    for (const hit of ray.intersectObjects(objects,false)) {
      if(hit.point.x>limit || cropped(hit.object,hit.point)) continue;
      if(hit.object===wall) {
        const {a,b,c}=hit.face;
        if(!opaqueWall(T,wall,hit.point,[a,b,c],ray.ray.direction)) continue;
      }
      return hit;
    }
  }

  // BH-022. In the section a dashed leader locates the grate even when a
  // nearer ledge covers it. Elsewhere a solid dot must actually touch the
  // visible strip. Skip whole blocks of nearby faces before testing a ray.
  // The indexed rock, estimate, equipment and entry meshes use world coordinates.
  function obscured(T,rock,hull,marker,...other) {
    const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), hit=new T.Vector3();
    const ray=new T.Ray(), direction=new T.Vector3();
    let groups;
    function blocks(obj) {
      const {attributes,index}=obj.geometry, pos=attributes.position;
      const result=[];
      const {start,count}=obj.geometry.drawRange;
      const stop=Math.min(index.count,start+count);
      for(let i=start;i<stop;i+=3*64) {
        const end=Math.min(stop,i+3*64), box=new T.Box3();
        for(let j=i;j<end;j++) box.expandByPoint(a.fromBufferAttribute(pos,index.array[j]));
        result.push({box,start:i,end});
      }
      return {obj,pos,ids:index.array,blocks:result};
    }
    return (eye,limit,target=marker)=>{
      if(!groups) groups=[rock,hull,...other].filter(Boolean).map(blocks);
      const stop=target.distanceTo(eye)-.001;
      ray.set(eye,direction.subVectors(target,eye).normalize());
      for(const group of groups) {
        const {obj,pos,ids}=group;
        if(!obj.visible) continue;
        for(const block of group.blocks) {
          if(block.box.min.x>limit || !ray.intersectsBox(block.box)) continue;
          for(let i=block.start;i<block.end;i+=3) {
            const ia=ids[i], ib=ids[i+1], ic=ids[i+2];
            if(ia===ib)continue;
            a.fromBufferAttribute(pos,ia); b.fromBufferAttribute(pos,ib); c.fromBufferAttribute(pos,ic);
            if(!ray.intersectTriangle(a,b,c,false,hit) || hit.x>limit || cropped(obj,hit) || hit.distanceTo(eye)>=stop) continue;
            if((obj!==hull && obj.material?.side!==T.BackSide) || opaqueWall(T,obj,hit,[ia,ib,ic],direction)) return true;
          }
        }
      }
      return false;
    };
  }

  function mount(T, model, data, get, update, failed, preview=false, selected) {
    // Never draw the paths and buildings on invented level ground.
    if(!globalThis.SpringGround || !globalThis.createSpringLandscape)
      throw Error('Surrounding land unavailable');
    if(!model.bedding)throw Error('Incompatible basin model');
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role','img');
    if(preview) canvas.setAttribute('aria-describedby','key limit');
    const cutNote=get('section-note');
    const trainingNote=cutNote.textContent;
    const map = get('map'), focus = get('focus'), rail = get('rail');
    const abort = new AbortController();
    const listen = (el, type, fn, opts = {}) => el.addEventListener(type, fn, {...opts, signal:abort.signal});
    let stopped = false, cinema = false, measuring, resizeObserver, released = false;
    let cut = false, night = false, plan = 'above', pausedPose, subject;
    let groundsKey, groundsGuide;
    let lastW = 0, lastH = 0, onSize;
    const north = SpringAtlas.north, pair = [];
    const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
    const ratio = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(ratio);
    renderer.localClippingEnabled = true;
    if (!renderer.capabilities.isWebGL2 &&
        (!renderer.extensions.get('OES_element_index_uint') || !renderer.extensions.get('OES_standard_derivatives')))
      throw Error('Missing mesh or shader capability');
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(39,1,.045,400);
    const surface=get('orbit');
    // Starting a rotation or pinch on a label works just like clear water.
    // OrbitControls cancels the native touch click. Restore only a single
    // stationary tap on that same label, leaving native keyboard clicks alone.
    const orbit = new T.OrbitControls(camera,surface);
    let tap;
    listen(surface,'touchstart',e=>{
      const pin=e.target.closest('#pins button, #grounds-labels button');
      const {clientX:x,clientY:y}=e.touches[0];
      tap=pin && e.touches.length===1 ? {pin,x,y} : null;
    });
    listen(surface,'touchmove',e=>{
      if(tap && (e.touches.length!==1 ||
        Math.hypot(e.touches[0].clientX-tap.x,e.touches[0].clientY-tap.y)>8)) tap=null;
    });
    listen(surface,'touchcancel',()=>{tap=null;dragging=false;});
    listen(surface,'pointercancel',()=>{mouse=null;dragging=false;});
    listen(surface,'touchend',e=>{
      const selected=tap;
      tap=null;
      if(!selected || !orbit.enabled || e.touches.length) return;
      const {clientX:x,clientY:y}=e.changedTouches[0];
      if(!selected.pin.hidden && Math.hypot(x-selected.x,y-selected.y)<=8 &&
          selected.pin.contains(document.elementFromPoint(x,y))) selected.pin.click();
    });
    let mouse;
    listen(surface,'pointerdown',e=>{
      mouse=e.pointerType==='mouse' ? [e.clientX,e.clientY] : null;
    });
    listen(surface,'click',e=>{
      if(e.detail && mouse && Math.hypot(e.clientX-mouse[0],e.clientY-mouse[1])>8)
        e.stopPropagation();
      mouse=null;
    },{capture:true});
    orbit.minDistance = 1.2;
    orbit.maxPolarAngle = Math.PI - .03;
    orbit.minPolarAngle = .005;
    orbit.rotateSpeed = .68;

    const sky = {light:{value:0}, haze:{value:0}, contours:{value:1}, immersive:{value:0}, torch:{value:0}};
    sky.wall=globalThis.SpringWall?.create(T,renderer,model);
    const clip = window.buildBasin(T,model,data,scene,ratio,sky);
    if(!clip.density || !clip.gear) {
      // A tab opened during an update can still have the old renderer.
      abort.abort();
      orbit.dispose();
      sky.wall?.dispose();
      renderer.dispose();
      throw Error('Incompatible basin renderer');
    }
    const rock = scene.getObjectByName('Blue Hole');
    const landing = scene.getObjectByName('Entry platform');
    const east = scene.getObjectByName('East entry');
    const line = scene.getObjectByName('Descent line');
    const fixture = scene.getObjectByName('Round fixture');
    const hull = scene.getObjectByName('Estimated outline');
    const ground = scene.getObjectByName('Lined ground estimate');
    const {cx,cz} = model;
    const end = model.lowPoint(data.positions);
    const marker = new T.Vector3(...model.gratePoint(data.positions));
    const wall = new T.Vector3(...model.wallPoint(data.positions));
    const slab = new T.Vector3(...model.slabPoint(data.positions));
    const cap=model.fixture();
    const lid=new T.Vector3(...cap.mark), normal=new T.Vector3(...cap.up);
    const exterior = new T.Vector3(-.1888,.9746,.1204);
    // A guide label indicates the visible face, never the rear of the barrier.
    // A late cliff layer replaces the scene's private display index.
    // Rebuild occlusion blocks after attach, hide and rollback.
    let blocker, pickVersion=-1, pickFill;
    function blocked(...args) {
      if(pickVersion!==rock.geometry.index.version || pickFill!==hull.visible || !blocker){
        blocker=obscured(T,rock,hull,marker,line,landing,east,fixture,clip.rim,clip.joins,clip.gear);
        pickFill=hull.visible;
        pickVersion=rock.geometry.index.version;
      }
      return blocker(...args);
    }
    const grateBehind=()=>camera.position.clone().sub(marker).dot(exterior)<.02 ||
      blocked(camera.position,cut ? cx+.0001 : Infinity);
    const floor=new T.Vector3(...end);
    const simplified=()=>hull.visible && !clip.joins;
    const floorBehind=()=>simplified() || blocked(camera.position,cut?cx+.0001:Infinity,floor);
    const wallBehind=key=>cut || (key!=='lid' && simplified()) ||
      (key==='lid' && camera.position.clone().sub(lid).dot(normal)<.02) ||
      blocked(camera.position,Infinity,key==='slab'?slab:key==='lid'?lid:wall);
    let homeDistance, frame = 0;
    const cancel = () => { cancelAnimationFrame(frame); frame = 0; };
    const displacement = new T.Vector3();
    function constrain() {
      // Keep the orbit target on the site after touch, keyboard and trackpad pans.
      const target = orbit.target;
      if(groundsKey)groundsGuide.constrain(displacement);
      else displacement.set(T.MathUtils.clamp(target.x,cx-20,cx+20),
        T.MathUtils.clamp(target.y,end[1],0),T.MathUtils.clamp(target.z,cz-17,cz+17)).sub(target);
      if (displacement.lengthSq()) {
        target.add(displacement);
        camera.position.add(displacement);
      }
    }

    const metric = () => preview ? get('units').textContent==='m' : CoveSettings.metric();
    function dimensions() {
      // CSS can leave a fraction of a pixel after a phone turns. Keep
      // labels and picking in that coordinate space through projection.
      const {width:w,height:h}=canvas.getBoundingClientRect();
      return { w, h };
    }
    function project(point) {
      const p = point.clone().project(camera);
      return { x:(1+p.x)*lastW*.5, y:(1-p.y)*lastH*.5,
        visible:p.z>-1 && p.z<1 && Math.abs(p.x)<1 && Math.abs(p.y)<1 };
    }
    function heading() {
      const forward = camera.getWorldDirection(new T.Vector3());
      const angle = Math.atan2(-forward.x*north[1]+forward.z*north[0],
                               forward.x*north[0]+forward.z*north[1]);
      return (360 + angle*180/Math.PI) % 360;
    }
    // BH-024. The connected interior can arrive after the first frame.
    // Keep a running swim's collision buckets and visible solids in sync.
    const joinRequest = new AbortController();
    let waiting, joinTimer, swimming = false;
    const joinStatus = get('join-status');
    if (joinStatus) joinStatus.hidden = true;
    function stopJoins() {
      clearTimeout(joinTimer);
      waiting = null;
      joinRequest.abort();
    }
    function unavailable() {
      stopJoins();
      clip.finishLight?.();
      if (!stopped && joinStatus) joinStatus.hidden = false;
    }
    function repaint() {
      // The story owns its camera. Repaint the current pose, even on a
      // stationary beat with motion reduced. Do not advance its clock.
      if (stopped || !lastW || !lastH) return;
      if (cinema) render();
      else draw();
    }
    // The sky is optional. If it arrives after the model, keep this
    // scene and camera, including any paused Adventure beat.
    if(!clip.water)listen(window,'spring-surface-ready',()=>{
      if(stopped)return;
      clip.addWater?.();
      repaint();
    },{once:true});
    // BH-025. Keep the existing terrain while the optional, two-sided
    // transfer loads. A slow decode cannot affect a later scene.
    const rimRequest=new AbortController(), rimStatus=get('rim-status');
    let pendingRim, startedRim=false, rimTimer;
    if(rimStatus)rimStatus.hidden=true;
    function stopRim(){
      clearTimeout(rimTimer);
      pendingRim=null;
      rimRequest.abort();
    }
    function noRim(){
      stopRim();
      noGrounds();
      clip.dropRim?.();
      blocker=null;
      if(rimStatus && !stopped)rimStatus.hidden=false;
    }
    function attachRim(){
      if(!pendingRim || stopped || measuring?.active || swimming)return;
      const {api,mesh}=pendingRim;
      pendingRim=null;
      try {
        clip.installRim(api,mesh);
        blocker=null;
      }catch{noRim();}
    }
    async function loadRim(){
      const api=globalThis.SpringRim;
      if(!api || startedRim || stopped || rimRequest.signal.aborted || !clip.installRim)return;
      startedRim=true;
      try{
        const bytes=await asset('rim.bin',api.ref,rimRequest.signal);
        const mesh=await api.decode(bytes,model,data);
        if(stopped || rimRequest.signal.aborted)return;
        clearTimeout(rimTimer);
        pendingRim={api,mesh};
        repaint();
      }catch{
        if(!stopped && !rimRequest.signal.aborted)noRim();
      }
    }
    // BH-025. Fetch independently. A late bank or a held Adventure
    // pose needs one repaint, never a scene or camera replacement.
    const groundRequest=new AbortController(), groundStatus=get('grounds-status');
    let groundTimer, pendingGrounds, startedGrounds=false;
    if(groundStatus)groundStatus.hidden=true;
    function stopGrounds(){
      pendingGrounds=null;
      clearTimeout(groundTimer);
      groundRequest.abort();
    }
    function noGrounds(){
      stopGrounds();
      clip.dropGrounds?.();
      groundsGuide?.release();
      groundsGuide=null;
      if(groundStatus && !stopped)groundStatus.hidden=false;
    }
    function attachGrounds(){
      if(!pendingGrounds || stopped || !clip.rim || measuring?.active || swimming)return;
      const {api,mesh}=pendingGrounds;
      pendingGrounds=null;
      try {
        clip.installGrounds(api,mesh);
        groundsGuide=api.guide(T,camera,orbit,north,get,preview,grounds);
      }
      catch {noGrounds();}
    }
    async function loadGrounds(){
      const api=globalThis.SpringGrounds;
      if(!api || !clip.installGrounds || startedGrounds || stopped || groundRequest.signal.aborted)return;
      startedGrounds=true;
      try{
        const bytes=await asset('grounds.bin',api.ref,groundRequest.signal);
        const mesh=await api.decode(bytes);
        if(stopped || groundRequest.signal.aborted)return;
        clearTimeout(groundTimer);
        pendingGrounds={api,mesh};
        repaint();
      }catch{
        if(!stopped && !groundRequest.signal.aborted)noGrounds();
      }
    }
    function attachJoins() {
      if(!waiting || stopped || swimming || measuring?.active)return;
      const incoming=waiting;
      waiting=null;
      try {
        clip.connect(incoming);
        blocker=null;
      } catch { unavailable(); }
    }
    async function loadJoins() {
      if (stopped || joinRequest.signal.aborted) return;
      if (!model.joins || !globalThis.SpringJoins || !clip.connect) return unavailable();
      try {
        const bytes = await asset('joins.bin',model.joins,joinRequest.signal);
        const surface = await SpringJoins.decode(bytes,model,data);
        if (!stopped && !joinRequest.signal.aborted) {
          waiting=surface;
          repaint();
        }
      } catch {
        if(!joinRequest.signal.aborted)unavailable();
      } finally {
        clearTimeout(joinTimer);
      }
    }
    const status=get('wall-status');
    function colors(text) {
      if(!status || stopped)return;
      status.hidden=false;
      status.textContent=text;
    }
    const base='Showing the model’s original colors. Extra wall detail is unavailable. Reload to try again.';
    // A device can accept the basic scene but reject the optional
    // fragment shader. Retry that frame once on the same meshes.
    let waterTime=0;
    function render() {
      const lost=()=>renderer.getContext().isContextLost();
      const runnable=()=>!renderer.info.programs.some(p=>p.diagnostics?.runnable===false);
      // Picnic shades and trees cannot supply a ruler point.
      attachJoins();
      attachRim();
      attachGrounds();
      clip.measureGrounds?.(!!measuring?.active);
      if(clip.furniture)clip.furniture.visible=!measuring?.active;
      clip.water?.reflect(renderer,camera,hull.visible,measuring?.active,waterTime);
      renderer.render(scene,camera);
      if(stopped || lost())return false;
      if(runnable())return true;
      if(clip.grounds && renderer.properties.get(clip.grounds.material).currentProgram?.diagnostics?.runnable===false){
        noGrounds();
        clip.water?.reflect(renderer,camera,hull.visible,measuring?.active,waterTime);
        renderer.render(scene,camera);
        if(stopped || lost())return false;
        if(runnable())return true;
      }
      if(clip.rim && renderer.properties.get(clip.rim.material).currentProgram?.diagnostics?.runnable===false){
        noRim();
        clip.water?.reflect(renderer,camera,hull.visible,measuring?.active,waterTime);
        renderer.render(scene,camera);
        if(stopped || lost())return false;
        if(runnable())return true;
      }
      if(clip.water?.recover(renderer)){
        renderer.render(scene,camera);
        if(stopped || lost())return false;
        if(runnable())return true;
      }
      if (clip.joins && renderer.properties.get(clip.joins.material).currentProgram?.diagnostics?.runnable === false) {
        clip.disconnect();
        blocker=null;
        unavailable();
        renderer.render(scene,camera);
        if (stopped || lost()) return false;
        if (runnable()) return true;
      }
      if(sky.wall && clip.withoutWall){
        sky.wall.dispose();
        sky.wall=null;
        clip.withoutWall();
        colors(base);
        renderer.render(scene,camera);
        if(stopped || lost())return false;
        if(runnable())return true;
      }
      stopped=true;
      stopRim();
      stopGrounds();
      stopJoins();
      clip.water?.release();
      sky.wall?.dispose();
      failed('Unable to draw the full model.');
      return false;
    }
    // BH-027. OrbitControls updates the camera on every input event. Draw
    // just the latest one per display frame, even on a fast reversal.
    // CSS coordinates, the ruler, the depth lines and all geometry stay
    // fixed. Limit fragment shading during motion on large or dense screens.
    let dragging=false, queued=0, settle=0, lastTurn=-Infinity;
    function resolution(value) {
      if(renderer.getPixelRatio()===value)return;
      clip.density.value=value;
      renderer.setDrawingBufferSize(lastW,lastH,value);
    }
    function stopMotion() {
      clearTimeout(settle);
      cancelAnimationFrame(queued);
      queued=0;
      dragging=false;
      lastTurn=-Infinity;
    }
    function motionDensity() {
      return Math.min(ratio,Math.sqrt(420000/(lastW*lastH)));
    }
    function motion(fromDrag=false) {
      if(stopped || !lastW || !lastH)return;
      const now=performance.now();
      const active=fromDrag || now-lastTurn<150;
      lastTurn=now;
      if(!active)return;
      const density=motionDensity();
      if(density>=ratio)return;
      resolution(density);
      clearTimeout(settle);
      settle=setTimeout(()=>{
        if(stopped || queued || renderer.getPixelRatio()===ratio)return;
        resolution(ratio);
        repaint();
      },160);
    }
    function changed() {
      // Changing drawing-buffer size clears it. A blocked zoom or a
      // second trip to Surface may produce no actual camera change.
      if(!dragging){
        motion();
        return draw();
      }
      if(!queued)queued=requestAnimationFrame(()=>{
        queued=0;
        if(stopped || cinema)return;
        // A slow last frame can run after both release and the previous
        // idle timer. Always schedule its own full-resolution repaint.
        motion(true);
        draw();
      });
    }
    function draw() {
      if (stopped || !lastW || !lastH || cinema) return;
      if(groundsKey && !groundsGuide)return above(true);
      constrain();
      // Let the guest inspect the actual rock or rope without a character
      // between the camera and a close landmark. Keep normal layer choices.
      const grate=plan==='landmark' && subject==='grate';
      const choice=selected ? selected() : subject;
      const viewing=preview || choice===subject ? choice : null;
      const hiddenWall=cut && !viewing && ['slab','wall','lid'].includes(subject);
      const slabView=viewing==='slab' && (cut || plan==='landmark');
      const wallView=viewing==='wall' && (cut || plan==='landmark');
      const lidView=viewing==='lid' && (cut || plan==='landmark');
      const lineView=viewing==='line' && (cut || plan==='landmark');
      const description=groundsKey ? 'Illustrated grounds. '+(plan==='grounds'?groundsGuide.views[groundsKey][0]+'. ':'')+
        'The street is south of the spring. The bathrooms are northwest and the Blue Hole Convention Center is southwest. Three picnic shades stand just north of the open pavilion.' :
        grate ? 'Exterior grate seen from open water.' :
        slabView ? cut ? 'Cutaway hides the marked rock by the line.' : 'The slab and rubble beside the bend. The fastening is unknown.' :
        lidView ? cut ? 'Cutaway hides the round lid.' : 'A separate line and loop on a round lid. Their shapes and positions are estimates.' :
        lineView ? cut ? 'Cutaway hides the buoy and part of each bar.' : 'A single buoy with three suspended bars.' :
        wallView ? cut ? 'Cutaway hides the far wall.' : 'Facing the layers on the far wall.' :
        cut ? 'Cutaway hides the deeper of two estimated training platforms.' : 'Full basin.';
      const evidence=hull.visible ? 'Hide Estimated fill to see gaps in the rock.' : 'Gaps show missing rock data.';
      // Keep the site boundary and estimate cues when the arrow keys
      // change meaning. Only the action instructions belong to a mode.
      const controls=measuring?.active ?
        'Measure. Use the arrows to move the cursor. Press Enter to mark solid terrain.' :
        'Drag or use arrows to turn. Shift and arrows pan. Plus and minus zoom. Home resets.';
      const imageLabel='Blue Hole in 3D. '+description+' Cave closed to entry. Model dimensions are approximate. Stripes mark estimates. '+evidence+' '+controls;
      if(canvas.getAttribute('aria-label')!==imageLabel) canvas.setAttribute('aria-label',imageLabel);
      const sectionText=grate ? 'View from open water' :
        hiddenWall ? (preview ? 'Turn off Cutaway or Reset to see the basin' : 'Turn off Cutaway to see the basin') :
        slabView && cut ? 'Turn off Cutaway to see the marked rock' :
        lidView && cut ? 'Turn off Cutaway to see the lid' :
        lineView && cut ? 'Turn off Cutaway to see the whole line' :
        wallView && cut ? 'Turn off Cutaway to see the far wall' : trainingNote;
      if(cutNote.textContent!==sectionText) cutNote.textContent=sectionText;
      cutNote.hidden=!(grate || cut);
      const descriptionIds=(preview?'key limit':measuring?.active?'measure-keys gauge cave-limit':'gauge cave-limit')+(cutNote.hidden?'':' section-note');
      if(canvas.getAttribute('aria-describedby')!==descriptionIds) canvas.setAttribute('aria-describedby',descriptionIds);
      const close=['line','wall','slab','lid'].includes(viewing) || plan==='landmark' && ['ledge','grate','lip'].includes(subject);
      for (const sprite of pair) sprite.visible = !close &&
        (preview ? get('fill').getAttribute('aria-pressed')==='true' : get('diver-pair').checked) &&
        (!cut || sprite.position.x <= cx) && !measuring?.active;
      if(!render())return;
      if(groundsKey && !groundsGuide)return above(true);
      groundsGuide?.arrange(groundsKey,plan==='grounds',lastW,lastH,project);
      const depthY=groundsKey?0:orbit.target.y;
      focus.value = 100*depthY/end[1];
      const depth = Math.round(-depthY/(metric()?1:.3048));
      const unit = metric()?' m':' ft';
      get('level').textContent = (depth?'≈':'')+depth+unit;
      focus.setAttribute('aria-valuetext',depth ? 'About '+depth+unit+' below the waterline' : 'At the surface');
      if (preview) {
        const pct=+focus.value;
        const lengthUnit=metric()?(depth===1?' metre':' metres'):(depth===1?' foot':' feet');
        const level=depth?'about '+depth+lengthUnit+' below the surface':'near the surface';
        get('level').textContent=depth?' · ≈'+depth+unit:' · 0'+unit;
        focus.setAttribute('aria-valuetext',pct===0?'Near the surface':pct===100?
          'Near the lowest captured rock, '+level:pct+'% down, '+level);
      }
      const distance = camera.position.distanceTo(orbit.target);
      rail.hidden = !cut || camera.position.x-cx < distance*.44 || Math.abs(camera.position.y-orbit.target.y) > distance*.88;
      const reserved=[];
      const reading=preview && !get('here').hidden;
      let top = -Infinity;
      Array.from(rail.children).forEach((span,i) => {
        const d = (metric()?10:30)*i;
        const p = project(new T.Vector3(cx,-d*(metric()?1:.3048),cz+16.7));
        span.hidden = !p.visible || p.y < (reading?94:preview?10:58) || p.y > lastH-(preview?10:85) || p.y-top<29;
        span.textContent = (d?'≈':'')+d+unit;
        span.style.transform = 'translate(calc('+Math.max(55,p.x)+'px - 100%),calc('+p.y+'px - 50%))';
        if (!span.hidden) {
          top=p.y;
          if(!rail.hidden && plan==='manual')
            reserved.push({x:Math.max(55,p.x)-56,y:p.y-10,w:56,h:20});
        }
      });
      update({project,heading:heading(),width:lastW,height:lastH,cut,focus:orbit.target,plan,subject,reserved,viewing,groundsKey});
      measuring?.draw();
    }
    function resize() {
      if (stopped) return;
      const {w,h} = dimensions();
      if (!w || !h) return;
      const old = homeDistance;
      lastW = w; lastH = h;
      camera.aspect = w/h;
      homeDistance = fit(32,34);
      if(!groundsKey)orbit.maxDistance = Math.max(120,2.4*homeDistance);
      stopMotion();
      clip.density.value=ratio;
      renderer.setDrawingBufferSize(w,h,ratio);
      camera.updateProjectionMatrix();
      if (cinema) { onSize?.(w,h); return; }
      if (!old) return home();
      if (groundsKey && plan==='grounds' && groundsGuide) return grounds(groundsKey);
      if (groundsKey && groundsGuide) {
        groundsGuide.align(groundsKey,w,h);
        if(!orbit.update())draw();
        return;
      }
      if (plan === 'above') return above(false);
      if (plan === 'side') return side();
      // A quarter turn can put the surface buoy behind the selected-place bar.
      // Reframe a preset only while the visitor has left its pose untouched.
      if (plan === 'landmark' && subject === 'line') return center(model.descent().buoy,subject);
      if (plan === 'landmark' && subject === 'lid') return center(lid.toArray(),subject);
      if (plan === 'landmark' && subject === 'slab') return center(slab.toArray(),subject);
      if (plan === 'landmark' && subject === 'wall') return center(wall.toArray(),subject);
      if (plan === 'landmark' && subject === 'grate') return center(marker.toArray(),subject);
      if (plan === 'landmark' && subject === 'lip') return center(model.lipPoint(data.positions),subject);
      if (plan === 'landmark' && subject === 'entry') return center(model.landingFocus,subject);
      if (plan === 'landmark' && subject === 'ledge') return center(model.vPoint(data.positions),subject);
      camera.position.sub(orbit.target).multiplyScalar(homeDistance/old).add(orbit.target);
      if(!orbit.update())draw();
    }
    function fit(width,height) {
      return Math.max(width/camera.aspect,height)/(2*Math.tan(39*Math.PI/360));
    }
    function layers() {
      const fill = cinema || (preview ? get('fill').getAttribute('aria-pressed')==='true' : get('fill').checked);

      sky.contours.value = !cinema && (preview || get('depth-lines').checked) ? 1 : 0;
      if (!cinema) {
        sky.light.value = night ? 3 : preview ? 0 : get('sun').selectedIndex;
        sky.haze.value = !preview && get('water').selectedIndex ? .047 : 0;
        sky.torch.value = 0;
      }
      clip(cinema ? false : cut,fill);
      if (cinema) for(const sprite of pair) sprite.visible=false;
      get('cut').setAttribute('aria-pressed',String(cut));
      get('map').classList.toggle('cut',cut);
      if(groundsKey && !cinema && (!fill || cut || measuring?.active)){
        if(cut)side();
        else above(true);
      }else draw();
    }
    function section(active) {
      cancel();
      cut = active;
      measuring?.clear();
      layers();
    }
    // BH-025. A station is just a pose on the same camera. Reading
    // a place, measuring or cutting the model restores the pool limits.
    function grounds(key='site'){
      if(!groundsGuide || !Object.hasOwn(groundsGuide.views,key) || cinema || stopped)return;
      cancel();
      measuring?.reset();
      if(preview)get('fill').setAttribute('aria-pressed','true');
      else get('fill').checked=true;
      cut=false;
      clip(false,true);
      get('cut').setAttribute('aria-pressed','false');
      map.classList.remove('cut');
      groundsKey=key;
      setPose(...groundsGuide.frame(key,lastW,lastH),'grounds');
    }
    function poolLens(){
      camera.near=.045;camera.far=400;camera.fov=39;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      orbit.maxPolarAngle=Math.PI-.03;
      orbit.maxDistance=Math.max(120,2.4*homeDistance);
    }
    function setPose(target,offset,distance,mode) {
      cancel();
      if(groundsKey && mode!=='grounds'){
        groundsKey=null;
        poolLens();
      }
      stopMotion();
      resolution(ratio);
      plan = mode;
      if(mode!=='landmark') subject=null;
      orbit.target.copy(target);
      camera.position.copy(offset).setLength(distance).add(orbit.target);
      if(!orbit.update())draw();
    }
    function above(align = false) {
      const angle = Math.atan2(north[1],north[0]) - (align ? 0 : .31);
      setPose(new T.Vector3(cx,-.85,cz),new T.Vector3(-Math.cos(angle)*.31,1,-Math.sin(angle)*.31),
        fit(29.6,preview && lastH<355 && lastW<500?53:38.5),align ? 'north' : 'above');
    }
    function side() {
      if (preview) return setPose(new T.Vector3(cx,-10,cz),new T.Vector3(1,.55,.14),fit(45.5,45),'side');
      setPose(new T.Vector3(cx,-11.6,cz),new T.Vector3(1,.39,.10),fit(44,45),'side');
    }
    function home() {
      if (preview) {
        get('fill').setAttribute('aria-pressed','true');
        section(true);
        return side();
      }
      section(false);
      above();
    }
    function center(point, view) {
      cancel();
      plan = 'landmark';
      subject=view;
      const v = new T.Vector3(...point);
      if (view==='east') {
        // Keep the true pin above water and the depth slider on its surface datum.
        v.y=0;
        return setPose(v,new T.Vector3(-.49,.36,-1),fit(5.85,5.9),'landmark');
      }
      if (view==='slab') {
        // Keep the lower line and the broken edge in the same frame.
        // Look past the suspended bars and the nearer side of the ledge.
        const focus=new T.Vector3(10.994,-22.09,-5.023);
        return setPose(focus,new T.Vector3(-.10,.95,.32),fit(1.69,lastH<365?2.65:2.42),'landmark');
      }
      if (view==='lid') {
        // Keep the loop in profile above the rim at the same bearing on resize.
        const focus=new T.Vector3(...cap.top);
        focus.y+=.20;
        // Short phones place the open note to the left of the model.
        // Frame both strands beside it even when the note starts closed.
        if(preview && matchMedia('(max-height:700px) and (orientation:portrait), (max-height:580px) and (orientation:landscape)').matches){
          focus.x+=.065;
          focus.z-=.37;
        }
        return setPose(focus,new T.Vector3(-.893,.423,-.157),fit(1.35,lastH<365?2.10:1.82),'landmark');
      }
      if (view==='wall') {
        // Look from the water toward the new rock. A wider phone should
        // not push the eye outside the spring. Keep this line on resize.
        const offset=new T.Vector3(cx,-9,cz).sub(v);
        return setPose(v,offset,Math.min(offset.length(),fit(5.4,10.7)),'landmark');
      }
      if (view==='grate') {
        // BH-022. The target frames the whole exterior from above it.
        // Keep both the slider and the marker tied to their own data.
        const focus=new T.Vector3(3.48,end[1]+.02,11.74);
        const short=lastH<365;
        return setPose(focus,new T.Vector3(.258,.656,-.709),fit(2.33,short?3.54:3.04),'landmark');
      }
      if (view==='line') {
        const focus=new T.Vector3(...model.descent().bars[1].center);
        // In the full planner the depth tools sit over the model. Keep the
        // whole span between the toolbar and the dock at the first visit.
        if(!preview){
          const compact=matchMedia('(max-height:560px)').matches;
          const upper=lastW>=530?52:99;
          const lower=compact?(lastW>=540?63:118):157;
          const span=Math.max(29,23.4*lastH/Math.max(94,lastH-upper-lower));
          focus.y=-11+(upper-lower)*.5*span/lastH;
          return setPose(focus,new T.Vector3(.81915,.117,-.57358),fit(12,span),'landmark');
        }
        // On a short phone the selected-place bar covers the top 48 px.
        const short = lastH < 400 || lastH < 510 && lastW < 355;
        const tight = lastH < 250;
        if(short) focus.y+=tight ? 1.8 : 1.25;
        // Look slightly down to clear filmed rock across the lower span.
        return setPose(focus,new T.Vector3(.81915,short ? .117 : .145,-.57358),fit(12,tight ? 43 : short ? 37 : 34),'landmark');
      }
      if (view==='lip') {
        // Look sideways across the water, under the projecting dry rock.
        const target=new T.Vector3(23.55,0,-.10);
        return setPose(target,new T.Vector3(-.829,.051,-.559),Math.min(21,fit(6.7,13.5)),'landmark');
      }
      if (view==='entry') {
        const center=new T.Vector3(.78,-1.29,-.14);
        return setPose(center,new T.Vector3(1,.98,.24),fit(9.7,lastH<395?10.1:7.6),'landmark');
      }
      if (view==='ledge') {
        // See the projection against deeper water with the stairs behind it.
        // The depth control follows the reported top. The pin stays on rock.
        const center=new T.Vector3(2.89,-3.66,-1.56);
        return setPose(center,new T.Vector3(1,.94,-.52),fit(9.4,lastH<395?14:11.9),'landmark');
      }
      const distance = Math.max(14,fit(13,15));
      const offset = cut ? new T.Vector3(1,.38,.08) : new T.Vector3(-.32,1,.24);
      if (v.y < -11 && !cut) offset.set(0,1,-.16);
      setPose(v,offset,distance,'landmark');
    }
    function move(turn,tilt=0,scale=1) {
      cancel();
      plan = 'manual';
      const pose = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      pose.theta += turn;
      pose.phi = T.MathUtils.clamp(pose.phi + tilt,orbit.minPolarAngle,orbit.maxPolarAngle);
      pose.radius *= scale;
      camera.position.setFromSpherical(pose).add(orbit.target);
      orbit.update();
    }
    function pointAt(fraction) {
      const depth = -end[1] * fraction;
      const f = T.MathUtils.smoothstep(depth,10,-end[1]);
      return new T.Vector3(cx+(end[0]-cx)*f,-depth,cz+(end[2]-cz)*f);
    }
    function travel(fraction, animate) {
      cancel();
      if(groundsKey)above(true);
      if(animate || !preview) subject=null;
      plan = 'manual';
      const start = orbit.target.clone();
      const from = start.y / end[1];
      const offset = start.sub(pointAt(from));
      const to = t => {
        const target = pointAt(from+(fraction-from)*t);
        // Slider scrubs preserve a manual horizontal pan. The named endpoints recenter.
        target.addScaledVector(offset,animate ? 1-t : 1);
        camera.position.sub(orbit.target).add(target);
        orbit.target.copy(target);
        orbit.update();
      };
      if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return to(1);
      const startTime = performance.now();
      function glide(now) {
        if (stopped) return;
        const t = T.MathUtils.smoothstep(now-startTime,0,550);
        to(t);
        frame = t < 1 ? requestAnimationFrame(glide) : 0;
      }
      frame = requestAnimationFrame(glide);
    }
    function pan(x,y) {
      cancel();
      plan = 'manual';
      const delta = new T.Vector3(x,y,0).applyQuaternion(camera.quaternion);
      delta.multiplyScalar(camera.position.distanceTo(orbit.target)*.065);
      camera.position.add(delta);
      orbit.target.add(delta);
      orbit.update();
    }

    const actions = {
      ArrowLeft:() => move(-.26),ArrowRight:() => move(.26),
      ArrowUp:() => move(0,-.22),ArrowDown:() => move(0,.22),
      '+':() => move(0,0,.78),'-':() => move(0,0,1/.78),Home:home
    };
    canvas.onkeydown = e => {
      if (cinema || measuring?.key(e)) return;
      if (!Object.hasOwn(actions,e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (e.shiftKey && e.key.startsWith('Arrow'))
        pan(...({ArrowUp:[0,1],ArrowDown:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]})[e.key]);
      else actions[e.key]();
    };

    // Illustrative buddies share the scale and are excluded from ray picking.
    function crew() {
      if (!globalThis.CoveCels?.ready || pair.length || stopped) return;
      for (const [i,x,y,z] of [[0,cx-1.8,-3.7,cz-.6],[1,cx-.1,-4.8,cz+1]]) {
        const art=document.createElement('canvas');
        art.width=144; art.height=180;
        const ctx=art.getContext('2d');
        if(!ctx)return;
        ctx.imageSmoothingEnabled=false;
        CoveCels.frame(ctx,CoveCels.swim(i===1,0),72,0,172);
        const tex = new T.CanvasTexture(art);
        tex.magFilter=T.NearestFilter;
        const diver = new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
        diver.name = i ? 'Wink' : 'Bubbles';
        diver.scale.set(1.42,1.79,1);
        diver.position.set(x,y,z);
        diver.renderOrder=4;
        scene.add(diver);
        pair.push(diver);
      }
      layers();
    }
    function enter(onResize,swim=false) {
      if (cinema) return;
      cancel();
      measuring?.reset();
      pausedPose = [camera.position.clone(),camera.quaternion.clone(),orbit.target.clone(),camera.fov,homeDistance];
      cinema = true;
      swimming = swim;
      orbit.enabled = false;
      sky.immersive.value = 1;
      onSize = onResize;
      if(groundsKey){camera.near=.045;camera.far=400;camera.clearViewOffset();}
      camera.fov = 72;
      canvas.setAttribute('aria-label',swimming ?
        'Blue Hole free swim. Hold W to swim. Use the arrow keys to steer. Release W to stop. Cave closed to entry.' :
        'Blue Hole adventure with Bubbles and Wink. Cave closed to entry.');
      canvas.setAttribute('aria-describedby','cave-note');
      get('vista').append(canvas);
      canvas.tabIndex = -1;
      layers();
      resize();
    }
    function firstPerson(eye,aim,{haze=0,torch=false,fov=72,offset=0,time=0,orientation,moving=false}={}) {
      if (!cinema || stopped) return;
      camera.position.copy(eye);
      if (orientation) camera.quaternion.copy(orientation);
      else camera.lookAt(aim);
      camera.fov = fov;
      camera.setViewOffset(lastW,lastH,0,offset,lastW,lastH);
      camera.updateProjectionMatrix();
      sky.light.value = night ? 3 : get('sun').selectedIndex;
      waterTime=time;
      sky.haze.value = haze;
      sky.torch.value = torch ? 1 : 0;
      // Story and swim know when their next frame is stationary. Even
      // at low frame rates, stay at motion density until that frame.
      resolution(moving ? motionDensity() : ratio);
      render();
    }
    function exit() {
      if (!cinema) return;
      cinema = false;
      swimming = false;
      waterTime=0;
      onSize = null;
      sky.immersive.value = 0;
      camera.clearViewOffset();
      camera.position.copy(pausedPose[0]);
      camera.quaternion.copy(pausedPose[1]);
      orbit.target.copy(pausedPose[2]);
      camera.fov = pausedPose[3];
      homeDistance = pausedPose[4];
      if(groundsKey)camera.far=orbit.maxDistance+210;
      orbit.enabled = true;
      map.append(canvas);
      canvas.tabIndex = 0;
      resize();
      layers();
    }
    function release() {
      if (released) return;
      stopped = released = true;
      stopMotion();
      if (joinStatus) joinStatus.hidden = true;
      if (rimStatus) rimStatus.hidden = true;
      if (groundStatus) groundStatus.hidden = true;
      groundsGuide?.release();
      clip.dropGrounds?.();
      stopRim();
      stopGrounds();
      stopJoins();
      abort.abort(); cancel();
      clip.water?.release();
      sky.wall?.dispose();
      cutNote.textContent=trainingNote;
      cutNote.hidden=true;
      resizeObserver?.disconnect();
      orbit.dispose();
      clip.releaseInterior?.();
      scene.traverse(o => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.uniforms?.soil?.value?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      canvas.remove();
    }
    function pick(x,y) {
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(2*x/lastW-1, 1-2*y/lastH),camera);
      const targets = [rock,landing,east,line,fixture,hull,ground,clip.rim].filter(o=>o?.visible);
      return visibleHit(T,ray,targets,cut ? cx+.0001 : Infinity,hull);
    }
    listen(canvas,'webglcontextlost',e => {
      e.preventDefault();
      if (stopped) return;
      stopped = true;
      stopMotion();
      stopRim();
      stopGrounds();
      stopJoins();
      clip.water?.release();
      sky.wall?.dispose();
      failed('3D graphics stopped.');
    });
    orbit.addEventListener('start',()=>{cancel(); dragging=true; plan='manual';});
    orbit.addEventListener('end',()=>{dragging=false;});
    orbit.addEventListener('change',changed);
    const picker=get('grounds-view'),pool=get('grounds-pool');
    if(picker)listen(picker,'change',()=>grounds(picker.value));
    if(pool)listen(pool,'click',()=>{above(true);canvas.focus({preventScroll:true});});
    listen(focus,'input',()=>travel(+focus.value/100,false));
    listen(get('surface'),'click',()=>travel(0,true));
    listen(get('floor'),'click',()=>travel(1,true));
    listen(get('diver-cels'),'load',crew,{once:true});
    const artwork=get('buddy-art');
    if(artwork)listen(artwork,'load',crew,{once:true});
    canvas.style.touchAction='none';
    map.replaceChildren(canvas);
    SpringAtlas.bind(data);
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    if (!preview) resize();
    crew();
    const layer=sky.wall;
    if(layer) {
      colors('Showing the model’s original colors while extra wall detail loads.');
      const active=()=>!stopped && layer===sky.wall;
      layer.load(asset,receive,()=>{if(active())repaint();}).then(()=>{
        if(active())colors(layer.uniforms.wallTiles.value ? 'The walls and floor include extra color from both dives. It adds no depth measurements.' : base);
      });
    }else colors(base);
    joinTimer=setTimeout(unavailable,20000);
    if(globalThis.SpringJoins)loadJoins();
    else listen(window,'spring-joins-ready',loadJoins,{once:true});
    rimTimer=setTimeout(noRim,25000);
    if(globalThis.SpringRim)loadRim();
    else listen(window,'spring-rim-ready',loadRim,{once:true});
    if(clip.installGrounds){
      groundTimer=setTimeout(noGrounds,34000);
      if(globalThis.SpringGrounds)loadGrounds();
      else listen(window,'spring-grounds-ready',loadGrounds,{once:true});
    }else noGrounds();
    return {T,canvas,model,data,camera,orbit,rock,hull,ground,landing,east,line,fixture,pick,clip,project,heading,end,grateBehind,wallBehind,floorBehind,
      freshMeasure:()=>measuring?.fresh(), resetMeasure:()=>measuring?.reset(), attachRuler:r=>{measuring=r;},
      resize, draw, cancel, release, enter, firstPerson, exit,
      home, above, side, center, section, layers, travel, move, grounds, lighting:v=>{night=v; layers();},
      get joins(){return clip.joins;}, get groundsKey(){return groundsKey;},
      get cut(){return cut;}, get night(){return night;},
      get cinema(){return cinema;}, get stopped(){return stopped;}};
  }
  // The terrain preview intentionally waits for its rotation controls
  // before starting the one model request. Recovery reloads that page.
  async function preview(get,update,failed,selected) {
    const data=await load(BlueHole);
    return mount(THREE,BlueHole,data,get,update,failed,true,selected);
  }
  return {open,preview,visibleHit,obscured};
})();

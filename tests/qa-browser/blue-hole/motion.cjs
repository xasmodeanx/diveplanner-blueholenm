// BH-027. Use the site's touch listener, camera and renderer. Sample the
// camera that actually drew, including a reversal before the finger lifts.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const host=new URL(process.argv[2]);
const portable=host.protocol==='file:' && !host.hostname;
const planner=portable || process.argv.includes('--planner');
assert(portable || ['127.0.0.1','localhost'].includes(host.hostname));
const baseline=process.argv.includes('--baseline');

function observe() {
  let bridge,build;
  Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>bridge,set(obj){
    bridge=obj;
    for(const key of ['open','preview']) {
      const mount=obj[key];
      obj[key]=async(...args)=>window.basin=await mount(...args);
    }
  }});
  Object.defineProperty(window,'buildBasin',{configurable:true,get:()=>build,set(fn){
    build=(...args)=>{
      const start=performance.now();
      const clip=fn(...args);
      window.assembly=Math.round(performance.now()-start);
      return clip;
    };
  }});
}

async function turn({name,steps}) {
  const w=window.basin, {camera,orbit,canvas,rock}=w;
  if(name==='section'){
    w.home();
    if(!w.cut){w.section(true);w.side();}
  }
  else {
    w.section(false);
    if(name==='pool')w.above(true);
    else {
      camera.position.set(8,-6.6,-3.3);
      orbit.target.set(2.9,-3.7,-1.9);
      orbit.update();
    }
  }
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
  // Include drain time in the total. Reading every frame would serialize
  // the CPU and GPU, which the application does not do during a gesture.
  function drain() {
    const p=new Uint8Array(4);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL failure');
  }
  const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())));
  const scene=rock.parent;
  const previous=scene.onAfterRender;
  const shown=camera.position.clone();
  let paints=0,triangles=0;
  scene.onAfterRender=(renderer,_,view)=>{
    if(view!==camera || renderer.getRenderTarget())return;
    shown.copy(view.position);
    triangles+=renderer.info.render.triangles;
    paints++;
  };
  const {left,top,height,width}=canvas.getBoundingClientRect();
  const size=[canvas.width,canvas.height];
  const pos=()=>camera.position.clone().sub(orbit.target);
  const home=pos(), xs=[], waits=[];
  const emit=(type,x)=>{
    const clientX=left+width*.36+x,clientY=top+height*.55;
    const point=new Touch({identifier:1,target:canvas,clientX,clientY,pageX:clientX+scrollX,pageY:clientY+scrollY});
    const touches=type==='touchend'?[]:[point];
    canvas.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches,changedTouches:[point]}));
  };
  w.draw();
  drain();
  const start=await next();
  let then=start,x=0,error=0,area=0;
  paints=triangles=0;
  emit('touchstart',x);
  for(let i=0;i<steps;i++) {
    // Three samples inside a display frame. The last sample reverses
    // on the second half of the gesture. End partway back to the start.
    for(let j=0;j<3;j++) {
      x+=Math.min(height,width)*.16/steps*(i<steps/2 ? 1 : -.74);
      emit('touchmove',x);
    }
    if(i===steps-1)emit('touchend',x);
    const now=await next();
    waits.push(Math.round(now-then));
    then=now;
    area=Math.max(area,canvas.width*canvas.height);
    error=Math.max(error,camera.position.distanceTo(shown));
    xs.push(home.angleTo(shown.clone().sub(orbit.target)));
  }
  drain();
  const elapsed=performance.now()-start;
  const remaining=shown.clone();
  const summary={name,steps,paints,triangles:triangles/paints,area,size,
    ms:Math.round(elapsed/steps),p95:waits.toSorted((a,b)=>a-b)[Math.ceil(steps*.95)-1],
    worst:Math.max(...waits),error,turn:xs[steps/2-1],end:xs.at(-1),
    reversed:xs[steps/2]<xs[steps/2-1]};
  await new Promise(resolve=>setTimeout(resolve,320));
  await next();
  scene.onAfterRender=previous;
  return {...summary,drift:remaining.distanceTo(shown),restored:canvas.width===size[0] && canvas.height===size[1],
    cut:w.cut,fill:w.hull.visible && w.joins.visible,live:!w.stopped};
}

async function interrupt() {
  const w=window.basin, {canvas,camera,orbit}=w;
  const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
  const stop=()=>new Promise(resolve=>setTimeout(resolve,320));
  w.above(true);
  const {left,top,width,height}=canvas.getBoundingClientRect();
  const size=[canvas.width,canvas.height];
  const sharp=()=>canvas.width===size[0] && canvas.height===size[1];
  const distance=()=>camera.position.distanceTo(orbit.target);
  const original=distance();
  const pinch=(type,radius)=>{
    const changedTouches=[-1,1].map(side=>{
      const clientX=left+width*(.5+side*radius),clientY=top+.5*height;
      return new Touch({identifier:side+2,target:canvas,clientX,clientY,
        pageX:clientX+scrollX,pageY:clientY+scrollY});
    });
    const touches=['touchcancel','touchend'].includes(type)?[]:changedTouches;
    canvas.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches,changedTouches}));
  };
  pinch('touchstart',.10);
  pinch('touchmove',.12);
  await next();
  const area=canvas.width*canvas.height;
  const zoom=distance()/original;
  pinch('touchmove',.14);
  pinch('touchcancel',.14);
  // A named view cancels the queued draw as well as the delayed restore.
  w.side();
  const selected=camera.position.clone();
  const reset=sharp();
  await next();
  await stop();
  const stable=sharp() && selected.distanceTo(camera.position)<1e-6;
  // A no-op must never resize (and clear) the canvas without drawing it.
  w.travel(0,false);
  await stop();
  const resized=[];
  const observer=new MutationObserver(changes=>resized.push(...changes.map(c=>c.attributeName)));
  observer.observe(canvas,{attributeFilter:['width','height']});
  w.travel(0,false);
  w.travel(0,false);
  w.move(0);
  await next();
  observer.disconnect();
  const unchanged=sharp();
  // Hold only the last draw. The 160 ms restore runs while the frame
  // is queued and the finger is up. A late draw must still rearm it.
  w.above(true);
  pinch('touchstart',.10);
  pinch('touchmove',.12);
  await next();
  const raf=window.requestAnimationFrame;
  let last;
  try {
    window.requestAnimationFrame=callback=>{last=callback;return -1;};
    pinch('touchmove',.14);
    pinch('touchend',.14);
  } finally {window.requestAnimationFrame=raf;}
  if(!last)throw Error('Missing delayed pinch draw');
  await stop();
  const released=camera.position.clone();
  await new Promise(resolve=>raf(t=>{last(t);resolve();}));
  await stop();
  return {zoom,area,reset,stable,resized,unchanged,
    late:sharp() && released.distanceTo(camera.position)<1e-6};
}

async function steer(steps) {
  const {camera,canvas,rock}=window.basin;
  const size=[canvas.width,canvas.height];
  const headings=[],areas=[];
  const scene=rock.parent,previous=scene.onAfterRender;
  const key=(type,key)=>document.dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true}));
  // Sample actual swim frames, then release steering and wait for the
  // idle repaint. Use yaw increments to allow a wrap past north.
  const previousHeading=camera.quaternion.clone();
  const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
  scene.onAfterRender=(renderer,_,view)=>{
    if(view!==camera || renderer.getRenderTarget())return;
    const rotation=camera.quaternion.clone().multiply(previousHeading.clone().invert());
    headings.push(Math.sign(rotation.w)*rotation.y);
    previousHeading.copy(camera.quaternion);
    areas.push(canvas.width*canvas.height);
  };
  key('keydown','ArrowRight');
  for(let i=0;i<steps;i++)await next();
  key('keyup','ArrowRight');
  const mid=headings.length;
  key('keydown','ArrowLeft');
  for(let i=0;i<steps/2;i++)await next();
  key('keyup','ArrowLeft');
  scene.onAfterRender=previous;
  const end=camera.quaternion.clone();
  await new Promise(resolve=>setTimeout(resolve,320));
  await next();
  const restored=canvas.width===size[0] && canvas.height===size[1];
  const drift=end.angleTo(camera.quaternion);
  // Replay the slow-first-person failure independently of the host's
  // frame rate. The next moving frame may take longer than the map's
  // settle timer. Only an explicit stop should raise the density.
  const draw=moving=>window.basin.firstPerson(camera.position,undefined,{moving,orientation:end,fov:78});
  draw(true);
  await new Promise(resolve=>setTimeout(resolve,210));
  const slow=canvas.width*canvas.height;
  draw(true);
  const slowNext=canvas.width*canvas.height;
  draw(false);
  return {frames:headings.length,mid,size,area:Math.max(...areas),slow,slowNext,
    reversed:headings[mid-1]*headings[mid]<0,drift,
    restored:restored && canvas.width===size[0] && canvas.height===size[1]};
}

async function pauseTurn(page,escape) {
  const settings=()=>page.evaluate(()=>{
    const {torch,haze}=basin.rock.material.uniforms;
    return [Boolean(torch.value),haze.value>0];
  });
  const before=await settings();
  const turn=await page.evaluate(()=>basin.camera.quaternion.toArray());
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(q=>basin.camera.quaternion.toArray().some((v,i)=>Math.abs(v-q[i])>.005),turn);
  await page.locator('#pocket').click();
  await page.keyboard.up('ArrowRight');
  await page.waitForSelector('#swim-map[open]');
  // Wait through the stationary repaint before changing either option.
  await page.waitForTimeout(240);
  const atRest=await page.evaluate(()=>basin.camera.quaternion.toArray());
  for(const id of ['lamp','wet'])await page.locator('#'+id).click();
  if(escape)await page.keyboard.press('Escape');
  else await page.locator('#resume-swim').click();
  await page.waitForSelector('#swim-map',{state:'hidden'});
  await page.evaluate(()=>new Promise(resolve=>{
    let frames=0;
    const step=()=>++frames===5 ? resolve() : requestAnimationFrame(step);
    requestAnimationFrame(step);
  }));
  const after=await settings();
  assert.deepEqual(await page.evaluate(()=>basin.camera.quaternion.toArray()),atRest);
  return after.every((value,i)=>value!==before[i]);
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:require('./graphics.cjs')});
  try {
    const width=Number(process.env.WIDTH)||390,height=Number(process.env.HEIGHT)||844;
    const scale=Number(process.env.DPR)||2;
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,
      isMobile:width<700,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    if(portable)await page.context().setOffline(true);
    await page.route('**/*',r=>{
      const url=new URL(r.request().url());
      if(['data:','blob:'].includes(url.protocol) || (portable?url.href===host.href:
          url.origin===host.origin && url.pathname.startsWith(host.pathname)))return r.continue();
      errors.push('Unexpected request to '+url.origin);
      return r.abort();
    });
    await page.addInitScript(observe);
    await page.goto(host.href);
    if(planner){
      await page.waitForSelector('body.ready',{state:'attached'});
      await page.locator('#enter').click();
      await page.waitForSelector('#map canvas');
    }
    await page.waitForFunction(()=>window.basin?.joins && basin.clip.rim && basin.clip.grounds &&
      basin.clip.water && basin.rock.material.uniforms.wallTiles?.value,null,{timeout:90000});
    const info=await page.evaluate(()=>{
      const {canvas}=basin;
      const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {gpu:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),assembly,loaded:Math.round(performance.now())};
    });
    console.log({width,height,scale,chrome:browser.version(),...info});
    const steps=Number(process.env.STEPS)||48;
    assert(Number.isInteger(steps) && steps>=8 && steps%2===0);
    for(const name of ['section','pool','inside']) {
      const r=await page.evaluate(turn,{name,steps});
      console.log(JSON.stringify(r));
      assert(r.live && r.fill && r.cut===(name==='section'));
      assert(r.reversed && r.turn>.1 && r.end<r.turn*.4 && r.end>.02);
      assert(r.error<1e-6 && r.drift<1e-6 && r.restored);
      if(!baseline) {
        assert.equal(r.paints,steps,'one current pose per frame');
        assert(r.area<=420000 && r.triangles<400000,'bound work throughout motion');
      }
    }
    if(!baseline) {
      const pinch=await page.evaluate(interrupt);
      console.log({pinch});
      assert(pinch.zoom<.99 && pinch.area<=420000 && pinch.reset && pinch.stable && pinch.unchanged);
      assert.deepEqual(pinch.resized,[]);
      if(planner){
        await page.bringToFront();
        await page.locator('#dive').click();
        await page.waitForSelector('#exit-swim');
        await page.waitForFunction(()=>document.querySelector('#view-depth').textContent.length>1);
        await page.waitForTimeout(320);
        const swim=await page.evaluate(steer,steps);
        console.log({swim});
        assert(swim.mid===steps && swim.frames===steps*1.5 && swim.reversed && swim.area<=420000);
        assert(swim.slow<=420000 && swim.slowNext<=420000 && swim.drift<1e-6 && swim.restored);
        const resume=await pauseTurn(page,false),escape=await pauseTurn(page,true);
        console.log({resume,escape});
        assert(resume && escape,'new lighting and haze on a stationary swim view');
        await page.locator('#exit-swim').click();
        await page.waitForSelector('#map canvas');
      }
      assert(pinch.late,'full resolution even if the final drag frame was delayed');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});

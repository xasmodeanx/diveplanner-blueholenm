// BH-008, BH-018, BH-023. Local graphics failures and late artwork.
// Use the actual GL driver with one injected compile error. Keep the
// control run on the same browser, camera and viewport.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const target=new URL(process.argv[2]);
assert.equal(target.hostname,'127.0.0.1');
function observe(kind) {
  const a=window.audit={loads:0,invalid:0,draws:0};
  if(kind==='color'||kind==='base') {
    for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext]){
      if(!C)continue;
      const source=C.prototype.shaderSource;
      C.prototype.shaderSource=function(shader,text) {
        const match=kind==='color'?text.includes('uniform sampler2D wallTiles;'):text.includes('vec3 metalFrame() {');
        if(match) {a.invalid++;text+='\n#error TEST_DRAW_FAILURE\n';}
        return source.call(this,shader,text);
      };
    }
  }
  let original;
  Object.defineProperty(window,'buildBasin',{configurable:true,
    get:()=>original,set(fn){
      original=(...args)=>{
        a.loads++;
        if(kind.startsWith('lost')) {
          const wall=args[5].wall,original=wall.load;
          wall.load=(fetchLayer,read,draw)=>original((name,ref,signal)=>{
            a.signal=signal;
            return fetchLayer(name,ref,signal);
          },read,draw).finally(()=>{a.settled=true;});
        }
        a.scene=args[3];
        const clip=fn(...args);
        a.initial=a.scene.getObjectByName('Blue Hole');
        a.shape=a.initial.geometry;
        const draw=a.initial.onBeforeRender;
        a.initial.onBeforeRender=function(r,s,c,...tail){
          if(r.getRenderTarget())return draw.call(this,r,s,c,...tail);
          if(!a.camera)a.camera=c;
          if(a.camera!==c)a.changed=true;
          a.draws++;return draw.call(this,r,s,c,...tail);
        };
        return clip;
      };
    }
  });
  let opening;
  Object.defineProperty(window,'SpringScene',{configurable:true,
    get:()=>opening,set(value) {
      opening=value;
      const open=opening.preview;
      opening.preview=async(...args)=>a.world=await open(...args);
    }
  });
}
function snapshot(pixels) {
  const a=window.audit,w=a.world;
  w.draw();
  const c=w.canvas.getBoundingClientRect();
  return {
    same:a.loads===1 && a.draws>0 && !a.changed && a.camera===w.camera && a.initial===w.rock &&
      a.shape===w.rock.geometry && !w.stopped && w.canvas===document.querySelector('#map canvas'),
    pose:[c.x,c.y,c.width,c.height,w.camera.position.toArray(),w.camera.quaternion.toArray(),w.orbit.target.toArray(),w.cut],
    location:document.getElementById('subject').textContent,
    buddies:['Bubbles','Wink'].map(name=>!!a.scene.getObjectByName(name)),
    tone:[w.rock,w.hull,a.scene.getObjectByName('Descent line')].map(o=>'wallStep' in o.material.uniforms),
    view:pixels?w.canvas.toDataURL():null
  };
}
async function run(browser,kind) {
  const art=kind==='pixels.js'||kind==='divers.webp';
  const lose=kind.startsWith('lost');
  const compare=kind==='plain'||kind==='color';
  const delayed=art?kind:lose?'wall.bin':kind==='plain'?'wall.js':'';
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],requests=[];
  page.setDefaultTimeout(210000);
  let release,waiting=false,waitingForDrawing=false;
  const hold=new Promise(r=>{release=r;});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error'&&!['color','base'].includes(kind))errors.push(m.text().slice(0,240));
  });
  await page.addInitScript(observe,kind);
  await page.route('**/*',async route=>{
    const address=new URL(route.request().url());
    if(address.origin!==target.origin){errors.push(address.origin);return route.abort();}
    const name=address.pathname.split('/').pop();
    requests.push(name);
    // BH-023, BH-026. The simpler wall can already be turned while the
    // detailed one is on its way. Compare like geometry in both runs.
    if(compare && name==='joins.bin'){
      waitingForDrawing=true;
      await hold;
    }
    if(delayed&&name===delayed) {
      waiting=true;
      await hold;
      if(kind==='lost-error')return route.abort();
    }
    return route.continue();
  });
  const canvas=page.locator('#map canvas');
  try{
    await page.goto(target.href,{waitUntil:'domcontentloaded'});
    const ready=await page.waitForFunction(()=>{
      if(!document.querySelector('#message').hidden && document.querySelector('#message p').textContent.includes('eload'))return 'failed';
      if(window.audit.world?.cut && audit.world.canvas.width)return 'shown';
    });
    assert.equal(await ready.jsonValue(),kind==='base'?'failed':'shown');
    if(kind==='base'){
      assert(await page.evaluate(()=>audit.invalid>0));
      assert(await canvas.isHidden());
      assert(await page.isDisabled('#cut'));
      assert(await page.isVisible('#message a'));
      assert.deepEqual(errors,[]);
      return;
    }
    if(delayed)assert(waiting,delayed+' must still be pending');
    if(art){
      // Make sure the other asset actually arrived first.
      await page.waitForFunction(k=>k==='pixels.js' ? document.querySelector('#diver-cels').naturalWidth===1024 : !!window.CoveCels,kind);
      assert(await page.isHidden('.friends'));
    }
    await page.tap('#guide');await page.tap('#spots [data-place=wall]');
    await canvas.press('ArrowLeft');
    if(compare) {
      assert.match(await page.textContent('#wall-status'),/unavailable/);
      assert.equal(await page.evaluate(()=>audit.invalid>0),kind==='color');
      await page.waitForFunction(()=>audit.world.clip.rim && audit.world.clip.grounds && audit.world.clip.water);
      assert(waitingForDrawing && await page.evaluate(()=>!audit.world.joins && audit.world.hull.visible));
    }
    const before=await page.evaluate(snapshot,compare);
    assert(before.same);
    assert.equal(before.location,'Far wall');
    assert.deepEqual(before.buddies,[!art,!art]);
    if(lose){
      assert(await page.evaluate(()=>audit.signal && !audit.signal.aborted && !audit.settled));
      await page.evaluate(()=>{
        const {canvas}=audit.world;
        const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
        gl.getExtension('WEBGL_lose_context').loseContext();
      });
      await page.waitForFunction(()=>audit.world.stopped && !document.querySelector('#map canvas'));
      const stopped=await page.evaluate(()=>audit.draws);
      release();
      await page.waitForLoadState('load');
      await page.waitForFunction(()=>audit.signal.aborted && audit.settled);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await page.evaluate(()=>audit.draws),stopped);
      assert(await page.isHidden('#wall-status'));
      assert(await page.isVisible('#message a'));
      assert(await page.evaluate(()=>!audit.world.rock.material.uniforms.wallTiles.value));
      assert.deepEqual(errors,[]);
      return;
    }
    release();
    await page.waitForLoadState('load');
    if(art)await page.waitForFunction(()=>window.CoveCels?.ready);
    if(compare)await page.waitForFunction(()=>audit.world.joins?.visible);
    const after=await page.evaluate(snapshot,compare);
    assert(after.same);
    assert.deepEqual(after.buddies,[true,true]);
    assert.deepEqual(after.pose,before.pose);
    assert.equal(after.location,before.location);
    assert(await page.isVisible('.friends'));
    if(compare){
      assert.deepEqual(before.tone,[false,false,false]);
      assert.deepEqual(before.tone,after.tone);
      assert(before.view.length>8000 && after.view.length>8000 && before.view!==after.view,
        'installing the detailed wall changes the view');
      await page.tap('#fill');await page.tap('#cut');
      assert(await page.evaluate(()=>!audit.world.hull.visible && audit.world.cut));
    }
    assert.deepEqual(errors,[]);
    if(compare)return {loading:before.view,detailed:after.view};
  }catch(e){
    console.log('Interrupted',kind,errors.slice(0,3),requests.slice(-4),await page.locator('#message p').allTextContents());
    throw e;
  }finally{
    release();
    await context.close();
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:[...require('./graphics.cjs')]});
  try{
    const cases=(process.env.RECOVERY_CASES||'plain color base pixels.js divers.webp lost lost-error').split(' ');
    const result={};
    for(const kind of cases){
      result[kind]=await run(browser,kind);
      console.log('PASS',kind);
    }
    if(cases.includes('plain') && cases.includes('color')){
      for(const phase of ['loading','detailed']){
        assert(result.color[phase]===result.plain[phase],phase+' base colors on exactly the same pixels');
        console.log('PASS identical canvas after optional shader failure',phase);
      }
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

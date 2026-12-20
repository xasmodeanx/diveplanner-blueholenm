// BH-004, BH-009, BH-010, BH-011 · Run against the staged Pages subpath or its public URL.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const base = new URL(process.argv[2]);
const captures = process.env.CAPTURES;
if (captures) fs.mkdirSync(captures,{recursive:true});
const bytes = fs.readFileSync(path.join(__dirname,'../../../explore/blue-hole.glb'));

// Observe the scene at the library boundary. Ship no test callbacks in the site.
function observe() {
  let builder;
  Object.defineProperty(window,'buildBasin',{
    configurable:true, get() { return builder; },
    set(build) {
      builder = (...args) => {
        const clip = build(...args), scene = args[3];
        const rock = scene.getObjectByName('Blue Hole');
        const geometry = rock.geometry, position = geometry.getAttribute('position');
        const first = window.audit = {count:(window.audit?.count||0)+1,renders:0,stable:true};
        const tags = geometry.getAttribute('pigment');
        first.equipment = [tags.getW(155410),tags.getW(155411),tags.getW(156194)];
        const rims = scene.getObjectByName('Training frame outlines');
        const ties = scene.getObjectByName('Estimated float connections');
        first.landmarks = [rims.geometry.index.count, ties.geometry.getAttribute('position').count];
        let eye;
        scene.onBeforeRender = (renderer,s,camera) => {
          eye ||= camera;
          first.renders++;
          first.stable &&= s===scene && camera===eye && rock.parent===scene &&
            rock.geometry===geometry && geometry.getAttribute('position')===position;
          first.pose = [camera.position.toArray(),camera.quaternion.toArray()];
          first.geometry = [position.count,geometry.index.count];
          first.cut = rock.material.uniforms.cut.value;
          const planes = ties.material.clippingPlanes;
          first.stable &&= rims.parent===scene && ties.parent===scene &&
            rims.material.uniforms.cut===rock.material.uniforms.cut &&
            rims.material.uniforms.plane.value===args[1].cx && planes.length===first.cut &&
            (!first.cut || (planes[0].normal.x===-1 && planes[0].constant===args[1].cx));
        };
        return clip;
      };
    }
  });
}

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(40000);
    const errors=[], outside=[], requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{ if (m.text().includes('Shader Error')) errors.push(m.text()); });
    await page.addInitScript(observe);
    let fault='', pause;
    await page.route('**/*',route=>{
      const href = route.request().url();
      if (!href.startsWith(base.href)) { outside.push(href); return route.abort(); }
      const part = new URL(href).pathname.split('/').pop();
      requests.push(part);
      if (part==='OrbitControls.js' && fault==='controls-stall') return pause.then(()=>route.continue().catch(()=>{}));
      if (part==='blue-hole.glb') {
        if(fault==='stall') return pause.then(()=>route.abort().catch(()=>{}));
        if(fault==='missing') return route.abort();
        if(fault==='short') return route.fulfill({body:bytes.subarray(0,512)});
        if(fault==='long') return route.fulfill({body:Buffer.concat([bytes,Buffer.alloc(1)])});
        if(fault==='damage') {
          const body=Buffer.from(bytes);
          body[body.length-20]^=1;
          return route.fulfill({body});
        }
        if(fault==='redirect') return route.fulfill({status:302,headers:{location:'./other.glb'}});
      }
      if (fault && part===fault) return route.abort();
      return route.continue();
    });
    const canvas=page.locator('canvas');
    async function shot(name) {
      await page.waitForTimeout(175);
      if (captures) await page.screenshot({path:path.join(captures,name+'.png')});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow');
    }
    const state=()=>page.evaluate(()=>window.audit);
    const models=()=>requests.filter(s=>s.endsWith('.glb')||s.endsWith('.json'));
    // Exclude the keyboard focus ring and the overlaid touch buttons from pixel comparison.
    const sampleArea=async()=>{
      const {x,y,width,height}=await canvas.boundingBox();
      // In landscape both toolbars overlay the sides. Escape can leave the focus
      // ring on About. Keep the whole center and the exact rendered pixels there.
      const cut=await page.locator('#cut').boundingBox();
      const zoom=await page.locator('#in').boundingBox();
      if(cut.y>=y) {
        const left=Math.ceil(cut.x+cut.width)+6;
        assert(zoom.x-left>width*.52);
        return {x:left,y:y+6,width:Math.floor(zoom.x)-left-6,height:height-12};
      }
      return {x:x+6,y:y+6,width:width-12,height:height-74};
    };
    const tap=id=>page.tap('#'+id);
    const travel=async(id,expected)=>{
      await tap(id);
      await page.waitForFunction(v=>document.getElementById('focus').value===v,expected);
      await page.waitForTimeout(130);
    };
    async function open(suffix='') {
      await page.goto(base.href+suffix);
      await canvas.waitFor();
      await page.waitForFunction(()=>window.audit?.renders>0);
      assert.equal(await page.locator('select,#next').count(),0);
      assert.equal((await state()).count,1);
      assert.deepEqual((await state()).geometry,[156195,745464]);
      assert.deepEqual((await state()).landmarks,[48,16]);
      assert((await state()).equipment.every((value,i)=>i===0 ? value===0 : value>0));
      assert.match(await page.textContent('#limit'),/Approximate scale and depth/);
    }
    async function roundtrip(label) {
      // A pressed button shrinks slightly. Compare the same region for every tap.
      const clip=await sampleArea(), pixels=()=>page.screenshot({clip});
      const before=await pixels(), pose=(await state()).pose;
      await tap('cut');
      assert.equal((await state()).cut,0);
      assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the deeper of two estimated training platforms/);
      assert.equal(await page.getAttribute('#cut','aria-pressed'),'false');
      assert.deepEqual((await state()).pose,pose);
      const intact=await pixels();
      assert(!intact.equals(before),'cut must change pixels '+label);
      if (label==='opening') await shot('intact');
      await tap('cut');
      assert.equal((await state()).cut,1);
      assert.equal(await page.getAttribute('#cut','aria-pressed'),'true');
      assert.deepEqual((await state()).pose,pose);
      assert(before.equals(await pixels()),'same section after toggle '+label);
    }
    await open();
    assert.deepEqual(models(),['blue-hole.glb']);
    const initial=await state();
    await shot('phone');
    const area=await sampleArea(), filled=await page.screenshot({clip:area});
    await tap('fill');
    assert.equal(await page.getAttribute('#fill','aria-pressed'),'false');
    assert.deepEqual((await state()).pose,initial.pose);
    assert(!filled.equals(await page.screenshot({clip:area})));
    assert.match(await page.textContent('#gesture'),/missing rock data/);
    await shot('evidence');
    await roundtrip('evidence');
    await tap('fill');
    assert.equal(await page.getAttribute('#fill','aria-pressed'),'true');
    assert(filled.equals(await page.screenshot({clip:area})));
    assert.deepEqual(models(),['blue-hole.glb']);
    assert.equal(await page.locator('#rail span:visible').count(),3);
    await roundtrip('opening');
    const cdp=await page.context().newCDPSession(page);
    const box=await canvas.boundingBox();
    async function gesture(points) {
      const start=await state();
      for (const [i,row] of points.entries()) {
        const touchPoints=row.map(([u,v],id)=>({id,x:box.x+box.width*u,y:box.y+box.height*v}));
        await cdp.send('Input.dispatchTouchEvent',
          {type:!i?'touchStart':row.length?'touchMove':'touchEnd',touchPoints});
      }
      const moved=await state();
      assert.notDeepEqual(moved.pose,start.pose);
      assert(moved.renders>start.renders);
    }
    await gesture([[[.3,.4]],[[.4,.4]],[[.55,.48]],[]]);
    await gesture([[[.4,.5],[.6,.5]],[[.31,.48],[.68,.48]],[[.25,.46],[.75,.46]],[]]);
    await gesture([[[.28,.4],[.7,.4]],[[.36,.5],[.78,.5]],[[.38,.55],[.8,.55]],[]]);
    await roundtrip('touch');
    await tap('reset');
    await travel('floor','100');
    assert.deepEqual((await state()).pose[1].map(v=>v.toFixed(6)),initial.pose[1].map(v=>v.toFixed(6)));
    await tap('in'); await tap('in');
    assert.equal(await page.textContent('#level'),' · ≈26 m');
    assert.equal(await page.getAttribute('#focus','aria-valuetext'),'Near the lowest captured rock, about 26 metres below the surface');
    await shot('floor');
    await canvas.press('Shift+ArrowRight');
    await roundtrip('floor after pan');
    for(let i=0;i<12;i++) await canvas.press('ArrowRight');
    await roundtrip('opposite side');
    await canvas.press('Home');
    for (const id of ['up','down','left','right','in','out']) {
      const before=await state();
      await tap(id);
      assert.notDeepEqual((await state()).pose,before.pose);
    }
    await tap('floor'); await tap('reset');
    await page.waitForTimeout(660);
    assert.equal(await page.inputValue('#focus'),'38');
    await travel('surface','0');
    assert.equal(await page.textContent('#level'),' · 0 m');
    await tap('cut');
    for(let i=0;i<5;i++) await canvas.press('ArrowUp');
    await tap('in');
    await shot('above');
    await tap('reset');
    await page.emulateMedia({reducedMotion:'reduce'});
    await travel('floor','100');
    await page.locator('#focus').press('Home');
    assert.equal(await page.inputValue('#focus'),'0');
    await page.locator('#focus').press('ArrowRight');
    assert.equal(await page.inputValue('#focus'),'1');
    assert.equal(await page.getAttribute('#focus','aria-valuetext'),'1% down, near the surface');
    await page.locator('#focus').press('ArrowRight');
    assert.equal(await page.getAttribute('#focus','aria-valuetext'),'2% down, about 1 metre below the surface');
    await page.locator('#focus').press('End');
    assert.equal(await page.inputValue('#focus'),'100');
    await tap('reset');
    for(const [width,height] of [[320,568],[640,360],[844,390],[1280,820]]) {
      await page.setViewportSize({width,height});
      await shot('width-'+width);
      assert.equal(await page.locator('#rail span:visible').count(),3);
      const stage=await canvas.boundingBox();
      assert(stage.width>=width-2 && stage.height>=160);
      assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
      const pose=(await state()).pose;
      await tap('about');
      await page.waitForFunction(()=>document.activeElement?.id==='close');
      const close=page.locator('#close');
      assert(await close.evaluate(b=>b.getBoundingClientRect().top>=0 && b.getBoundingClientRect().bottom<=innerHeight));
      assert.match(await page.textContent('dialog'),/several metres/);
      assert.match(await page.textContent('dialog'),/white floats.*red floats/);
      if (width===320) await shot('notes');
      await page.locator('dialog').evaluate(d=>{d.scrollTop=d.scrollHeight;});
      assert(await close.evaluate(b=>b.getBoundingClientRect().top>=0));
      if(width===640) await page.keyboard.press('Escape'); else await tap('close');
      await page.waitForFunction(()=>document.activeElement?.id==='about');
      assert.deepEqual((await state()).pose,pose);
      if (width===320 || width===640) {
        await roundtrip('narrow '+width);
        await travel('surface','0');
        for(let i=0;i<5;i++) await canvas.press('ArrowUp');
        await tap('in');
        await tap('cut');
        await shot('above-'+width);
        await tap('cut');
        await roundtrip('overhead '+width);
        await tap('reset');
      }
    }
    assert.equal((await state()).stable,true);
    assert.equal((await state()).count,1);
    assert.deepEqual(models(),['blue-hole.glb']);
    assert.deepEqual(errors,[]);
    console.log('PASS one asset, camera, mesh, opposite-side cut, touch, focus, keyboard, interrupted travel, portrait, landscape, desktop');

    async function failed() {
      await page.waitForFunction(()=>document.querySelector('#message p').textContent.includes('eload'));
      assert(await canvas.isHidden());
      assert(await page.isVisible('#message a'));
      assert(await page.isDisabled('#cut'));
      assert(await page.isHidden('.tools'));
    }
    await page.setViewportSize({width:390,height:844});
    await canvas.evaluate(el=>el.dispatchEvent(new Event('webglcontextlost')));
    await failed();
    await shot('lost');
    for(const kind of ['missing','short','long','damage','redirect','model.js','scene.js','three.min.js','OrbitControls.js']) {
      fault=kind;
      await page.goto(base.href+'?edition=4&view=shore');
      await failed();
    }
    assert(!requests.includes('other.glb'));
    // Even a missing entry point leaves a real, usable HTML retry link.
    fault='site.js';
    await page.goto(base.href);
    assert(await canvas.isHidden());
    fault='';
    await page.tap('#message a');
    await canvas.waitFor();
    assert.equal(await page.locator('#views').count(),0);
    await open('?edition=4&view=floor');
    await open('?view=shore&edition=4');
    await open('?view=../../other.json');
    assert(!requests.includes('other.json'));
    if (process.env.PREVIOUS_HTML) {
      const old=base.href+'?stale=html';
      await page.route(old,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(process.env.PREVIOUS_HTML)}));
      await page.goto(old);
      await page.getByText('Open Blue Hole in 3D').waitFor();
      await page.tap('#message a');
      await canvas.waitFor();
      assert.equal(await page.locator('#views').count(),0);
      await page.unroute(old);
    }
    if (process.env.PRIOR_EDITION) {
      const old=base.href+'?stale=edition';
      await page.route(old,route=>route.fulfill({contentType:'text/html',body:fs.readFileSync(process.env.PRIOR_EDITION)}));
      await page.goto(old);
      await page.getByText(/Explore was updated/).waitFor();
      await page.tap('#message a');
      await canvas.waitFor();
      assert.equal((await state()).count,1);
      await page.unroute(old);
    }
    if (base.hostname==='127.0.0.1') {
      // A stalled model times out. Retrying in a fresh document keeps the old response out.
      let release;
      pause=new Promise(resolve=>{release=resolve;});
      fault='stall';
      await page.goto(base.href+'?retry');
      await failed();
      fault='';
      await page.tap('#message a');
      await canvas.waitFor();
      release();
      await page.waitForTimeout(120);
      assert.equal((await state()).count,1);
      assert(await page.isVisible('canvas'));
      // A late controls script must not start a stale model request after failure.
      const loads = models().length;
      pause = new Promise(resolve=>{release=resolve;});
      fault = 'controls-stall';
      await page.goto(base.href+'?controls',{waitUntil:'domcontentloaded'});
      await failed();
      assert.match(await page.textContent('#message p'),/Rotation controls/);
      fault = '';
      release();
      await page.waitForTimeout(500);
      assert.equal(models().length,loads);
      assert(await canvas.isHidden());
      await page.tap('#message a');
      await canvas.waitFor();
      assert.equal((await state()).count,1);
      // On WebGL 1 a phone may have uint indices but no standard derivatives.
      await page.addInitScript(()=>{
        const original=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(name,...args) {
          if (name==='webgl2') return null;
          const gl=original.call(this,name,...args);
          if (gl && gl.getExtension) {
            const get=gl.getExtension.bind(gl);
            gl.getExtension=id=>id==='OES_standard_derivatives'?null:get(id);
          }
          return gl;
        };
      });
      await page.goto(base.href+'?limited');
      await failed();
      assert.match(await page.textContent('#message p'),/3D graphics/);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(outside,[]);
    console.log('PASS',base.href,'legacy links, graphics loss, network failure, damaged payload, retry and same-origin requests');
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1;});

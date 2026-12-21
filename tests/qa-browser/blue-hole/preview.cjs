// BH-004, BH-009, BH-010, BH-011, BH-018, BH-019, BH-020, BH-021 · Run against the staged Pages subpath or its public URL.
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
        first.equipment = [tags.getW(166576),tags.getW(166577),tags.getW(167360)];
        const rims = scene.getObjectByName('Training frame outlines');
        const ties = scene.getObjectByName('Estimated float connections');
        first.landmarks = [rims.geometry.index.count, ties.geometry.getAttribute('position').count];
        const art=['Entry platform','East entry','Estimated outline'].map(name=>scene.getObjectByName(name));
        const cable=scene.getObjectByName('Descent cords'),bars=scene.getObjectByName('Descent bars');
        first.descent=[cable.geometry.attributes.position.count,bars.geometry.attributes.position.count];
        // Fence GPU work before taking exact round-trip screenshots. This
        // observer runs in the test page only, never in the published scene.
        let eye;
        window.finishForCapture=()=>{};
        scene.onBeforeRender = (renderer,s,camera) => {
          if(!eye) window.finishForCapture=()=>renderer.getContext().finish();
          eye ||= camera;
          first.renders++;
          const box=renderer.domElement.getBoundingClientRect();
          const buoy=new args[0].Vector3(...args[1].descent().buoy).project(camera);
          first.size=[box.width,box.height];
          first.buoyY=box.y+box.height*(1-buoy.y)/2;
          first.illustrated=art.map(o=>o.visible);
          first.stable &&= s===scene && camera===eye && rock.parent===scene &&
            rock.geometry===geometry && geometry.getAttribute('position')===position;
          first.pose = [camera.position.toArray(),camera.quaternion.toArray()];
          first.geometry = [position.count,geometry.index.count];
          first.cut = rock.material.uniforms.cut.value;
          const planes = ties.material.clippingPlanes;
          first.stable &&= bars.material.clippingPlanes.length===first.cut &&
            cable.material.clippingPlanes.length===first.cut &&
            scene.getObjectByName('Descent line').material.uniforms.cut===rock.material.uniforms.cut;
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
      assert.deepEqual((await state()).geometry,[167361,800775]);
      assert.deepEqual((await state()).landmarks,[48,16]);
      assert.deepEqual((await state()).descent,[32,6]);
      assert((await state()).equipment.every((value,i)=>i===0 ? value===0 : value>0));
      assert.match(await page.textContent('#limit'),/Approximate scale and depth/);
    }
    async function roundtrip(label) {
      // A pressed button shrinks slightly. Compare the same region for every tap.
      const clip=await sampleArea();
      async function pixels() {
        // Wait for the WebGL layer and the overlaid labels to paint together.
        await page.evaluate(async()=>{
          await document.fonts.ready;
          window.finishForCapture();
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
        });
        return page.screenshot({clip});
      }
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
      const after=await pixels();
      if(captures && !before.equals(after)) {
        for(const [suffix,image] of Object.entries({before,intact,after,later:await pixels()}))
          fs.writeFileSync(path.join(captures,label.replaceAll(' ','_')+'-'+suffix+'.png'),image);
      }
      assert(before.equals(after),'same section after toggle '+label);
    }
    await open();
    assert.deepEqual(models(),['blue-hole.glb']);
    const initial=await state();
    await shot('phone');
    assert.equal(await page.textContent('#units'),'ft');
    assert.deepEqual(initial.illustrated,[true,true,true]);
    await tap('above');
    await shot('map');
    assert(await page.isHidden('#section-note'));
    for(const [key,depth] of [['red','20 ft'],['white','25 ft']]) {
      const pin=page.locator('#pins [data-place='+key+']');
      assert(await pin.isVisible());
      assert((await pin.textContent()).endsWith(depth));
    }
    const overhead=(await state()).pose;
    await tap('labels');
    assert.equal(await page.locator('#pins button:visible').count(),0);
    await tap('labels'); await tap('units');
    assert.deepEqual((await state()).pose,overhead);
    assert.equal(await page.textContent('#units'),'m');
    assert.match(await page.textContent('#pins [data-place=white]'),/7\.6 m/);
    await tap('guide'); await shot('places');
    assert.equal(await page.locator('#spots button').count(),9);
    await page.tap('#spots [data-place=entry]');
    assert.equal(await page.textContent('#subject'),'Stair landing');
    await shot('landing');
    await page.locator('#detail summary').tap();
    assert.match(await page.textContent('#line'),/waist-deep/);
    await page.locator('#detail summary').tap();
    await tap('next-stop');
    assert.equal(await page.textContent('#subject'),'The V');
    await shot('point');
    await tap('next-stop');
    assert.equal(await page.textContent('#subject'),'East entry');
    assert.match(await page.textContent('#line'),/giant strides and back rolls/);
    assert.equal(await page.textContent('#level'),' · 0 m');
    await shot('east');
    await page.locator('#detail summary').tap();
    await shot('east-note');
    const label=await page.locator('#pins [data-place=east]').boundingBox();
    assert((await page.locator('#detail p').boundingBox()).y>label.y+label.height+19);
    await page.locator('#detail summary').tap();
    const entry=(await state()).pose;
    await tap('fill');
    assert.deepEqual((await state()).illustrated,[false,false,false]);
    assert.deepEqual((await state()).pose,entry);
    assert(await page.locator('#pins [data-place=east]').isHidden());
    await tap('fill'); await tap('cut');
    assert.deepEqual((await state()).pose,entry);
    assert.deepEqual((await state()).illustrated,[true,true,true]);
    await tap('cut');
    for(let i=0;i<3;i++) await canvas.press('ArrowDown');
    await shot('below-east');
    await tap('guide');
    await page.tap('#spots [data-place=line]');
    assert.equal(await page.textContent('#subject'),'Descent line');
    assert.match(await page.textContent('#line'),/three short bars/);
    await shot('descent');
    async function rotate(width,height) {
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>window.audit.size[0]===w,width);
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>done())));
    }
    const focusLine=(await state()).pose;
    await rotate(844,390);
    await shot('descent-rotated');
    const top=await page.locator('#here summary').boundingBox();
    assert((await state()).buoyY>top.y+top.height+3);
    await rotate(390,844);
    assert.deepEqual((await state()).pose,focusLine);
    await tap('cut');
    assert.deepEqual((await state()).pose,focusLine);
    assert(await page.locator('#pins [data-place=line]').isHidden());
    await tap('cut');
    await canvas.press('ArrowLeft');
    const beforePan=(await state()).pose[0];
    await canvas.press('Shift+ArrowDown');
    const [panned,turned]=(await state()).pose;
    assert.notDeepEqual(panned,beforePan);
    assert.notDeepEqual(turned,focusLine[1]);
    await rotate(844,390);
    await rotate(390,844);
    assert((await state()).pose[0].every((v,i)=>Math.abs(v-panned[i])<1e-8));
    assert((await state()).pose[1].every((v,i)=>Math.abs(v-turned[i])<1e-8));
    await tap('dismiss'); await tap('reset');
    assert.deepEqual((await state()).pose,initial.pose);
    assert.deepEqual(models(),['blue-hole.glb']);
    await shot('first-metric');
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
    assert.match(await page.textContent('#section-note'),/Training platforms.*Red cut, white hidden/);
    assert(await page.isVisible('#section-note'));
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
    const start=await page.locator('#pins [data-place=entry]').boundingBox();
    const u=(start.x+start.width*.5-box.x)/box.width,v=(start.y+start.height*.5-box.y)/box.height;
    await gesture([[[u,v]],[[u+.1,v+.09]],[[u+.2,v+.2]],[]]);
    assert(await page.locator('#here').isHidden());
    await tap('reset');
    await page.tap('#pins [data-place=entry]');
    assert.equal(await page.textContent('#subject'),'Stair landing');
    await tap('reset');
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
        await tap('above');
        for(const place of ['red','white','entry','east']) {
          assert(await page.isVisible('#pins [data-place='+place+']'),place+' pin at '+width);
        }
        await shot('map-'+width);
        await tap('guide');
        await page.tap('#spots [data-place=line]');
        await shot('descent-'+width);
        const top=await page.locator('#here summary').boundingBox();
        assert((await state()).buoyY>top.y+top.height+3);
        await tap('reset');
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
    for(const kind of ['missing','short','long','damage','redirect','model.js','scene.js','controller.js','places.js','ground.js','landscape.js','atlas.js','three.min.js','OrbitControls.js']) {
      fault=kind;
      await page.goto(base.href+'?edition=4&view=shore');
      await failed();
    }
    assert(!requests.includes('other.glb'));
    // Even a missing entry point leaves a real, usable HTML retry link.
    fault='site.js';
    await page.goto(base.href);
    assert(await canvas.isHidden());
    await page.tap('#loading-note summary');
    assert(await page.isVisible('#loading-note p'));
    fault='';
    await page.tap('#message a');
    await canvas.waitFor();
    assert.equal(await page.locator('#views').count(),0);
    for(const asset of ['divers.webp','pixels.js']){
      fault=asset;
      await open();
      assert(await page.isHidden('.friends'));
      await tap('about');
      assert(await page.isVisible('#buddy-note'));
      await tap('close');
      await tap('guide');
      await page.tap('#spots [data-place=east]');
      assert.equal(await page.textContent('#subject'),'East entry');
    }
    fault='';
    await open('?edition=4&view=floor');
    assert(await page.isVisible('.friends'));
    assert(await page.isHidden('#buddy-note'));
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

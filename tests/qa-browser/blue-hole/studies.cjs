// BH-010 · Verify the served subpath with touch emulation. Requires Playwright.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const home = new URL(process.argv[2]);
const captures = process.env.CAPTURES;
if (captures) fs.mkdirSync(captures,{recursive:true});
async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(30000);
    const errors = [], outside = [], models = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().includes('Shader Error')) errors.push(m.text())});
    let bad = '';
    await page.route('**/*',route=>{
      const u = route.request().url();
      if (!u.startsWith(home.href)) {outside.push(u);return route.abort()}
      if (u.endsWith('.json')) models.push(u.split('/').pop());
      if (bad && u.endsWith(bad)) return route.abort();
      return route.continue();
    });
    async function shot(name) {
      await page.waitForTimeout(160);
      if (captures) await page.screenshot({path:path.join(captures,name+'.png')});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    const canvas=page.locator('canvas');
    const pixels=()=>canvas.screenshot();
    await page.goto(home.href);
    await canvas.waitFor();
    await shot('phone');
    assert.equal(await page.inputValue('#views'),'terrain');
    assert.deepEqual(models.sort(),['cross-wall.json','floor.json','rising-rock.json']);
    assert.equal(await page.textContent('#counts'),'85,110 points · 135,678 triangles');
    assert.match(await page.textContent('#scope'),/Estimated scale · Depth unknown/);
    assert.match(await page.textContent('#note'),/missing data.*overlap/);
    const expanded = await pixels();
    await turnAndZoom();
    await page.tap('#about');
    await shot('terrain-notes');
    assert.match(await page.textContent('#appearance'),/about 30 metres/);
    await page.tap('#close');
    await canvas.press('Shift+ArrowLeft');
    assert(!expanded.equals(await pixels()));
    await page.tap('#reset');
    await page.setViewportSize({width:320,height:568});
    await shot('terrain-narrow');
    assert.equal(await page.locator('.patch:visible').count(),2);
    await page.tap('[data-mode="mesh"]');
    await shot('terrain-mesh');
    await page.tap('[data-mode="slice"]');
    assert.equal(await page.locator('.patch:visible').count(),0);
    const cutRock = await pixels();
    await shot('terrain-section');
    for (let step=0;step<15;step++) await page.locator('#cut').press('ArrowLeft');
    assert.equal(await page.inputValue('#cut'),'35');
    await shot('terrain-cross');
    assert(!cutRock.equals(await pixels()));
    await page.locator('#cut').press('End');
    assert(!cutRock.equals(await pixels()));
    await shot('terrain-wall-end');
    await page.locator('#cut').press('Home');
    await shot('terrain-wall-start');
    await page.setViewportSize({width:640,height:360});
    await page.tap('#reset');
    assert(await page.isHidden('#cut'));
    await shot('terrain-landscape');
    await page.setViewportSize({width:390,height:844});
    await choose('floor');
    assert(!expanded.equals(await pixels()));
    await choose('ledges');
    await page.tap('#about');
    assert.match(await page.innerText('#counts'),/10,269 points/);
    await page.tap('#close');
    async function turnAndZoom() {
      const start=await pixels();
      const {x,y,width,height}=await canvas.boundingBox();
      const cdp=await page.context().newCDPSession(page);
      for (const [type,dx] of [['touchStart',0],['touchMove',50],['touchMove',90],['touchEnd',0]]) {
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:
          [{x:x+width*.3+dx,y:y+height*.4}]});
      }
      assert(!start.equals(await pixels()),'drag must redraw');
      await page.tap('#reset');
      await canvas.press('ArrowUp');
      assert(!start.equals(await pixels()),'keyboard must redraw');
      await page.tap('#reset');
      await page.tap('#closer');
      assert(!start.equals(await pixels()),'zoom must redraw');
      await page.tap('#farther');
      await page.tap('#reset');
    }
    await turnAndZoom();
    await page.tap('#left');
    await page.tap('#right');
    await page.tap('[data-mode="mesh"]');
    await shot('wire');
    async function choose(view) {
      if (await page.inputValue('#views') !== view) {
        models.length = 0;
        await Promise.all([page.waitForURL('**/?edition=5&view='+view),page.selectOption('#views',view)]);
        await canvas.waitFor();
        assert.equal(await page.inputValue('#views'),view);
        if (view==='terrain') assert.deepEqual(models.sort(),['cross-wall.json','floor.json','rising-rock.json']);
        else if (view==='shore') assert.deepEqual(models.sort(),['entry-rim.json','exit-rim.json','steps.json']);
        else assert.equal(models.length,view==='basin'?0:1);
      }
    }
    await choose('slope');
    await canvas.waitFor();
    assert.match(await page.textContent('#counts'),/11,587 points/);
    await page.setViewportSize({width:320,height:568});
    await shot('narrow');
    await page.tap('[data-mode="slice"]');
    const mid=await pixels();
    await page.locator('#cut').press('Home');
    assert(!mid.equals(await pixels()),'slice must move');
    await page.locator('#cut').press('End');
    await shot('slice');
    await page.tap('#reset');
    assert(await page.isHidden('#cut'));
    assert.equal(await page.inputValue('#cut'),'50');
    await page.setViewportSize({width:640,height:360});
    await shot('wide');
    for (const view of ['slope','wall']) {
      await choose(view);
      await canvas.waitFor();
      await turnAndZoom();
      const before = await pixels();
      await page.tap('#left');
      assert(!before.equals(await pixels()));
      await page.tap('#reset');
    }
    assert.match(await page.textContent('#counts'),/7,123 points/);
    await page.setViewportSize({width:390,height:844});
    await shot('wall');
    await page.setViewportSize({width:640,height:360});
    for (const view of ['outcrop','masonry','steps','land']) {
      await choose(view);
      await turnAndZoom();
      await page.setViewportSize({width:320,height:568});
      await shot(view+'-small');
      await page.setViewportSize({width:390,height:844});
      await shot(view);
      assert.match(await page.textContent('#scope'),view==='land'?/2016 lidar/:/Unscaled here/);
      await page.tap('#about');
      await shot(view+'-note');
      await page.tap('#close');
      await page.tap('[data-mode="slice"]');
      await page.tap('#reset');
      await page.setViewportSize({width:640,height:360});
    }
    await page.goBack();
    await canvas.waitFor();
    assert.equal(await page.inputValue('#views'),'steps');
    await page.goForward();
    await canvas.waitFor();
    assert.equal(await page.inputValue('#views'),'land');
    await choose('shore');
    assert.equal(await page.textContent('#counts'),'Three pieces · 5,847 triangles');
    for (const [width,height] of [[640,360],[320,568],[390,844],[1280,820]]) {
      await page.setViewportSize({width,height});
      await page.tap('#reset');
      await shot('shore-'+width);
      assert.deepEqual((await page.locator('.patch:visible').allTextContents()).sort(),['Entry','Outcrop']);
      const all = await pixels();
      await page.tap('button:text-is("Entry")');
      assert(await page.isHidden('#cut'));
      await shot('entry-'+width);
      assert.deepEqual((await page.locator('.patch:visible').allTextContents()).sort(),['Fitted steps','Stonework']);
      const entry = await pixels();
      assert(!entry.equals(all));
      await page.tap('button:text-is("Outcrop")');
      await shot('look-'+width);
      assert.equal(await page.locator('.patch:visible').count(),0);
      const rock = await pixels();
      assert(!rock.equals(entry) && !rock.equals(all));
      await canvas.press('Home');
      assert.equal(await page.getAttribute('button:text-is("Overview")','aria-pressed'),'true');
    }
    await page.setViewportSize({width:390,height:844});
    await page.tap('#about');
    await shot('shore-notes');
    await page.tap('#close');
    await turnAndZoom();
    await page.tap('button:text-is("Entry")');
    const detail = await pixels();
    await canvas.press('Shift+ArrowRight');
    assert(!detail.equals(await pixels()));
    await page.setViewportSize({width:640,height:360});
    await choose('floor');
    await canvas.waitFor();
    await turnAndZoom();
    await shot('floor-landscape');
    assert.match(await page.textContent('#appearance'),/about 20 metres/);
    assert.equal(await page.textContent('#counts'),'24,595 points · 42,963 triangles');
    await page.setViewportSize({width:320,height:568});
    await shot('floor-small');
    await page.setViewportSize({width:390,height:844});
    await shot('floor');
    const unpanned = await pixels();
    await canvas.press('Shift+ArrowDown');
    assert(!unpanned.equals(await pixels()));
    await page.tap('#reset');
    const box=await canvas.boundingBox();
    const cdp=await page.context().newCDPSession(page);
    const coords=()=>page.locator('.patch').first().evaluate(el=>parseFloat(el.style.left));
    const originalX=await coords();
    for (const dx of [0,18,35]) {
      await cdp.send('Input.dispatchTouchEvent',{type:dx?'touchMove':'touchStart',
        touchPoints:[-35,35].map((offset,id)=>({id,x:box.x+box.width/2+offset+dx,y:box.y+box.height/2}))});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(120);
    assert(Math.abs(await coords()-originalX)>10,'two fingers pan the survey');
    const pannedX=await coords();
    const spacing=()=>page.locator('.patch').evaluateAll(nodes=>Math.abs(
      parseFloat(nodes[0].style.left)-parseFloat(nodes[1].style.left)));
    const beforePinch=await spacing();
    for (const d of [35,40,45]) {
      await cdp.send('Input.dispatchTouchEvent',{type:d===35?'touchStart':'touchMove',
        touchPoints:[-d,d].map((offset,id)=>({id,x:box.x+box.width/2+offset,y:box.y+box.height/2}))});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(160);
    assert(await spacing()>beforePinch*1.1,'pinch changes distance');
    await page.tap('#closer');
    await page.tap('#farther');
    await page.setViewportSize({width:640,height:360});
    await shot('panned-landscape');
    await page.setViewportSize({width:390,height:844});
    await page.waitForTimeout(180);
    assert(Math.abs(await coords()-originalX)>10 && Math.abs(await coords()-pannedX)<30);
    await page.tap('#reset');
    assert(Math.abs(await coords()-originalX)<1,'reset restores the center');
    await page.tap('[data-mode="slice"]');
    await page.locator('#cut').press('Home');
    await shot('floor-section');
    await page.tap('#reset');
    await choose('bottom');
    await turnAndZoom();
    await shot('bottom-wide');
    await page.setViewportSize({width:390,height:844});
    await shot('bottom');
    assert.equal(await page.locator('.patch:visible').count(),2);
    assert.equal(await page.textContent('#counts'),'2,021 points');
    assert.match(await page.textContent('#scope'),/Unscaled here/);
    const fine = await pixels();
    let release;
    const hold = new Promise(resolve=>{release=resolve});
    const delayed = '**/explore/rock-ledges.json';
    await page.route(delayed,async route=>{await hold; await route.continue()});
    const started=page.waitForRequest(delayed);
    await page.tap('text=Rocks');
    await started;
    await page.tap('text=Slice');
    release();
    await page.unroute(delayed);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.getAttribute('[data-mode="slice"]','aria-pressed'),'true');
    assert.match(await page.textContent('#note'),/band/);
    await page.reload();
    await canvas.waitFor();
    bad='rock-slope.json';
    await page.tap('text=Rocks');
    await page.waitForFunction(()=>document.querySelector('#note').textContent.includes('retry'));
    assert.equal(await page.getAttribute('[data-mode="surface"]','aria-pressed'),'true');
    bad='';
    await page.tap('text=Rocks');
    await page.waitForFunction(()=>document.querySelector('#note').textContent.includes('Trial fit'));
    await shot('together');
    assert(!fine.equals(await pixels()));
    await page.setViewportSize({width:320,height:568});
    await shot('bottom-narrow');
    await page.tap('text=Slice');
    assert.equal(await page.locator('.patch:visible').count(),0);
    const section = await pixels();
    await page.locator('#cut').press('Home');
    assert(!section.equals(await pixels()));
    await shot('bottom-slice');
    await page.locator('#cut').press('End');
    await page.tap('#reset');
    assert.equal(await page.getAttribute('[data-mode="surface"]','aria-pressed'),'true');
    await choose('land');
    await page.setViewportSize({width:640,height:360});
    await page.tap('#next');
    await page.waitForURL('**/?edition=5&view=basin');
    await canvas.waitFor();
    await shot('diagram');
    await page.tap('text=Side');
    await page.tap('#closer');
    assert.equal(await page.getAttribute('text=Side','aria-pressed'),'true');
    await canvas.press('ArrowLeft');
    assert.equal(await page.getAttribute('text=Orbit','aria-pressed'),'true');
    await page.tap('text=Top');
    await page.setViewportSize({width:390,height:844});
    await page.tap('#reset');
    await shot('size');
    for(const fault of ['cross-wall.json','floor.json','rising-rock.json','three.min.js','OrbitControls.js']) {
      bad=fault;
      await page.goto(home.href);
      await page.waitForFunction(()=>document.querySelector('#message p').textContent.includes('eload'));
      assert(await canvas.isHidden());
      assert(await page.isHidden('#controls'));
      bad='';
      await page.tap('#message a');
      await canvas.waitFor();
    }
    for (const member of ['cross-wall.json','floor.json','rising-rock.json']) {
      const pattern = '**/explore/'+member;
      await page.route(pattern,route=>route.fulfill({body:'{}'}));
      await page.goto(home.href+'?view=terrain&edition=5');
      await page.getByText('This view could not load.',{exact:false}).waitFor();
      assert(await canvas.isHidden() && await page.isHidden('#controls'));
      await choose(member==='floor.json'?'wall':'floor');
      await page.unroute(pattern);
      await choose('terrain');
    }
    const pauseWall = '**/explore/rising-rock.json';
    let releaseWall;
    const wallReady = new Promise(resolve=>{releaseWall=resolve});
    await page.route(pauseWall,async route=>{await wallReady; await route.continue()});
    const loadingWall = page.waitForRequest(pauseWall);
    await page.goto(home.href+'?view=terrain&edition=5');
    await loadingWall;
    assert(await canvas.isHidden() && await page.isHidden('#controls'));
    await choose('floor');
    releaseWall();
    await page.unroute(pauseWall);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.textContent('#counts'),'24,595 points · 42,963 triangles');
    const held = '**/explore/entry-rim.json';
    let resumeRim;
    const waitForRim = new Promise(resolve=>{resumeRim=resolve});
    await page.route(held,async route=>{await waitForRim; await route.continue()});
    const loading = page.waitForRequest(held);
    await page.goto(home.href+'?view=shore&edition=5');
    await loading;
    assert(await canvas.isHidden() && await page.isHidden('#controls'));
    await choose('steps');
    resumeRim();
    await page.unroute(held);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.textContent('#heading'),'Stairs');
    assert.equal(await page.locator('.patch:visible').count(),0);
    for (const fault of ['entry-rim.json','steps.json','exit-rim.json']) {
      const path='**/explore/'+fault;
      await page.route(path,route=>fault==='steps.json'?route.fulfill({body:'{}'}):route.abort());
      await page.goto(home.href+'?view=shore&edition=5');
      await page.getByText('This view could not load.',{exact:false}).waitFor();
      assert(await canvas.isHidden() && await page.isHidden('#controls'));
      assert.equal(await page.locator('.patch:visible').count(),0);
      await page.unroute(path);
      await page.tap('#message a');
      await canvas.waitFor();
      assert.equal(await page.inputValue('#views'),'shore');
    }
    for (const corrupt of [false,true]) {
      const pattern='**/explore/bottom.json';
      await page.route(pattern,route=>corrupt ? route.fulfill({body:'{}'}) : route.abort());
      await page.goto(home.href+'?view=bottom&edition=5');
      await page.waitForFunction(()=>document.querySelector('#message p').textContent.includes('eload'));
      assert(await canvas.isHidden());
      await page.unroute(pattern);
      await page.tap('#message a');
      await canvas.waitFor();
      assert.equal(await page.inputValue('#views'),'bottom');
    }
    // A previous picker knows the rim but lacks the combined view. Leave its data hidden.
    const priorPage = await page.evaluate(async()=> (await fetch('./')).text());
    assert(priorPage.includes('value="terrain"'));
    await page.route('**/?view=shore&old',route=>route.fulfill({contentType:'text/html',
      body:priorPage.replace('<option value="terrain">Floor + wall</option>','')}));
    await page.goto(home.href+'?view=shore&old');
    await page.getByText('Explore was updated.',{exact:false}).waitFor();
    await page.tap('#message a');
    await canvas.waitFor();
    assert.equal(await page.inputValue('#views'),'shore');
    await page.route('**/?old',route=>route.fulfill({contentType:'text/html',
      body:'<canvas></canvas><div id="message"><p></p><a>Reload</a></div><script src="./explore/view.js"></script>'}));
    await page.goto(home.href+'?old');
    await page.getByText('Explore was updated.',{exact:false}).waitFor();
    await page.tap('#message a');
    await canvas.waitFor();
    assert.equal(await page.inputValue('#views'),'terrain');
    await page.setViewportSize({width:1280,height:820});
    await shot('desktop');
    assert.deepEqual(errors,[]);
    assert.deepEqual(outside,[]);
    console.log('PASS',home.href,'touch, keyboard, zoom, modes, reset, three-layer floor and wall, individual surfaces, three-piece rim, bottom points, diagram, failures, retry, local assets');
  } finally {await browser.close()}
}
run().catch(e=>{ console.error(e); process.exitCode=1 });

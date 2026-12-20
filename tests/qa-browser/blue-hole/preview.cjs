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
    page.setDefaultTimeout(8500);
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
        await Promise.all([page.waitForURL('**/?view='+view),page.selectOption('#views',view)]);
        await canvas.waitFor();
        assert.equal(await page.inputValue('#views'),view);
        assert.equal(models.length,view==='basin'?0:1);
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
      assert.match(await page.textContent('#scope'),view==='land'?/2016 lidar/:/Scale unknown/);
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
    await page.tap('#next');
    await page.waitForURL('**/?view=basin');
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
    for(const fault of ['rock-ledges.json','three.min.js','OrbitControls.js']) {
      bad=fault;
      await page.goto(home.href);
      await page.waitForFunction(()=>document.querySelector('#message p').textContent.includes('eload'));
      assert(await canvas.isHidden());
      assert(await page.isHidden('#controls'));
      bad='';
      await page.tap('#message a');
      await canvas.waitFor();
    }
    await page.route('**/?old',route=>route.fulfill({contentType:'text/html',
      body:'<canvas></canvas><div id="message"><p></p><a>Reload</a></div><script src="./explore/view.js"></script>'}));
    await page.goto(home.href+'?old');
    await page.getByText('Explore was updated.',{exact:false}).waitFor();
    await page.tap('#message a');
    await canvas.waitFor();
    assert.equal(await page.inputValue('#views'),'ledges');
    await page.setViewportSize({width:1280,height:820});
    await shot('desktop');
    assert.deepEqual(errors,[]);
    assert.deepEqual(outside,[]);
    console.log('PASS',home.href,'touch, keyboard, zoom, modes, reset, seven exports, diagram, failures, retry, local assets');
  } finally {await browser.close()}
}
run().catch(e=>{ console.error(e); process.exitCode=1 });

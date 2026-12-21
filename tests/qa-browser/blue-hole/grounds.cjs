'use strict';
// BH-008, BH-025. A real guide visit, a manual turn and a corrupt optional file.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=new URL(process.argv[2]);
assert(url.protocol==='http:' && ['127.0.0.1','localhost'].includes(url.hostname));
async function visit(browser,map,damage){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.addInitScript(()=>{
      let api;
      Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>api,set(value){
        api=value;
        for(const key of ['open','preview']){
          const start=api[key];
          api[key]=async(...args)=>window.w=await start(...args);
        }
      }});
    });
    if(damage)await p.route('**/grounds.bin*',route=>route.fulfill({body:Buffer.alloc(891402)}));
    await p.goto(new URL(map?'terrain/':'./',url).href);
    const tap=id=>p.locator('#'+id).tap();
    await p.waitForFunction(()=>!!window.w?.clip.rim);
    if(!map)await tap('enter');
    if(damage){
      await p.waitForFunction(()=>!document.getElementById('grounds-status').hidden);
      assert(await p.evaluate(()=>!w.clip.grounds && !w.stopped && document.getElementById('grounds-guide').hidden));
      await tap('cut');
      assert(await p.evaluate(()=>w.cut && !w.stopped));
      return;
    }
    await p.waitForFunction(()=>!!window.w.clip.grounds);
    await tap(map?'guide':'book');
    await tap('grounds-guide');
    const select=key=>p.selectOption('#grounds-view',key);
    await p.waitForFunction(()=>w.groundsKey==='site');
    assert(await p.evaluate(()=>w.clip.grounds.visible && !w.cut && Math.abs(Math.sin(w.heading()*Math.PI/180))<.001));
    await p.locator('#grounds-labels [data-view=bath]').tap();
    assert.equal(await p.evaluate(()=>w.groundsKey),'bath');
    for(const key of ['hall','shades','lots','steps','rim','shelter']){
      await select(key);
      assert.equal(await p.evaluate(()=>w.groundsKey),key);
    }
    await p.locator('#map canvas').press('ArrowRight');
    assert(await p.evaluate(()=>{
      const before=w.project(w.orbit.target).y;
      w.resize();
      return Math.abs(before-w.project(w.orbit.target).y)<.01;
    }));
    await select('site');
    await p.setViewportSize({width:568,height:320});
    await p.waitForFunction(()=>w.camera.aspect>2);
    assert(await p.evaluate(()=>w.clip.grounds.visible && !w.stopped));
    await tap('grounds-pool');
    assert(await p.evaluate(()=>!w.groundsKey && w.camera.far===400 && w.camera.fov===39));
    await tap('cut');
    assert(await p.evaluate(()=>w.cut && !w.clip.grounds.visible && w.clip.rim.visible));
  }finally{
    await p.close();
    assert.deepEqual(errors,[]);
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:process.env.BH_CHROME_GPU?
    ['--enable-gpu','--use-angle=gl','--disable-dev-shm-usage']:['--enable-unsafe-swiftshader']});
  try{
    await visit(browser,false,false);
    await visit(browser,true,false);
    await visit(browser,false,true);
    console.log('Both grounds guides, manual framing, pool, cut and corrupt transfer passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

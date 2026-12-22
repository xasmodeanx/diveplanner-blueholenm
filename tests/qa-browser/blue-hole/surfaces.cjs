// BH-008, BH-011, BH-024. Exercise real WebGL on a local Pages stage.
// A held optional script cannot block the spring or reset a visitor's view.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const host=new URL(process.argv[2]);
assert(['127.0.0.1','localhost'].includes(host.hostname) && host.protocol==='http:');

function watch() {
  let bridge;
  Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>bridge,set(obj){
    bridge=obj;
    const open=obj.open;
    obj.open=async(...args)=>window.spring=await open(...args);
  }});
}

async function review(browser,mode) {
  const page=await browser.newPage({viewport:{width:390,height:844},
    hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(105000);
  const errors=[];
  let resume,held=false;
  const gate=new Promise(r=>resume=r);
  try {
    await page.addInitScript(watch);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      const s=m.text();
      if(/Content Security Policy|Uncaught|THREE.WebGLProgram/i.test(s) && !s.includes('BH_WATER_TEST'))
        errors.push(s.slice(0,160));
    });
    await page.route('**/*',async r=>{
      const url=new URL(r.request().url());
      if(url.origin!==host.origin){errors.push('nonlocal');return r.abort();}
      if(url.pathname.endsWith('/surface.js')){
        held=true;
        if(mode==='absent')return r.abort();
        await gate;
      }
      return r.continue();
    });
    await page.goto(host.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.spring?.joins && spring.rock.material.uniforms.wallTiles?.value);
    assert(held);
    await page.locator('#walk').click();
    await page.locator('#cinema').waitFor();
    const pose=()=>page.evaluate(()=>[
      ...spring.camera.position.toArray(),...spring.camera.quaternion.toArray(),spring.camera.fov,
      document.querySelector('#dive-phase').textContent,spring.rock.id,spring.joins.id
    ]);
    const before=await pose();
    assert(await page.evaluate(()=>spring.cinema && !spring.clip.water && !spring.stopped));
    if(mode==='late'){
      resume();
      await page.waitForFunction(()=>spring.clip.water && spring.rock.parent.getObjectByName('Spring water')
        ?.material.uniforms.mirrorWeight.value>0);
      assert.deepEqual(await pose(),before);
      const result=await page.evaluate(()=>{
        const w=spring, scene=w.rock.parent, camera=w.camera;
        const pool=scene.getObjectByName('Spring water');
        const shader=pool.material, u=shader.uniforms, bank=w.rock.geometry.attributes.position;
        const pass=scene.getObjectByName('Bank reflection');
        const wall=w.rock.material.uniforms.wallTiles.value;
        const shared=pass.geometry.attributes.position===bank && pass.material===w.rock.material;
        let renderer;
        let reflections=0;
        scene.onBeforeRender=(r,s,eye)=>{renderer=r;if(eye!==camera)reflections++;};
        const eye=camera.position.clone(), aim=camera.getWorldDirection(new w.T.Vector3()).add(eye);
        const paint=(time=0)=>w.firstPerson(eye,aim,{fov:camera.fov,time});
        const pixels=()=>{
          const gl=renderer.getContext();
          const buffer=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
          gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
          return buffer;
        };
        function changed(a,b){
          let n=0;
          for(let i=0;i<a.length;i+=4)
            if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>15)n++;
          return n;
        }
        // Force a fresh view. Repeat it twice with the identical projection.
        eye.x+=.25;
        paint();
        const base=pixels(), weight=u.mirrorWeight.value;
        u.mirrorWeight.value=0;
        renderer.render(scene,camera);
        const without=pixels();
        paint();
        const repeat=pixels();
        paint(2.2);
        const later=pixels();
        const draws=reflections, targetClear=renderer.getRenderTarget()===null;
        const opacity=()=>{
          const saved=scene.children.filter(o=>o.visible && o!==pool);
          saved.forEach(o=>o.visible=false);
          renderer.render(scene,camera);
          const rgba=pixels();
          saved.forEach(o=>o.visible=true);
          let max=0;
          for(let i=3;i<rgba.length;i+=4)max=Math.max(max,rgba[i]);
          return max;
        };
        const normalAlpha=opacity();
        w.clip(false,false);
        paint();
        const thinAlpha=opacity();
        w.clip(false,true);
        eye.y=-.5;
        paint();
        const below=u.mirrorWeight.value;
        eye.y=1.1;
        // Force a real shader compilation failure after a successful frame.
        shader.fragmentShader='#error BH_WATER_TEST\n'+shader.fragmentShader;
        shader.needsUpdate=true;
        paint();
        const intact=!w.stopped && w.cinema && !!w.joins && bank===w.rock.geometry.attributes.position &&
          !scene.getObjectByName('Bank reflection') && !scene.getObjectByName('Spring sky') &&
          pool.material!==shader && w.rock.material.uniforms.wallTiles.value===wall &&
          renderer.getRenderTarget()===null;
        return {weight,below,draws,targetClear,intact,shared,normalAlpha,thinAlpha,
          reflected:changed(base,without),moving:changed(base,later),drift:changed(base,repeat)};
      });
      console.log('BH-008 · same camera and sky',result);
      assert(result.weight>.9 && result.below===0 && result.shared && result.targetClear);
      assert.equal(result.draws,1);
      assert(result.reflected>100 && result.moving>100 && result.drift===0);
      assert(result.normalAlpha>90 && result.thinAlpha>0 && result.thinAlpha<=21,
        'Seeing the recorded terrain takes priority with estimated fill off');
      assert(result.intact);
    }
    await page.locator('#advance').click();
    assert.notDeepEqual(await pose(),before);
    await page.locator('#exit-beat').click();
    assert(await page.evaluate(()=>!spring.cinema && !spring.stopped && !!spring.joins));
    assert.deepEqual(errors,[]);
    console.log('PASS BH-008 BH-011 BH-024 · water',mode);
  } finally {
    resume();
    await page.close();
  }
}

// BH-013. A guest can turn above the floor without an involuntary descent.
// Exercise the actual clock and a mid-turn rotation with rapid Back.
async function turn(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  try {
    const errors=[];
    page.setDefaultTimeout(90000);
    await page.addInitScript(watch);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).origin===host.origin?r.continue():r.abort());
    await page.goto(host.href);
    await page.waitForFunction(()=>Boolean(window.spring?.joins && spring.clip.water),null,{polling:200});
    await page.locator('#walk').click();
    await page.evaluate(()=>{
      const w=spring, first=w.firstPerson;
      window.poses=[];
      w.firstPerson=(eye,aim,opts)=>{
        first(eye,aim,opts);
        window.poses.push({eye:eye.toArray(),fov:w.camera.fov,shift:w.camera.view.offsetY,
          q:w.camera.quaternion.toArray(),t:performance.now()});
      };
      for(let i=0;i<11;i++)document.querySelector('#advance').click();
    });
    await page.waitForFunction(()=>window.poses?.at(-1)?.fov===79);
    const shot=async name=>{
      if(process.env.CAPTURES)await page.screenshot({path:require('node:path').join(process.env.CAPTURES,name+'.png')});
    };
    const move=async(id,wait)=>{
      await page.evaluate(id=>{
        window.poses=poses.slice(-1);
        document.getElementById(id).click();
      },id);
      await page.waitForFunction(wait);
      return page.evaluate(()=>window.poses);
    };
    const up=await move('advance',()=>poses.at(-1)?.fov>122.94);
    await shot('up');
    const back=await move('prev-beat',()=>poses.at(-1)?.fov===79);
    await shot('back');
    for(const group of [up,back]){
      const start=group[0], end=group.at(-1);
      assert(group.length>2 && group.some(r=>r.fov>79 && r.fov<122.9),'Intermediate framing');
      assert(Math.abs(start.fov-group[1].fov)<1 && Math.abs(start.shift-group[1].shift)<1);
      for(const [i,p] of group.entries()){
        assert(p.eye.every((v,k)=>Math.abs(v-start.eye[k])<.001),'Look up in place');
        if(!i)continue;
        assert((end.fov-start.fov)*(p.fov-group[i-1].fov)>-.001);
        assert(Math.abs(Math.hypot(...p.q)-1)<.001);
      }
    }
    await move('advance',()=>poses.at(-1)?.fov>83);
    await page.setViewportSize({width:844,height:390});
    await page.evaluate(()=>{
      document.getElementById('prev-beat').click();
      document.getElementById('advance').click();
    });
    await page.waitForFunction(()=>poses.at(-1)?.fov===64);
    await shot('wide');
    await move('advance',()=>poses.at(-1)?.fov===71);
    await shot('together');
    await page.locator('#exit-beat').click();
    assert(await page.evaluate(()=>!spring.cinema && !spring.stopped));
    assert.deepEqual(errors,[]);
    console.log('PASS BH-013 · floor, look up, Back, rotate and interrupt',up.length,back.length);
  } finally {await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:[...require('./graphics.cjs')]});
  try {
    for(const mode of ['late','absent'])await review(browser,mode);
    await turn(browser);
  }
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

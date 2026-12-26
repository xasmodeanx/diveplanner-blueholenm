'use strict';
// BH-008, BH-011, BH-014, BH-025. Exercise a held arrival, the real
// reflection index, failure with a stationary eye and a replacement scene.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const host=new URL(process.argv[2]);
assert(host.protocol==='http:' && ['127.0.0.1','localhost'].includes(host.hostname));

function watch(mode){
  let api,rim,attempt=0;
  Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>api,set(value){
    api=value;
    const open=value.open;
    value.open=async(...args)=>window.w=await open(...args);
  }});
  const done=new Promise(r=>window.resumeRim=r);
  Object.defineProperty(window,'SpringRim',{configurable:true,get:()=>rim,set(value){
    rim=value;
    const decode=rim.decode;
    rim.decode=async(...args)=>{
      const mesh=await decode(...args);
      if(++attempt===1){
        window.baseline=args[2].indices.slice();
        window.mesh=mesh;
        await done;
        window.settledRim=true;
      }
      return mesh;
    };
  }});
  const timer=window.setTimeout;
  window.setTimeout=(fn,delay,...args)=>{
    if(delay!==25000 || fn.name!=='noRim' || mode==='missing')return timer(fn,delay,...args);
    if(mode==='late')window.deadline=()=>fn(...args);
    return timer(fn,150000,...args);
  };
  window.matches=(on,mirror=false)=>{
    const {data,rock,ground,clip}=w;
    const scene=rock.parent;
    if(w.east.visible!==(w.hull.visible && !on) ||
        rock.material.uniforms.rimLight.value!==(on?1:0) ||
        (on && (!clip.rim.material.depthWrite || !clip.gear.visible ||
          rock.geometry.drawRange.start!==3*w.model.dryStart)) ||
        !!clip.rim?.visible!==on || !!scene.getObjectByName('Vegetation on the cliff')?.visible!==on ||
        ground.geometry.drawRange.start!==(on?mesh.replace*3:0))return false;
    const f=rock.geometry.index.array,p=data.positions;
    const other=scene.getObjectByName('Bank reflection');
    const bank=other?.geometry.index.array;
    if(mirror && (!bank || other.geometry.attributes.daylight!==rock.geometry.attributes.daylight))return false;
    let j=0,k=0;
    for(let i=0;i<f.length;i+=3){
      const replace=mesh.mask[k]===i/3;
      if(replace)k++;
      const dry=p[3*baseline[i]+1]>0 || p[3*baseline[i+1]+1]>0 || p[3*baseline[i+2]+1]>0;
      for(let t=0;t<3;t++){
        const id=baseline[i+(on && replace?0:t)];
        if(f[i+t]!==id || data.indices[i+t]!==baseline[i+t])return false;
        if(mirror && dry && bank[j++]!==id)return false;
      }
    }
    return k===mesh.mask.length && (!mirror || j===bank.length);
  };
}

async function review(browser,mode){
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',
    hasTouch:true,isMobile:true});
  page.setDefaultTimeout(95000);
  const problems=[];
  try{
    await page.addInitScript(watch,mode);
    page.on('pageerror',e=>problems.push(e.message));
    page.on('console',m=>{
      const t=m.text();
      if(/Uncaught|Content Security Policy|THREE.WebGLProgram/i.test(t) && !t.includes('BH_025_TEST'))
        problems.push(t.slice(0,160));
    });
    await page.route('**/*',async r=>{
      const url=new URL(r.request().url());
      if(url.origin!==host.origin){problems.push('nonlocal');return r.abort();}
      if(mode==='missing' && url.pathname.endsWith('/rim.js'))return r.abort();
      if(mode==='corrupt' && url.pathname.endsWith('/rim.bin')){
        const bytes=Buffer.from(await (await r.fetch()).body());
        bytes[bytes.length-1]^=1;
        return r.fulfill({body:bytes});
      }
      return r.continue();
    });
    await page.goto(host.href,{waitUntil:'domcontentloaded'});
    const click=id=>page.locator('#'+id).click();
    const wait=fn=>page.waitForFunction(fn,null,{polling:160});
    const warning=()=>!document.getElementById('rim-status').hidden;
    await wait(()=>window.w?.joins && w.clip.water && w.rock.material.uniforms.wallTiles.value);
    if(['missing','corrupt'].includes(mode)){
      await click('enter');
      await wait(warning);
      assert(await page.evaluate(()=>!w.clip.rim && !w.stopped && w.joins.visible &&
        w.ground.geometry.drawRange.start===0 && w.rock.geometry.index.array===w.data.indices));
    }else{
      await wait(()=>!!window.mesh);
      assert(await page.evaluate(()=>window.matches(false)));
      if(mode==='story'){
        await click('walk');
        await wait(()=>w.cinema && document.getElementById('cinema').open);
        const pose=()=>page.evaluate(()=>[...w.camera.position.toArray(),...w.camera.quaternion.toArray(),w.camera.fov]);
        const before=await pose();
        await page.evaluate(()=>{window.resumeRim();});
        await wait(()=>w.clip.rim?.visible);
        assert.deepEqual(await pose(),before);
        assert(await page.evaluate(()=>window.matches(true,true)));
        const result=await page.evaluate(()=>{
          const T=w.T,scene=w.rock.parent;
          const eye=new T.Vector3(2.34,1.94,-2.8),aim=new T.Vector3(22.8,2.32,-5.73);
          let reflections=0;
          scene.onBeforeRender=(r,s,c)=>{if(c!==w.camera)reflections++;};
          const draw=()=>w.firstPerson(eye,aim,{fov:49});
          draw();
          const q=w.project(aim), hit=w.pick(q.x,q.y);
          const onRim=hit?.object===w.clip.rim;
          w.clip(false,false);draw();
          const hidden=matches(false);
          w.clip(false,true);draw();
          const back=matches(true,true);
          const mat=w.clip.rim.material;
          mat.fragmentShader='#error BH_025_TEST\n'+mat.fragmentShader;
          mat.needsUpdate=true;
          draw();
          const intact=!w.clip.rim && !w.stopped && !!w.clip.water && !!w.joins &&
            !!w.rock.material.uniforms.wallTiles.value && matches(false,true);
          return {onRim,hidden,back,intact,reflections};
        });
        assert(result.onRim && result.hidden && result.back && result.intact && result.reflections===3,
          JSON.stringify(result));
        assert(await page.evaluate(warning));
        await click('exit-beat');
      }else{
        await click('enter');
        const lose=async()=>{
          await page.evaluate(()=>{
            window.old=w;
            w.canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
          });
          await page.locator('#retry-graphics').waitFor();
        };
        if(mode==='late'){
          await page.evaluate(()=>window.deadline());
          assert(await page.evaluate(warning));
        }
        const resume=async()=>{
          await page.evaluate(()=>window.resumeRim());
          await wait(()=>window.settledRim);
        };
        if(mode==='lost')await lose();
        if(mode==='measure' || mode==='swim')await click(mode==='measure'?'measure':'dive');
        if(mode==='night')await click('night');
        if(mode!=='lost'){
          await resume();
          if(mode!=='night')assert(await page.evaluate(()=>!w.clip.rim));
        }
        if(mode==='late' || mode==='lost'){
          if(mode==='late')await lose();
          await click('retry-graphics');
          await wait(()=>w!==window.old && w.clip.rim?.visible && w.joins && !w.stopped);
          if(mode==='lost')await resume();
          assert(await page.evaluate(()=>old.stopped && old.canvas!==w.canvas && !old.clip.rim));
        }else if(mode==='night'){
          await wait(()=>w.clip.rim?.visible);
          assert(await page.evaluate(()=>w.night && w.rock.parent.getObjectByName('Vegetation on the cliff')
            .children.every(o=>o.material.color.getHex()===0x39537a)));
        }else{
          await click(mode==='measure'?'measure':'exit-swim');
          await wait(()=>w.clip.rim?.visible);
        }
        assert(!(await page.evaluate(warning)));
        assert(await page.evaluate(()=>window.matches(true)));
        await click('cut');
        assert(await page.evaluate(()=>w.cut && matches(true)));
        await click('cut');
        assert(await page.evaluate(()=>!w.cut && matches(true)));
        await click('layers');
        await page.locator('#fill').uncheck();
        assert(await page.evaluate(()=>!w.hull.visible && matches(false)));
        await page.locator('#fill').check();
        assert(await page.evaluate(()=>w.hull.visible && matches(true)));
      }
    }
    assert(await page.evaluate(()=>!w.stopped && !!w.joins &&
      document.querySelector('#map canvas')===w.canvas));
    assert.deepEqual(problems,[]);
    console.log('PASS BH-025 · '+mode);
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:require('./graphics.cjs')});
  try {
    for(const mode of ['story','measure','swim','night','late','lost','corrupt','missing'])await review(browser,mode);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

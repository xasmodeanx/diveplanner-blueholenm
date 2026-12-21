// BH-008, BH-018, BH-021, BH-023. Observe a live scene in an isolated test context.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const url=new URL(process.argv[2]);
const dest=process.env.CAPTURES;
function localOnly(route) {
  return new URL(route.request().url()).origin===url.origin?route.continue():route.abort();
}
function observe(){
  let api;
  Object.defineProperty(window,'SpringScene',{
    get:()=>api,configurable:true,
    set(v){
      api=v;
      for (const method of ['open','preview']){
        const fn=api[method];
        api[method]=async(...args)=>{
          const w=await fn(...args);
          window.basin=w;
          return w;
        };
      }
    }
  });
}
// Run the shipped fragment code on a deliberately asymmetric 1-pixel
// fixture. This covers borders, where an attractive real view can hide
// a swapped channel, a sign error or an extra projection behind rock.
function boundaries() {
  const w=window.basin;
  const gl=document.createElement('canvas').getContext('webgl2');
  const program=gl.createProgram();
  const attach=(type,text)=>{
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\n'+text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  };
  const source=w.rock.material.fragmentShader;
  const wall=source.slice(source.indexOf('uniform sampler2D wallTiles;'),source.indexOf('vec3 metalFrame() {'));
  attach(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;}');
  attach(gl.FRAGMENT_SHADER,`precision highp float;
    #define texture2D texture
    const vec2 center=vec2(0.);
    uniform vec3 vPoint, vNormal, probeBase;
    uniform float radius,inkNoise;
    vec3 metalFrame(){return vec3(radius,0.,0.);}
    float mottled(vec2 p){return .5+inkNoise;}
    uniform float layer, side;
    out vec4 result;
    `+wall+`
    void main(){
      result=vec4(wallColor(probeBase,layer,-side*vPoint),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.viewport(0,0,1,1);
  gl.useProgram(program);
  const loc=s=>gl.getUniformLocation(program,s);
  const height=w.rock.material.uniforms.wallTiles.value.image.height;
  const lastRow=(height-88)/8-1;
  const data=new Uint8Array(4*1024*height);
  function cell(u,v,layer,tx,ty,rgb,sx=0,sy=0,tag=255) {
    const entry=4*(Math.floor(v/8)*512+Math.floor(u/8))+2*layer;
    data.set([tx+1,ty+1],entry);
    const q=4*(1024*(88+8*ty+v%8)+16*tx+2*(u%8));
    data.set([...rgb,tag,39,16,128+sx,128+sy],q);
  }
  cell(0,0,0,0,0,[224,128,128]);
  cell(4095,0,0,1,0,[128,128,224]);
  cell(4095,1399,0,63,lastRow,[128,224,128]);
  cell(0,0,1,0,lastRow,[0,255,0]);
  cell(2048,727,0,16,83,[224,128,128],80,-40);
  for(const [i,b] of [148,108,128,255].entries())
    cell(2256+i,585,0,18,84,[b,128,128],80,0,1);
  cell(2256,585,1,19,84,[148,128,128],80,0,1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const broad=new Uint8Array(516*276*4);
  for(const x of [0,49])broad.set([0,171,0,190],4*(516*128+162+x));
  const red=[183,0,0,255],cyan=[0,200,200,255],blue=[0,0,227,255];
  function swatch(xs,ys,value) {
    for(const x of xs)for(const y of ys)broad.set(value,4*(516*y+x));
  }
  swatch([0,1,256,257],[35,36],blue);
  swatch([258,259,514,515],[35,36],[37,37,37,255]);
  swatch([84,85],[190,191],red); // 10.977, -22.040, -4.947 in display coordinates
  swatch([64,65],[146,147],red);
  swatch([0,161],[146,147],red); // strokes outside this panel must never bleed
  swatch([1,160],[146,147],cyan);
  swatch([64,65],[114,275],red);
  swatch([64,65],[115,274],cyan);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,516,276,0,gl.RGBA,gl.UNSIGNED_BYTE,broad);
  gl.uniform1i(loc('wallWash'),1);
  gl.uniform1f(loc('radius'),5);
  gl.uniform2f(loc('wallStep'),1/1024,1/height);
  const pixel=(x,y,r=10,layer=0,side=1)=>{
    const a=Math.PI*2*((x+.5)/4096-.5),rgba=new Uint8Array(4);
    gl.uniform3f(loc('vPoint'),Math.sin(a)*r,-(y+.5)/50,-Math.cos(a)*r);
    gl.uniform1f(loc('layer'),layer);
    gl.uniform1f(loc('side'),side);
    gl.drawArrays(gl.POINTS,0,1);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    return Array.from(rgba);
  };
  gl.uniform3f(loc('probeBase'),.25,.25,.25);
  const checks=[
    pixel(0,0),pixel(4095,0),pixel(4095,1399),pixel(0,0,10,1),
    pixel(2048.25,727,10.020),pixel(2048,727.25,9.990),
    pixel(0,624.5,10,1),pixel(4095,624.5,10,1),pixel(0,624.5),pixel(70,624.5,10,1),
    pixel(2048.25,727,10),pixel(4095,1399,10,1),pixel(0,0,10.08),
    pixel(1,0),pixel(0,0,10,0,-1),pixel(0,-1),pixel(4095,1400)
  ];
  const surface=(x,y,z,up=1,side=1,radius=6,layer=1,ink=0)=>{
    const rgba=new Uint8Array(4);
    gl.uniform3f(loc('vPoint'),x,y,z);
    gl.uniform3f(loc('vNormal'),Math.sqrt(1-up*up),-up,0);
    gl.uniform1f(loc('layer'),layer);
    gl.uniform1f(loc('radius'),radius);
    gl.uniform1f(loc('side'),side);
    gl.uniform1f(loc('inkNoise'),ink);
    gl.drawArrays(gl.POINTS,0,1);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    return Array.from(rgba);
  };
  const flat=surface(0,-23,0);
  const foot=surface(10.977,-22.040,-4.947);
  const border=[
    surface(0,-23,16),surface(0,-23,-24),surface(-8,-23,0),surface(32,-23,0)
  ];
  const ink=[surface(-.0001,-9,10,0),surface(.0001,-9,10,0),
    surface(-.0001,-9,10,0,1,6,1,.5),surface(.0001,-9,10,0,1,6,1,.5)];
  checks.push(
    surface(0,-23,0,1,-1),surface(0,-23,0,0),surface(0,-23,0,1,1,3.4),
    surface(0,-23,0,1,1,6,0),surface(0,-18.5,0),surface(0,-25.1,0),
    surface(.0001,-9,10,0,-1),surface(.0001,-9,10,0,1,3.4),surface(.0001,-9,10,0,1,6,0),
    surface(0,-23,16.01),surface(0,-23,-24.01),surface(-8.01,-23,0),surface(32.01,-23,0),
    surface(9,-23,0,1,1,6,1,.5)
  );
  // A signed correction in display space stays on the front surface
  // and does not apply to the separate estimate sampler at the same cell.
  const probeBase=[.01,.25,.94];
  gl.uniform3fv(loc('probeBase'),probeBase);
  const contrast=[pixel(2256,585),pixel(2257,585),pixel(2258,585),pixel(2259,585),
    pixel(2256,585,10.015),pixel(2256,585,10,0,-1),pixel(2256,585,10,1),
    pixel(2256.25,585,10.020),pixel(2256.25,585,10.042)];
  if(gl.getError())throw Error('WebGL fragment probe failed');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return {checks,flat,foot,border,ink,probeBase,contrast};
}

// BH-010, BH-018. The guide marks earlier rock. Check new patches
// alongside those landmarks using the same frame, controls and picker.
async function newPatches(page,shot) {
  for(const [stop,face,steps] of [['wall',368452,0],['slab',366205,5]]) {
    await page.click('#guide');
    await page.click('#spots [data-place='+stop+']');
    for(let i=0;i<steps;i++)await page.click('#out');
    let start;
    for(const turn of ['first','right']) {
      if(turn==='right'){
        await page.click('#right');
        // The pin for the older slab can cover the newer rubble on a
        // phone. Remove labels without changing the bearing or zoom.
        if(stop==='slab')await page.click('#labels');
      }
      const readHit=()=>page.evaluate(face=>{
        const w=window.basin,{positions,indices}=w.data;
        const v=i=>new w.T.Vector3().fromArray(positions,indices[3*face+i]*3);
        const center=v(0).add(v(1)).add(v(2)).divideScalar(3);
        const {x,y}=w.project(center),box=w.canvas.getBoundingClientRect();
        const hit=w.pick(x,y);
        const free=document.elementFromPoint(box.left+x,box.top+y)===w.canvas;
        return {x,y,free,face:hit?.faceIndex,rock:hit?.object===w.rock,
          error:hit?.point.distanceTo(center),cut:w.cut,fill:w.hull.visible,
          pose:[...w.camera.position.toArray(),...w.camera.quaternion.toArray(),...w.orbit.target.toArray()]};
      },face);
      const r=await readHit();
      console.log(stop,turn,r.face,r.x,r.y);
      assert(r.free && r.rock && r.face===face && r.error<.0001 && !r.cut && r.fill);
      if(start)assert(Math.hypot(r.x-start.x,r.y-start.y)>8);
      else start=r;
      const label='patch-'+stop+'-'+turn;
      await shot(label);
      await page.click('#fill');
      const bare=await readHit();
      assert.deepEqual(bare,{...r,fill:false},'the same patch remains exposed after hiding estimates');
      await shot(label+'-rock');
      await page.click('#fill');
    }
    if(stop==='slab')await page.click('#labels');
  }
}

// Synthetic eyes beside the modeled line. Each probe targets the center
// of an actual face, one per disconnected patch, in the same render.
async function inspectStrata(page,shot){
  await page.click('#reset');
  await page.click('#guide');
  await page.click('#spots [data-place=wall]');
  const faces=[[371989,372047,372186,372371],[372603,372654,372735,372990]];
  const pose=(group,depth,cut=false)=>page.evaluate(({group,depth,cut})=>{
    const w=window.basin, {T,model,data}=w, {foot,top}=model.descent();
    const eye=new T.Vector3(...top).lerp(new T.Vector3(...foot),depth/-foot[1]);
    eye.z+=.60; // keeps the eye clear of the second bar and line
    const probes=group.map(f=>{
      const pt=new T.Vector3();
      for(const k of [0,1,2])pt.add(new T.Vector3().fromArray(data.positions,3*data.indices[3*f+k]));
      return pt.multiplyScalar(1/3);
    });
    const direction=new T.Vector3();
    for(const p of probes)direction.add(p.clone().sub(eye).normalize());
    w.orbit.target.copy(eye).addScaledVector(direction.normalize(),7);
    w.camera.position.copy(eye);
    w.orbit.update();w.section(cut);
    const hits=probes.map((p,i)=>{
      const q=w.project(p),h=w.pick(q.x,q.y);
      return {face:group[i],name:h?.object.name,hit:h?.faceIndex,inside:q.visible,x:Math.round(q.x),y:Math.round(q.y)};
    });
    return {hits,eyeError:w.camera.position.distanceTo(eye),cut:w.cut,fill:w.hull.visible,gear:w.line.visible};
  },{group,depth,cut});
  for(const [k,group] of faces.entries()) {
    for(const depth of [11,12]){
      const v=await pose(group,depth);
      console.log('line',depth,k,JSON.stringify(v.hits));
      assert(v.eyeError<.00001&&v.fill&&v.gear&&!v.cut,JSON.stringify(v));
      await shot('strata-'+k+'-'+depth);
      for(const h of v.hits)assert(h.inside && h.name==='Blue Hole' && h.face===h.hit,JSON.stringify(h));
    }
    await page.click('#fill');
    const bare=await pose(group,12);
    assert(!bare.fill && bare.gear && !bare.cut);
    for(const h of bare.hits)assert(h.inside && h.name==='Blue Hole' && h.face===h.hit,JSON.stringify(h));
    await page.click('#fill');
    const section=await pose(group,12,true);
    assert(section.cut && section.fill);
    for(const h of section.hits)assert.equal(h.name==='Blue Hole' && h.face===h.hit,k===1,JSON.stringify(h));
    await page.click('#cut');
  }
  await page.click('#dismiss');await page.click('#reset');
}

// Keep the full wall, wash, lighting, mask and pose. Suppress only signed
// rock corrections for the reference frame, then restore that same texture.
async function inspectContrast(page,shot){
  await page.click('#reset');
  await page.click('#guide');
  await page.click('#spots [data-place=wall]');
  const pair=[[2198,1044,6023],[2202,1052,5929]];
  for(const fill of [true,false]){
    if(!fill)await page.click('#fill');
    let initial;
    for(const turn of [0,.15,-.15,0,null]){
      if(turn===null)await page.click('#cut');
      const result=await page.evaluate(({pair,turn})=>{
        const w=window.basin, {T,model}=w;
        const pts=pair.map(([u,v,r])=>{
          const a=2*Math.PI*((u+.5)/4096-.5);
          return new T.Vector3(model.cx+.001*r*Math.sin(a),-.02*(v+.5),model.cz-.001*r*Math.cos(a));
        });
        const c=pts[0].clone().lerp(pts[1],.5);
        const axis=new T.Vector3(model.cx,c.y,model.cz);
        const d=axis.sub(c).normalize().applyAxisAngle(new T.Vector3(0,1,0),turn);
        w.camera.position.copy(c).addScaledVector(d,2);
        w.orbit.target.copy(c);w.orbit.update();w.draw();
        const frames=pts.map(p=>{
          const {x,y,visible}=w.project(p),h=w.pick(x,y);
          return {x,y,visible,face:h?.faceIndex,name:h?.object.name,diff:h?.point.distanceTo(p)};
        });
        const out=document.createElement('canvas');
        out.width=w.canvas.width;out.height=w.canvas.height;
        const ctx=out.getContext('2d',{willReadFrequently:true});
        const image=()=>{
          w.draw();ctx.clearRect(0,0,out.width,out.height);ctx.drawImage(w.canvas,0,0);
          return frames.map(({x,y})=>Array.from(ctx.getImageData(Math.floor(x)-1,Math.floor(y)-1,3,3).data));
        };
        const tex=w.rock.material.uniforms.wallTiles.value;
        const a=tex.image.data;
        const changed=[];
        const on=image();
        let base;
        try{
          for(let i=1024*88*4+3;i<a.length;i+=8)if(a[i]===1){a[i]=0;changed.push(i);}
          tex.needsUpdate=true;base=image();
        }finally{
          for(const i of changed)a[i]=1;
          tex.needsUpdate=true;
        }
        const after=image();
        return {frames,on,base,after,count:changed.length,cut:w.cut,fill:w.hull.visible};
      },{pair,turn});
      assert.equal(result.count,9623);
      assert.deepEqual(result.on,result.after,'signed corrections restored');
      const hits=result.frames.map(({x,y,face,name,diff},i)=>{
        const signs=[];
        for(let j=0;j<36;j+=4)signs.push(result.on[i][j+1]-result.base[i][j+1]);
        return [Math.round(x),Math.round(y),name==='Blue Hole'?face:name,Math.round(diff*1000),signs[4],Math.min(...signs),Math.max(...signs)];
      });
      assert.equal(result.cut,turn===null);assert.equal(result.fill,fill);
      console.log('contrast',fill,turn,JSON.stringify(hits));
      if(turn===null){
        assert.deepEqual(result.on,result.base);
        assert.deepEqual(hits.map(h=>h.slice(0,2)),initial.map(h=>h.slice(0,2)));
        for(const h of hits)assert(![108377,108380].includes(h[2]));
        await page.click('#cut');
        continue;
      }
      assert.deepEqual(hits.map(h=>h[2]),[108377,108380]);
      assert(result.frames.every(h=>h.visible&&h.diff<.001));
      assert(hits[0][4]>=5 && hits[1][4]<=-5,'opposite signed corrections at both centers');
      if(!initial)initial=hits;
      else if(turn===0)assert.deepEqual(initial,hits);
      else assert(Math.abs(initial[0][0]-hits[0][0])>=1);
      if(turn===.15)await shot('contrast-'+(fill?'fill':'rock'));
    }
  }
  await page.click('#fill');
  await page.click('#dismiss');
  await page.click('#reset');
}

async function inspectLid(page,shot) {
  const click=id=>page.locator('#'+id).click();
  const pin=page.locator('#pins [data-place=lid]'), canvas=page.locator('#map canvas');
  const state=()=>page.evaluate(()=>{
    const w=window.basin, {T}=w, {mark,loop,strand}=w.model.fixture();
    const at=p=>new T.Vector3(...p),r=w.canvas.getBoundingClientRect();
    const hit=pt=>{
      const {x,y,visible}=w.project(pt), ray=w.pick(x,y);
      return [ray?.object.name,ray?.faceIndex,visible && document.elementFromPoint(r.left+x,r.top+y)===w.canvas];
    };
    const curve=new T.CubicBezierCurve3(...loop.map(at));
    return {lid:hit(at(mark)),bow:hit(curve.getPointAt(.5)),line:hit(at(strand[1]).lerp(at(strand[2]),.58)),
      blocked:w.wallBehind('lid'),cut:w.cut,fill:w.hull.visible,
      view:[...w.camera.position.toArray(),...w.camera.quaternion.toArray(),...w.orbit.target.toArray()]};
  });
  const exposed=async()=>{
    const s=await state();
    assert(!s.blocked&&!s.cut,JSON.stringify(s));
    assert(await pin.isVisible());
    for(const h of [s.lid,s.bow,s.line])assert(h[0]==='Round fixture' && h[2],JSON.stringify(s));
    assert(s.lid[1]<48 && s.bow[1]>=304 && s.line[1]>=144 && s.line[1]<304);
    return s;
  };
  await click('reset');assert(await pin.isHidden());
  await click('guide');await page.click('#spots [data-place=slab]');
  await shot('first-line');
  await click('next-stop');
  assert.equal(await page.textContent('#subject'),'A separate line');
  for(const [width,height] of [[390,844],[320,568],[480,320],[568,320],[844,390],[1280,760]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await shot('lid-'+width);
    const before=await exposed();
    assert.match(await canvas.getAttribute('aria-label'),/A separate line and loop/);
    if(width!==1280){
      await page.click('#detail summary');await shot('lid-note-'+width);
      assert.match(await page.textContent('#line'),/different line/);
      assert.deepEqual(await exposed(),before,'the note leaves both strands and the lid visible');
      assert(await page.locator('#detail p').evaluate(p=>p.scrollWidth<=p.clientWidth+1));
      await page.click('#detail summary');
    }
    if(width===390) {
      await click('fill');
      assert.deepEqual(await exposed(),{...before,fill:false});
      await shot('lid-rock');await click('fill');
    }
    await click('cut');assert(await pin.isHidden());
    const removed=await state();
    assert(removed.blocked&&removed.cut);
    for(const h of [removed.lid,removed.bow,removed.line])assert.notEqual(h[0],'Round fixture');
    assert.deepEqual(removed.view,before.view);
    assert.match(await page.textContent('#section-note'),/Turn off Cutaway to see the lid/);
    assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the round lid/);
    await click('cut');assert.deepEqual(await exposed(),before);
  }
  await click('out');await click('cut');
  assert.match(await page.textContent('#section-note'),/Turn off Cutaway to see the lid/);
  await click('dismiss');await click('reset');
  assert(await pin.isHidden());
  console.log('PASS lid, loop and separate tether, cleared and restored at six sizes');
}


async function inspectSlab(page,shot,run) {
  const click=id=>page.locator('#'+id).click();
  const canvas=page.locator('#map canvas');
  const pin=page.locator('#pins [data-place=slab]');
  const state=()=>page.evaluate(()=>{
    const w=window.basin,m=w.model,rect=w.canvas.getBoundingClientRect();
    const {foot,tail}=m.descent();
    const see=q=>{
      const point=new w.T.Vector3(...q),{x,y}=w.project(point);
      const target=w.pick(x,y);
      const free=document.elementFromPoint(rect.x+x,rect.y+y)===w.canvas;
      return [target?.object.name,target?.faceIndex,free];
    };
    return {blocked:w.wallBehind('slab'),stone:see(m.slabPoint(w.data.positions)),
      bend:see(foot),end:see(tail.at(-1)[1]),
      view:JSON.stringify([w.camera.position,w.camera.quaternion,w.orbit.target])};
  });
  const exposed=async()=>{
    const x=await state();
    assert(!x.blocked);
    assert(await pin.isVisible());
    assert.deepEqual(x.stone,['Blue Hole',315927,true]);
    for(const h of [x.bend,x.end])assert(h[0]==='Descent line' && h[2],JSON.stringify(h));
    return x.view;
  };
  await click('guide');
  await page.click('#spots [data-place=line]');
  await click('next-stop');
  assert.equal(await page.textContent('#subject'),'Rock by the line');
  for(const [width,height] of [[390,844],[320,568],[480,320],[568,320],[844,390],[1280,760]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    let view=await exposed();
    await shot('slab-'+width);
    if(width===320) {
      for(const target of ['slab','wall']) {
        await click('guide');await page.click('#spots [data-place='+target+']');
        await click('dismiss');
        const pose=(await state()).view;
        for(const expected of ['Stripes mark estimates','Gaps show missing rock data']) {
          const cue=page.locator('#gesture');
          assert.equal(await cue.innerText(),expected);
          assert(await cue.isVisible());
          assert.equal((await state()).view,pose);
          await shot('dismiss-'+target+'-'+expected.split(' ')[0]);
          await click('fill');
        }
      }
      await click('guide');await page.click('#spots [data-place=slab]');
      assert.equal(await exposed(),view);
    }
    if(width<650) {
      assert(await page.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect();
        const thumb=window.getComputedStyle(document.querySelector('#fill .hatch'),'::before');
        const landscape=innerHeight<581&&innerWidth>innerHeight;
        return box('#left').right<box('#key').left && box('#right').left>box('#key').right &&
          parseFloat(thumb.marginLeft)>3 && box('#fill .hatch').width>=24 &&
          (landscape?box('#right').right<box('#surface').left:box('#fill').bottom<box('.depth label').top);
      }),'switch, turns and depth controls stay separate at '+width);
      assert.match(await page.getAttribute('#focus','aria-label'),/^View focus depth/);
      for(const pass of [0,1]) {
        const fits=await page.locator('label[for=focus]').evaluate(label=>{
          const rect=id=>document.querySelector(id).getBoundingClientRect(),box=label.getBoundingClientRect();
          return label.textContent.startsWith('View focus · ≈') && box.left>rect('#surface').right && box.right<rect('#floor').left;
        });
        assert(fits,'focus and reading clear both buttons at '+width);
        if(pass)await shot('slab-units-'+width);
        await click('units');
      }
      await page.click('#detail summary');
      await shot('slab-note-'+width);
      assert.equal(await exposed(),view);
      const note=page.locator('#detail p');
      assert.match(await note.textContent(),/couldn’t see how the rope was fastened/);
      assert(await note.evaluate(p=>p.scrollHeight<=p.clientHeight+1 && p.scrollWidth<=p.clientWidth+1),'field note fits at '+width);
      await page.click('#detail summary');
    }
    if(width===390) {
      assert.equal(await page.textContent('#gesture'),'Stripes mark estimates');
      assert((await run('bed')).changes>1000);
      await click('fill');assert.equal(await exposed(),view);
      assert.equal(await page.textContent('#gesture'),'Gaps show missing rock data');
      assert(await page.evaluate(()=>getComputedStyle(document.querySelector('#fill .hatch'),'::before').marginLeft==='0px'));
      assert((await run('bend')).cast>100);
      await shot('slab-rock');
      await canvas.press('ArrowLeft');await canvas.press('ArrowLeft');
      const covered=await state();
      assert.equal(covered.stone[0],'Descent line');
      assert(covered.blocked && await pin.isHidden(),'a rope hides the marker on the slab behind it');
      await canvas.press('ArrowRight');assert(await pin.isVisible());
      await canvas.press('ArrowRight');await exposed();
      await click('fill');
      // A manual turn suspends automatic framing on resize. Re-select the
      // stop before exercising its own framing on the smaller phone.
      await click('guide');await page.click('#spots [data-place=slab]');
      view=await exposed();
    }
    await click('cut');
    assert.equal((await state()).view,view);
    assert(await pin.isHidden());
    assert.match(await page.textContent('#section-note'),/Turn off Cutaway to see the marked rock/);
    assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the marked rock/);
    await shot('slab-cut-'+width);
    await click('cut');assert.equal(await exposed(),view);
  }
  await canvas.press('ArrowLeft');await click('cut');
  assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the marked rock/);
  await click('cut');await click('dismiss');
  assert.equal(await page.textContent('#gesture'),'Stripes mark estimates');
  await click('reset');assert(await pin.isHidden());
  console.log('PASS slab marker, visible bend, cut and fixed pose across layouts');
}

// Follow a dark and a light mark on neighboring faces in the lower left of
// Far wall. The marker at the center has no extra color. A fixed overlay or
// a screen-space mask could pass a whole-image count but fail this check.
async function followMarks(page,shot,fill) {
  const poses=await page.evaluate(()=>{
    const w=window.basin;
    return [[106.5,447.5],[96.5,452.5]].map(([x,y])=>{
      const h=w.pick(x,y);
      return {xyz:h.point.toArray(),face:h.faceIndex};
    });
  });
  assert.deepEqual(poses.map(p=>p.face),[289453,289521]);
  const result=[];
  for(const turn of ['start','left','right','right','left','in','cut','restore','out']) {
    if(turn!=='start')await page.click('#'+(turn==='restore'?'cut':turn));
    const state=await page.evaluate(poses=>{
      const w=window.basin,step=w.rock.material.uniforms.wallStep.value,old=step.clone();
      const frame=document.createElement('canvas');
      frame.width=w.canvas.width;frame.height=w.canvas.height;
      const ctx=frame.getContext('2d',{willReadFrequently:true});
      const probes=poses.map(({xyz})=>{
        const {x,y}=w.project(new w.T.Vector3(...xyz));
        const h=w.pick(x,y);
        return [x,y,h?.object.name,h?.faceIndex];
      });
      const read=()=>{
        w.draw();
        ctx.clearRect(0,0,frame.width,frame.height);
        ctx.drawImage(w.canvas,0,0);
        return probes.map(([x,y])=>Array.from(ctx.getImageData(Math.floor(x)-1,Math.floor(y)-1,3,3).data));
      };
      const on=read();
      step.set(0,0);const base=read();
      step.copy(old);w.draw();
      return {probes,on,base,fill:w.hull.visible,cut:w.cut};
    },poses);
    assert.equal(state.fill,fill);
    assert.equal(state.cut,turn==='cut');
    if(state.cut) {
      assert.deepEqual(state.probes.map(p=>p.slice(0,2)),result[5].probes.map(p=>p.slice(0,2)));
      for(const [i,p] of state.probes.entries())assert(p[2]!=='Blue Hole'||p[3]!==poses[i].face);
      assert.deepEqual(state.on,state.base,'both details vanish when that side is cut away');
      result.push(state);
      continue;
    }
    const diffs=state.probes.map(([x,y,name,face],i)=>{
      assert.equal(name,'Blue Hole');assert.equal(face,poses[i].face);
      const delta=[];
      for(let p=0;p<36;p+=4) delta.push(state.on[i][p]-state.base[i][p]);
      return [Math.round(x*10)/10,Math.round(y*10)/10,delta[4],Math.min(...delta),Math.max(...delta)];
    });
    console.log('marks',fill,turn,JSON.stringify(diffs));
    assert(diffs[0][3]<-12 && diffs[1][4]>12,'opposite contrast in the same 3 × 3 neighborhoods');
    if(result.length===1||result.length===3) {
      assert(Math.abs(diffs[0][0]-106.5)>4,'point moves on screen');
      await shot('marks-'+(fill?'fill-':'rock-')+turn);
    }
    if(turn==='in')assert(diffs[0][0]<96,'zoom changes projected positions');
    if([2,4,7,8].includes(result.length)) {
      const reference=turn==='restore'?result[5]:result[0];
      assert.deepEqual(state.on,reference.on,'restored recorded detail');
      assert.deepEqual(state.base,reference.base,'restored original colors');
    }
    result.push(state);
  }
}

let browser;
async function preview(w=390,h=844) {
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 await ctx.route('**/*',localOnly);
 const page=await ctx.newPage();
 page.setDefaultTimeout(210000);
 const errs=[],requests=[];
 page.on('console',m=>{if(m.type()==='error'||/shader error|GL_INVALID|WebGLProgram/i.test(m.text())){console.log(m.text().slice(0,1350));errs.push(m.text())}});
 page.on('pageerror',e=>{console.log(e.message);errs.push(e.message)});
 page.on('request',r=>{const u=new URL(r.url());requests.push(u.pathname);if(u.origin!==url.origin)errs.push(u.origin)});
 await page.addInitScript(observe);
 const click=id=>page.locator('#'+id).click();
 const shot=async tag=>page.screenshot({path:path.join(dest,tag+'.png')});
 const run=async tag=>{
   const res=await page.evaluate(()=>{
     const w=window.basin;
     const uniforms=w.rock.material.uniforms;
     const unit=uniforms.wallStep.value;
     const off=document.createElement('canvas');
     off.width=w.canvas.width;off.height=w.canvas.height;
     const c=off.getContext('2d',{willReadFrequently:true});
     function image(){
       w.draw();c.drawImage(w.canvas,0,0);
       const data=c.getImageData(0,0,off.width,off.height).data;
       c.clearRect(0,0,off.width,off.height);
       return data;
     }
     const pose=()=>JSON.stringify([w.camera.position,w.camera.quaternion,w.orbit.target,w.cut]);
     const start=pose(),size=unit.clone();
     const anchor=uniforms.lineRock.value,origin=anchor.clone();
     const on=image();
     // Keep the original wash and all screened detail live. Remove only
     // the three-scale tint and contrast, then restore the exact bytes.
     const texture=uniforms.wallWash.value;
     const data=texture.image.data,legacy=new Uint8Array(data.length);
     for(let y=116;y<144;y++){
       const at=(516*y+162)*4;
       legacy.set(data.subarray(at,at+200),at);
     }
     let without;
     try{
       texture.image.data=legacy;texture.needsUpdate=true;
       without=image();
     }finally{texture.image.data=data;texture.needsUpdate=true;}
     const tint=on.reduce((n,x,i)=>n+(x!==without[i]),0);
     anchor.set(1000,1000,1000);const plain=image();anchor.copy(origin);
     const cast=on.reduce((n,x,i)=>n+(Math.abs(x-plain[i])>1),0);
     unit.set(0,0);const before=image();unit.copy(size);
     const after=image();let n=0,changes=0,jump=0,restored=true,total=0;
     let x0=1e6,y0=1e6,x1=0,y1=0;
     for(let i=0;i<on.length;i+=4){
       let delta=0;
       for(let j=i;j<i+4;j++){
        if(on[j]!==after[j])restored=false;
        delta=Math.max(delta,Math.abs(on[j]-before[j]));
       }
       if(delta>0)n++;
       if(delta>4){
        changes++;total+=delta;
        const x=(i/4)%off.width,y=Math.floor((i/4)/off.width);
        x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
       }
       jump=Math.max(jump,delta);
     }
     const encode=data=>{c.putImageData(new ImageData(data,off.width,off.height),0,0);return off.toDataURL().split(',')[1]};
     return {n,changes,jump,cast,tint,mean:Math.round(total/Math.max(1,changes)*10)/10,
      box:[x0,y0,x1,y1],restored,same:pose()===start,on:encode(on),before:encode(before)};
   });
   const {on,before,...stats}=res;
   console.log(tag,JSON.stringify(stats));
   for(let [suffix,data] of [['on',on],['base',before]])fs.writeFileSync(path.join(dest,tag+'-'+suffix+'.png'),Buffer.from(data,'base64'));
   assert(stats.same&&stats.restored);
   if(['known','removed','grate','bend'].includes(tag))assert.equal(stats.tint,0,tag);
   if(['cut','wall','bed'].includes(tag))assert(stats.tint>1000,tag);
   return stats;
 };
 try{
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:210000});
   await page.waitForFunction(()=>window.basin?.rock?.material.uniforms.wallTiles?.value||document.querySelector('#message p')?.textContent.includes('Reload'));
   assert.deepEqual(errs,[]);
   const info=await page.evaluate(()=>{
     const w=window.basin,one=w.rock.material.uniforms,t=one.wallTiles.value,b=one.wallWash.value;
     return [w.hull.material.uniforms.wallTiles===one.wallTiles,t.image.width,t.image.height,t.image.data.length,
      t.magFilter===w.T.NearestFilter,t.generateMipmaps,t.flipY,t.premultiplyAlpha,b.minFilter===w.T.LinearFilter,b.magFilter===w.T.LinearFilter,
      b.image.width,b.image.height,b.image.data.length,b.generateMipmaps,b.flipY,b.premultiplyAlpha];
   });
   assert.deepEqual(info,[true,1024,936,3833856,true,false,false,false,true,true,516,276,569664,false,false,false]);
   assert.equal(requests.filter(p=>p.endsWith('/wall.bin')).length,1);
   assert.equal(requests.filter(p=>p.endsWith('/blue-hole.glb')).length,1);
   const {checks,flat,foot,border,ink,probeBase,contrast}=await page.evaluate(boundaries);
   const expected=(base,levels)=>{
     const c=base*base;
     const enc=c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055;
     const v=Math.max(0,Math.min(1,enc+levels/255));
     return Math.round(255*Math.sqrt(v<=.04045?v/12.92:((v+.055)/1.055)**2.4));
   };
   assert.equal(contrast.length,9);
   for(const [j,shift] of [10,-10,0,20.4,0,0,0,10,0].entries()){
     const got=contrast[j],want=probeBase.map(c=>expected(c,shift));
     assert(want.every((v,k)=>Math.abs(got[k]-v)<=1)&&got[3]===255,JSON.stringify({j,want,got}));
   }
   for(const p of [flat,foot])assert(p[0]>165&&p[1]<25&&p[2]<25,JSON.stringify(p));
   for(const p of border)assert(p[0]<25&&p[1]>165&&p[2]>165,JSON.stringify(p));
   assert.deepEqual(ink[0],ink[1]);
   assert.deepEqual(ink[2],ink[3]);
   assert(ink[0][2]>165&&ink[2][1]>ink[0][1]+5);
   const [first,last,end,fill,slope,rise,west,east,...plain]=checks;
   assert(first[0]>95 && last[2]>95 && end[1]>95);
   assert(first[1]<70 && last[0]<70 && end[2]<70);
   assert(fill[1]>100 && fill[0]<60);
   assert.deepEqual(slope,first);
   assert.deepEqual(rise,first);
   assert(west[1]>160 && Math.abs(west[1]-east[1])<=2,JSON.stringify({west,east}));
   for(const p of plain)assert(p.slice(0,3).every(v=>Math.abs(v-64)<=1)&&p[3]===255,JSON.stringify(p));
   console.log('PASS seam, slot limits, slope, radius, both faces, bed axis, edges and grate exclusion');
   await shot('open');
   assert((await run('cut')).changes>10);
   await click('guide');await page.click('#spots [data-place=wall]');
   assert.equal(await page.textContent('#gesture'),'Stripes mark estimates');
   assert.equal(await page.getAttribute('#fill','aria-describedby'),'fill-note');
   assert.match(await page.textContent('#fill-note'),/Stripes mark estimates.*gaps.*grate/);
   await shot('far');const all=await run('wall');
   await followMarks(page,shot,true);
   await click('fill');const known=await run('known');
   await followMarks(page,shot,false);
   assert.equal(known.cast,0,'a distant face must keep its earlier color balance');
   assert(known.changes>500 && all.changes>known.changes+100);
   assert.equal(await page.locator('#fill').getAttribute('aria-pressed'),'false');
   await click('fill');await click('cut');assert.equal((await run('removed')).n,0);
   await click('cut');await click('dismiss');
   assert.equal(await page.textContent('#gesture'),'Stripes mark estimates');
   await click('guide');await page.click('#spots [data-place=grate]');
   assert.equal((await run('grate')).n,0);
   assert.match(await page.textContent('#wall-status'),/extra color from both dives/);
   await newPatches(page,shot);
   await inspectSlab(page,shot,run);
   await inspectLid(page,shot);
   await page.setViewportSize({width:390,height:844});
   await inspectStrata(page,shot);
   await inspectContrast(page,shot);
   assert.equal(requests.filter(p=>p.endsWith('/blue-hole.glb')).length,1);
   assert.equal(requests.filter(p=>p.endsWith('/wall.bin')).length,1);
   assert.deepEqual(errs,[]);
 } catch(e) {
   await shot('issue').catch(()=>{});
   console.log('Faults',errs.slice(0,2),requests.slice(-5));throw e;
 }finally{await ctx.close()}
}

async function interrupted(which) {
  const reducedMotion='reduce';
  const ctx=await browser.newContext({viewport:{width:568,height:320},hasTouch:true,isMobile:true,reducedMotion});
  await ctx.route('**/*',localOnly);
  const page=await ctx.newPage(), errors=[],pending=[];
  page.setDefaultTimeout(210000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    const u=new URL(r.url());
    pending.push(u.pathname.split('/').pop());
    if(u.origin!==url.origin)errors.push(u.origin);
  });
  const hold=which==='script'?'wall.js':'wall.bin';
  let release,waiting=false;
  const wait=new Promise(r=>{release=r;});
  await page.addInitScript(observe);
  await page.addInitScript(()=>{
    let api;
    Object.defineProperty(window,'SpringWall',{configurable:true,get:()=>api,set(value){
      api=value;
      const create=api.create;
      api.create=(...args)=>{
        const wall=create(...args),begin=wall.load;
        wall.load=(...args)=>{
          // Drive the optional download's deadline separately from rendering.
          // Slow software rendering must not turn a corruption test into a
          // timeout test. Restore the native timer before yielding.
          const timer=window.setTimeout;
          window.setTimeout=(fn,ms,...rest)=>{
            if(ms!==30000)return timer(fn,ms,...rest);
            window.expireWall=fn;
            return 0;
          };
          try {return begin(...args).finally(()=>{window.finishedWall=true;});}
          finally {window.setTimeout=timer;}
        };
        return wall;
      };
    }});
  });
  await page.route('**/*',async route=>{
    const source=new URL(route.request().url());
    if(source.origin!==url.origin)return route.abort();
    const path=source.pathname;
    if(!path.endsWith('/'+hold))return route.continue();
    waiting=true;
    await wait;
    if(which==='damaged'){
      const bytes=fs.readFileSync(require('node:path').join(__dirname,'../../../explore/wall.bin'));
      bytes[42]^=255;
      return route.fulfill({status:200,body:bytes,contentType:'application/octet-stream'});
    }
    if(which==='redirect')return route.fulfill({status:302,headers:{location:'./rejected.bin'}});
    if(which==='oversize'){
      const bytes=fs.readFileSync(require('node:path').join(__dirname,'../../../explore/wall.bin'));
      return route.fulfill({status:200,body:Buffer.concat([bytes,Buffer.of(1)]),contentType:'application/octet-stream'});
    }
    return route.continue();
  });
  try {
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.basin?.canvas?.width&&window.basin.cut);
    await page.waitForFunction(()=>window.basin.rock.visible);
    assert(waiting);
    if(which!=='script')assert(await page.evaluate(()=>typeof window.expireWall==='function'));
    const click=id=>page.locator('#'+id).click();
    await click('guide');
    await page.click('#spots [data-place=wall]');
    const canvas=page.locator('#map canvas');
    assert.match(await canvas.getAttribute('aria-label'),/far wall/i);
    await canvas.press('ArrowLeft');
    await click('fill');
    const state=()=>page.evaluate(()=>{
      const w=window.basin;
      return [w.stopped,w.hull.visible,w.cut,w.camera.position.toArray(),w.camera.quaternion.toArray(),
        w.orbit.target.toArray(),w.canvas.getAttribute('aria-label'),
        w.canvas===document.querySelector('#map canvas')];
    });
    const before=await state();
    assert.deepEqual(before.slice(0,3),[false,false,false]);
    assert(before.at(-1));
    assert.match(before.at(-2),/Gaps show missing rock data/);
    assert.doesNotMatch(before.at(-2),/Hide Estimated fill/);
    assert.equal(await page.textContent('#subject'),'Far wall');
    assert.match(await page.textContent('#wall-status'),which==='script'?/unavailable/:/loads/);
    async function inspectStatus(pattern,tag){
      const about=page.locator('#about'),status=page.locator('#wall-status');
      await about.press('Enter');
      await page.waitForFunction(()=>document.getElementById('about-box').open);
      assert(await page.evaluate(()=>document.activeElement.id==='close'));
      for(let i=0;i<40;++i){
        if(await status.evaluate(e=>{
          const r=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();
          return r.top>d.top+48&&r.bottom<d.bottom;
        }))break;
        await page.locator('#close').press('ArrowDown');
        await page.waitForTimeout(65);
      }
      assert(await status.isVisible());
      assert.match(await status.innerText(),pattern);
      assert(await status.evaluate(e=>{
        const r=e.getBoundingClientRect(),d=e.closest('dialog').getBoundingClientRect();
        return r.top>d.top+8 && r.bottom<d.bottom && document.elementFromPoint(r.x+8,r.y+8)===e;
      }),'visible status in scrolled dialog');
      await page.screenshot({path:path.join(dest,'status-'+tag+'.png')});
    }
    if(which==='damaged')await inspectStatus(/loads/,'loading');
    if(which==='deadline')await page.evaluate(()=>window.expireWall());
    release();
    if(which==='script')await page.waitForFunction(()=>!!globalThis.SpringWall);
    else await page.waitForFunction(()=>window.finishedWall);
    await page.waitForLoadState('load');
    assert.match(await page.textContent('#wall-status'),which==='binary'?/extra color from both dives/:/unavailable/);
    if(which==='damaged') {
      const close=async()=>{
        await page.keyboard.press('Escape');
        await page.waitForFunction(()=>document.activeElement===document.getElementById('about'));
      };
      assert.match(await page.innerText('#wall-status'),/unavailable/);
      await close();
      await inspectStatus(/unavailable/,'missing');
      await close();
      assert.equal(await page.textContent('#subject'),'Far wall');
    }
    const after=await state();
    assert.deepEqual(before,after,'late color must not alter the camera, cut, label or selected layer');
    assert.equal(await page.evaluate(()=>!!window.basin.rock.material.uniforms.wallTiles?.value),which==='binary');
    await click('cut');await click('fill');
    assert.deepEqual((await state()).slice(0,3),[false,true,true]);
    assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the far wall/i);
    assert.match(await canvas.getAttribute('aria-label'),/Hide Estimated fill/);
    assert(!pending.includes('rejected.bin'));
    assert.equal(pending.filter(x=>x==='blue-hole.glb').length,1);
    assert.equal(pending.filter(x=>x==='wall.bin').length,which==='script'?0:1);
    if(which==='damaged') {
      await page.unroute('**/*');
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>document.getElementById('wall-status').textContent.includes('extra color from both dives'));
      assert(await page.evaluate(()=>!!window.basin.rock.material.uniforms.wallTiles.value));
      await inspectStatus(/extra color from both dives/,'reloaded');
      await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS interactive during optional wall delay and after',which);
  }finally{
    release();
    await ctx.close();
  }
}

(async()=>{
 assert.equal(localOnly({request:()=>({url:()=>'https://blocked.invalid/file'}),abort:()=>true,continue:()=>false}),true);
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
   const group=process.env.WALL_CASES;
   if(group && url.hostname!=='127.0.0.1')throw Error('Run the complete wall replay on the published site');
   if(!group)await preview();
   if(url.hostname==='127.0.0.1')for(const kind of (group||'script binary damaged oversize redirect deadline').split(' '))await interrupted(kind);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

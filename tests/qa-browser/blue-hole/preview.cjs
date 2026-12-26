// BH-004, BH-009, BH-010, BH-011, BH-018, BH-019, BH-020, BH-021, BH-022, BH-025 · Run against the staged Pages subpath or its public URL.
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
        first.equipment = [238093,238094,238877,238878,238942,238958,238966,238976].map(i=>tags.array[i*4+3]);
        const T=args[0];
        const mark=new T.Vector3(...args[1].gratePoint(position.array));
        window.lowestRock=()=>{
          const index=geometry.index.array;
          let low=0;
          for (let i=1;i<args[1].terrain;i++) {
            if(args[1].underwater(i) && position.getY(i)<position.getY(low)) low=i;
          }
          const ray=new T.Raycaster();
          let visible=0;
          const v=i=>new T.Vector3().fromBufferAttribute(position,i);
          for(let i=0;i<args[1].terrainFaces;i++) {
            const a=index[3*i],b=index[3*i+1],c=index[3*i+2];
            if(low!==a && low!==b && low!==c) continue;
            // Aim at the face center to avoid ambiguous hits on a shared vertex.
            const target=v(a).add(v(b)).add(v(c)).multiplyScalar(1/3);
            const ndc=target.clone().project(eye);
            if(Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))>1) continue;
            ray.set(eye.position,target.clone().sub(eye.position).normalize());
            const hit=ray.intersectObject(rock,false).find(h=>!rock.material.uniforms.cut.value || h.point.x<=args[1].cx);
            if(hit?.faceIndex!==i || hit.point.distanceTo(target)>.001) continue;
            const rect=document.querySelector('canvas').getBoundingClientRect();
            const dom=document.elementFromPoint(rect.x+(ndc.x+1)*rect.width/2,rect.y+(1-ndc.y)*rect.height/2);
            if(dom?.tagName==='CANVAS') visible++;
          }
          return visible;
        };
        const visibleMark=(key,mark)=>{
          const pin=document.querySelector('#pins [data-place='+key+']');
          const rect=pin.getBoundingClientRect();
          const canvas=document.querySelector('canvas').getBoundingClientRect();
          const style=getComputedStyle(pin);
          const x=rect.x+parseFloat(style.getPropertyValue('--px'));
          const y=rect.y+parseFloat(style.getPropertyValue('--py'));
          const p=mark.clone().project(eye);
          const dx=x-(canvas.x+canvas.width*(1+p.x)/2);
          const dy=y-(canvas.y+canvas.height*(1-p.y)/2);
          const laser=new T.Raycaster(eye.position,mark.clone().sub(eye.position).normalize());
          const retained=h=>!rock.material.uniforms.cut.value || h.point.x<=args[1].cx+.0001;
          const onRock=laser.intersectObject(rock,false).find(retained);
          const drawn=scene.getObjectByName('Estimated outline');
          const firstFill=drawn.visible && laser.intersectObject(drawn,false).find(retained);
          return {error:Math.hypot(dx,dy),hit:onRock?.faceIndex,
            blocked:firstFill && firstFill.distance<onRock.distance,
            obstruction:firstFill && firstFill.point.distanceTo(mark),
            point:onRock?.point.distanceTo(mark),front:eye.position.clone().sub(mark).dot(new T.Vector3(-.1888,.9746,.1204))};
        };
        window.visibleGrate=()=>visibleMark('grate',mark);
        const wallMark=new T.Vector3(...args[1].wallPoint(position.array));
        window.visibleWall=()=>visibleMark('wall',wallMark);
        const rims = scene.getObjectByName('Training frame outlines');
        const ties = scene.getObjectByName('Estimated float connections');
        first.landmarks = [rims.geometry.index.count, ties.geometry.getAttribute('position').count];
        const art=['Entry platform','East entry','Estimated outline'].map(name=>scene.getObjectByName(name));
        const cable=scene.getObjectByName('Descent cords'),bars=scene.getObjectByName('Descent bars');
        first.descent=[cable.geometry.attributes.position.count,bars.geometry.attributes.position.count];
        // A high, distant eye can see the red marker through the ground
        // while the buoy and the line are actually behind the dry rim.
        window.lineSight=()=>{
          const canvas=document.querySelector('canvas'), rect=canvas.getBoundingClientRect();
          const {buoy,bars,foot}=args[1].descent();
          const low=new T.Vector3(...foot).lerp(new T.Vector3(...buoy),.1).toArray();
          return [buoy,...bars.map(b=>b.center),low].map(point=>{
            const mark=new T.Vector3(...point), p=mark.clone().project(eye);
            const x=rect.x+rect.width*(1+p.x)/2, y=rect.y+rect.height*(1-p.y)/2;
            const dir=mark.clone().sub(eye.position);
            const laser=new T.Raycaster(eye.position,dir.clone().normalize(),0,dir.length()-.01);
            return [document.elementFromPoint(x,y)===canvas,laser.intersectObject(rock,false).length===0];
          });
        };
        // Fence GPU work before taking exact round-trip screenshots. This
        // observer runs in the test page only, never in the published scene.
        let eye;
        window.finishForCapture=()=>{};
        scene.onBeforeRender = (renderer,s,camera) => {
          if(renderer.getRenderTarget())return; // Only the visitor’s camera can navigate.
          if(!eye) window.finishForCapture=()=>renderer.getContext().finish();
          if(!eye)window.eastFold=()=>{
            const gl=renderer.getContext(),outline=art[2];
            const read=show=>{
              outline.visible=show;
              renderer.render(scene,camera);
              const p=new Uint8Array(4);
              const sample=(u,v)=>{
                gl.readPixels(Math.floor(gl.drawingBufferWidth*u),Math.floor(gl.drawingBufferHeight*(1-v)),
                  1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
                return Array.from(p);
              };
              return [sample(.45,.10),sample(.558,.21)];
            };
            if(!outline.visible)throw Error('Missing wall for east turn');
            try {return [read(true),read(false)];}
            finally {read(true);}
          };
          eye ||= camera;
          first.renders++;
          const box=renderer.domElement.getBoundingClientRect();
          const buoy=new args[0].Vector3(...args[1].descent().buoy).project(camera);
          first.size=[box.width,box.height];
          first.buoyY=box.y+box.height*(1-buoy.y)/2;
          const [landing,east,outline]=art;
          const access=!!scene.getObjectByName('Illustrated cliffs')?.visible;
          first.illustrated=[landing.visible,east.visible || access,outline.visible];
          first.stable &&= !(east.visible && access);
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
    args:[...require('./graphics.cjs'),
      // Keep CSS gradient dithering stable across button repaints and full-frame captures.
      '--disable-partial-raster','--disable-partial-swap']});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    // Software WebGL can slow under sustained load. Keep the product's
    // startup and recovery limits independent of the test driver's wait.
    page.setDefaultTimeout(210000);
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
      // Grounds change the camera on this model. The retired study picker changed models.
      assert.equal(await page.locator('select').count(),1,'only the grounds menu belongs in the viewer');
      assert.equal(await page.locator('#grounds-tools select#grounds-view').count(),1);
      assert.equal(await page.locator('#views,#next').count(),0,'no study picker or study navigation');
      assert.equal((await state()).count,1);
      assert.deepEqual((await state()).geometry,[238977,1153686]);
      assert.deepEqual((await state()).landmarks,[48,16]);
      assert.deepEqual((await state()).descent,[40,6]);
      assert.deepEqual((await state()).equipment,[0,255,255,233,241,219,199,199]);
      assert.match(await page.textContent('#limit'),/Approximate scale and depth/);
    }
    async function pixels(clip) {
      // Wait for the WebGL layer and the overlaid labels to paint together.
      await page.evaluate(async()=>{
        await document.fonts.ready;
        window.finishForCapture();
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
      });
      // A compositor tile can still be repainted after finish(). Require a
      // settled image in *each* state, without consulting any other state.
      // The final comparison below remains byte for byte.
      let last=await page.screenshot({clip});
      for(let i=0;i<4;i++) {
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>done())));
        const current=await page.screenshot({clip});
        if(current.equals(last)) return current;
        last=current;
      }
      assert.fail('The rendered viewport did not settle in five samples');
    }
    async function roundtrip(label) {
      // A pressed button shrinks slightly. Compare the same region for every tap.
      const clip=await sampleArea();
      const before=await pixels(clip), pose=(await state()).pose;
      await tap('cut');
      assert.equal((await state()).cut,0);
      assert.match(await canvas.getAttribute('aria-label'),/Full basin/);
      assert.equal(await page.getAttribute('#cut','aria-pressed'),'false');
      assert.deepEqual((await state()).pose,pose);
      const intact=await pixels(clip);
      assert(!intact.equals(before),'cut must change pixels '+label);
      if (label==='opening') await shot('intact');
      await tap('cut');
      assert.equal((await state()).cut,1);
      assert.equal(await page.getAttribute('#cut','aria-pressed'),'true');
      assert.deepEqual((await state()).pose,pose);
      assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the deeper of two estimated training platforms/);
      const after=await pixels(clip);
      if(captures && !before.equals(after)) {
        for(const [suffix,image] of Object.entries({before,intact,after,later:await pixels(clip)}))
          fs.writeFileSync(path.join(captures,label.replaceAll(' ','_')+'-'+suffix+'.png'),image);
      }
      assert(before.equals(after),'same section after toggle '+label);
    }
    async function seeLine(width) {
      const sight=await page.evaluate(()=>window.lineSight());
      assert(sight.every(([inView,clear])=>inView && clear),'line at '+width+' '+JSON.stringify(sight));
      const pin=page.locator('#pins [data-place=line]');
      assert(await pin.isVisible(),'line pin at '+width);
      const color=await pin.evaluate(p=>getComputedStyle(p,'::before').backgroundColor);
      assert.equal(color,'rgba(0, 0, 0, 0)');
      if([320,390,568,640].includes(width)) {
        const blocked=await page.evaluate(()=>{
          const controls=['up','down','in','out','guide','cut','previous-stop','next-stop','dismiss'];
          return controls.filter(id=>{
            const b=document.getElementById(id), r=b.getBoundingClientRect();
            if(r.top<0 || r.bottom>innerHeight || r.left<0 || r.right>innerWidth) return true;
            return [.15,.5,.85].some(u=>!b.contains(document.elementFromPoint(r.x+r.width*u,r.y+r.height*.5)));
          });
        });
        assert.deepEqual(blocked,[]);
        await page.tap('#detail summary');
        const open=await page.evaluate(()=>window.lineSight());
        assert(open.slice(0,4).every(([inView])=>inView),'field note covers a bar at '+width);
        await shot('line-note-'+width);
        await page.tap('#detail summary');
      }
    }
    async function seeWall(width) {
      await tap('guide');
      await page.tap('#spots [data-place=wall]');
      assert.equal(await page.textContent('#subject'),'Far wall');
      assert.match(await page.textContent('#line'),/Cutaway hides this whole face/);
      const pin=page.locator('#pins [data-place=wall]');
      const shotOfWall=async()=>{
        assert.equal((await state()).cut,0);
        assert(await pin.isVisible(),'far wall pin at '+width);
        const result=await page.evaluate(()=>window.visibleWall());
        assert(result.error<2 && !result.blocked && result.hit===298992 && result.point<.001,JSON.stringify(result));
      };
      await shotOfWall();
      await shot('wall-'+width);
      const pose=(await state()).pose;
      if(width===390) {
        await page.tap('#detail summary'); await shot('wall-note'); await page.tap('#detail summary');
        await tap('fill');
        assert.deepEqual((await state()).pose,pose);
        await shotOfWall();
        await shot('wall-rock');
        await tap('labels');
        assert(await pin.isHidden()); await shot('wall-plain');
        await tap('labels');
        await tap('fill');
      }
      await tap('cut');
      assert.equal((await state()).cut,1);
      assert.deepEqual((await state()).pose,pose);
      assert(await pin.isHidden());
      assert(await page.isVisible('#section-note'));
      assert.match(await page.textContent('#section-note'),/Turn off Cutaway to see the far wall/);
      assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the far wall/);
      if(width===390) await shot('wall-cut');
      await tap('cut');
      await shotOfWall();
      if(width===390) {
        await tap('in');
        await tap('cut');
        assert.match(await page.textContent('#section-note'),/see the far wall/);
        assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the far wall/);
        await tap('dismiss');
        assert.match(await page.textContent('#section-note'),/Turn off Cutaway or Reset/);
        await travel('surface','0');
        assert.match(await page.textContent('#section-note'),/Cut crosses red frame/);
      }
      await tap('reset');
    }
    async function seeGrate(width) {
      const pin=page.locator('#pins [data-place=grate]');
      async function verify() {
        assert(await pin.isVisible(),'grate label at '+width);
        assert.match(await canvas.getAttribute('aria-label'),/Exterior grate seen from open water/);
        assert.match(await pin.textContent(),/Grate · No entry/);
        const s=await page.evaluate(()=>window.visibleGrate());
        assert(s.error<.1 && s.front>0 && !s.blocked && s.point<.001 &&
          s.hit>=384436 && s.hit<384448,JSON.stringify(s));
      }
      const closure=async()=>{
        const visible=await page.locator('#limit').evaluate(p=>{
          const rect=p.getBoundingClientRect();
          return rect.top>=0 && rect.bottom<=innerHeight+1 && p.innerText.includes('Cave closed to entry');
        });
        assert(visible,'closure at '+width);
        assert.match(await canvas.getAttribute('aria-label'),/Cave closed to entry/);
      };
      if(width===390) {
        assert.equal(await pin.textContent(),'Show grate');
        assert(await pin.evaluate(b=>b.classList.contains('locator')));
        // The shelf obscures the precise hardware in the starting section.
        const front=await page.evaluate(()=>window.visibleGrate());
        // The shelf may be a fitted triangle. The same sightline must
        // still meet the near shelf well before it reaches the grate.
        assert(front.blocked ? front.obstruction>8 : front.point>8 && front.hit<382876,JSON.stringify(front));
        await pin.tap(); await verify();
        assert(!await pin.evaluate(b=>b.classList.contains('locator')));
        await tap('reset');
      }
      await tap('guide');
      await page.tap('#spots [data-place=grate]');
      assert.equal(await page.textContent('#subject'),'About the grate');
      assert.match(await page.textContent('#line'),/deepest point.*approximate.*closed to entry/);
      await shot('grate-'+width);
      await verify(); await closure();
      const pose=(await state()).pose;
      if (width===390) {
        await page.tap('#detail summary'); await shot('grate-note');
        await page.tap('#detail summary');
        await rotate(844,390); await verify(); await closure();
        await rotate(390,844); await verify();
        assert.deepEqual((await state()).pose,pose);
        await tap('units'); await verify();
        await tap('units'); await verify();
      }
      await tap('cut'); await verify();
      assert.deepEqual((await state()).pose,pose);
      await tap('fill');
      assert.deepEqual((await state()).illustrated,[false,false,false]);
      await verify();
      await tap('labels'); assert(await pin.isHidden());
      await closure();
      assert(await page.isVisible('#section-note'));
      assert.match(await page.textContent('#section-note'),/View from open water/);
      await shot('grate-evidence-'+width);
      if(width===390) {
        assert(await page.evaluate(()=>window.lowestRock()>0),'unobstructed rock at the lowest vertex');
        await page.evaluate(()=>{document.body.style.filter='grayscale(1)';});
        await shot('grate-gray'); await closure();
        await page.evaluate(()=>{document.body.style.filter='';});
      }
      await tap('labels'); await verify();
      await tap('fill'); await tap('cut');
      assert.deepEqual((await state()).pose,pose);
      await verify();
      if(width===390) {
        for(let i=0;i<10;i++) await canvas.press('ArrowRight');
        const behind=await page.evaluate(()=>window.visibleGrate());
        assert(behind.front>0 && behind.point>.05,JSON.stringify(behind));
        assert(await pin.isHidden(),'never mark the covering face');
        await tap('previous-stop'); await tap('next-stop'); await verify();
        for(let i=0;i<7;i++) await canvas.press('ArrowDown');
        assert(await pin.isHidden(),'never pin the underside');
        await closure();
        await tap('previous-stop');
        assert.equal(await page.textContent('#subject'),'The floor');
        await page.waitForFunction(()=>document.getElementById('focus').value==='100');
        await page.waitForTimeout(100);
        await shot('guide-floor');
        assert(await page.evaluate(()=>{
          const text=[...document.querySelectorAll('#rail span:not([hidden])')].map(e=>e.getBoundingClientRect());
          const labels=[...document.querySelectorAll('#pins button:not([hidden]),#section-note')].map(e=>e.getBoundingClientRect());
          return !text.some(a=>labels.some(b=>a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top));
        }), 'floor labels clear the depth scale');
        await tap('next-stop');
        await verify();
      }
      await tap('reset');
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
    assert.equal(await page.locator('#spots button').count(),13);
    await page.tap('#spots [data-place=entry]');
    assert.equal(await page.textContent('#subject'),'Stair landing');
    await shot('landing');
    await page.locator('#detail summary').tap();
    assert.match(await page.textContent('#line'),/turn either way.*waist-deep/);
    await page.locator('#detail summary').tap();
    await tap('next-stop');
    assert.equal(await page.textContent('#subject'),'The V');
    await shot('point');
    const tipPin=page.locator('#pins [data-place=ledge]');
    assert.equal(await tipPin.textContent(),'V tip');
    assert(await tipPin.isVisible());
    await page.locator('#detail summary').tap();
    assert.match(await page.textContent('#line'),/top of this ledge at about 12 ft.*lower tip/);
    await page.locator('#detail summary').tap();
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
    // Two rays through a three-fold crease should show the same
    // clear water with and without the estimated bank in front.
    const [bank,openWater]=await page.evaluate(()=>window.eastFold());
    assert.deepEqual(bank,openWater,'Isolated near fold above East entry');
    const extraStops=[
      ['lip','The overhang','about three metres'],
      ['red','Red frame','20 feet'],
      ['white','White frame','25 feet'],
      ['lid','A separate line','different line'],
      ['shelf','Rock shelf','matched the edges in several views']
    ];
    const views=new Set();
    for(const [id,title,phrase] of extraStops) {
      const before=(await state()).renders;
      await tap('guide');
      await page.tap('#spots [data-place='+id+']');
      await page.waitForFunction(n=>window.audit.renders>n,before);
      assert(await page.isVisible('#subject'));
      assert.equal(await page.textContent('#subject'),title);
      await page.tap('#detail summary');
      assert(await page.isVisible('#line'));
      assert((await page.textContent('#line')).includes(phrase));
      await page.tap('#detail summary');
      await shot('place-'+id);
      views.add(JSON.stringify((await state()).pose));
    }
    assert.equal(views.size,extraStops.length);
    await tap('guide');
    await page.tap('#spots [data-place=line]');
    assert.equal(await page.textContent('#subject'),'Descent line');
    assert.match(await page.textContent('#line'),/three short bars/);
    assert.match(await page.textContent('#line'),/line taut/);
    await seeLine(390);
    await shot('descent');
    async function rotate(width,height) {
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>window.audit.size[0]===w,width);
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>done())));
    }
    const focusLine=(await state()).pose;
    await rotate(844,390);
    await seeLine(844);
    await rotate(568,320);
    await seeLine(568);
    await rotate(844,390);
    await shot('descent-rotated');
    const top=await page.locator('#here summary').boundingBox();
    assert((await state()).buoyY>top.y+top.height+3);
    await rotate(390,844);
    assert.deepEqual((await state()).pose,focusLine);
    await tap('cut');
    assert.deepEqual((await state()).pose,focusLine);
    assert(await page.locator('#pins [data-place=line]').isHidden());
    assert.match(await page.textContent('#section-note'),/whole line/);
    assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the buoy/);
    await shot('descent-cut');
    await tap('cut');
    assert.deepEqual((await state()).pose,focusLine);
    assert(await page.isHidden('#section-note'));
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
    await tap('cut');
    assert.match(await page.textContent('#section-note'),/whole line/);
    assert.match(await canvas.getAttribute('aria-label'),/Cutaway hides the buoy/);
    await tap('dismiss');
    assert.doesNotMatch(await page.textContent('#section-note'),/whole line/);
    await tap('reset');
    assert.deepEqual((await state()).pose,initial.pose);
    assert.deepEqual(models(),['blue-hole.glb']);
    await seeWall(390);
    assert.deepEqual((await state()).pose,initial.pose);
    await seeGrate(390);
    await shot('first-metric');
    const area=await sampleArea(), filled=await pixels(area);
    await tap('fill');
    assert.equal(await page.getAttribute('#fill','aria-pressed'),'false');
    assert.deepEqual((await state()).pose,initial.pose);
    assert(!filled.equals(await pixels(area)));
    assert.match(await page.textContent('#gesture'),/missing rock data/);
    await shot('evidence');
    await roundtrip('evidence');
    await tap('fill');
    assert.equal(await page.getAttribute('#fill','aria-pressed'),'true');
    // BH-025. A derivative inside a nonuniform branch made a single
    // channel change intermittently at the edge of the dry slope.
    for(let repeat=0;repeat<3;repeat++){
      if(repeat){await tap('fill');await tap('fill');}
      const result=await pixels(area);
      if(captures && !filled.equals(result)){
        fs.writeFileSync(path.join(captures,'ground-before.png'),filled);
        fs.writeFileSync(path.join(captures,'ground-after.png'),result);
      }
      assert(filled.equals(result),'same filled section after toggle '+repeat);
    }
    assert.deepEqual(models(),['blue-hole.glb']);
    assert.equal(await page.locator('#rail span:visible').count(),3);
    await roundtrip('opening');
    assert.match(await page.textContent('#section-note'),/Cut crosses red frame.*White frame hidden/);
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
    assert.equal(await page.textContent('#level'),' · ≈27 m');
    assert.equal(await page.getAttribute('#focus','aria-valuetext'),'Near the lowest captured rock, about 27 metres below the surface');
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
    assert.equal(await page.inputValue('#focus'),'37');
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
      await seeWall(width);
      await seeGrate(width);
      if (width===320 || width===640) {
        await tap('above');
        for(const place of ['red','white','entry','east']) {
          assert(await page.isVisible('#pins [data-place='+place+']'),place+' pin at '+width);
        }
        await shot('map-'+width);
        await tap('guide');
        await page.tap('#spots [data-place=line]');
        await seeLine(width);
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
    console.log('PASS far wall, marked grate, real projection and rock and metal hits, one asset, camera, mesh, opposite-side cut, touch, focus, keyboard, interrupted travel, portrait, landscape, desktop');

    async function failed() {
      await page.waitForFunction(()=>document.querySelector('#message p').textContent.includes('eload'));
      assert(await canvas.isHidden());
      assert(await page.isVisible('#message a'));
      assert(await page.isDisabled('#cut'));
      assert(await page.isHidden('.tools'));
    }
    await page.setViewportSize({width:390,height:844});
    async function loseInDialog(id) {
      const before=models().length;
      await tap(id);
      await page.waitForFunction(()=>document.getElementById('about-box').open);
      await canvas.evaluate(el=>el.dispatchEvent(new Event('webglcontextlost')));
      if(id==='about') {
        assert(await page.isVisible('#inside'));
        assert(await page.isHidden('#wall-status'),'no stale color status after graphics loss');
        await tap('close');
      }
      await failed();
      assert(!await page.isVisible('#about-box'),'guide must release focus after losing 3D');
      await page.waitForFunction(()=>document.activeElement===document.querySelector('#message a'));
      await page.keyboard.press('Enter');
      await canvas.waitFor();
      await page.waitForFunction(()=>window.audit?.renders>0);
      assert.equal((await state()).count,1);
      assert.equal(models().length,before+1);
      assert(await page.isEnabled('#guide'));
    }
    await loseInDialog('guide');
    await loseInDialog('about');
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

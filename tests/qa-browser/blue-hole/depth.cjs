// BH-024, BH-026. Revisit the V, including a reverse approach from open water.
// Keep ordinary renders separate from the diagnostic surface-ID pass.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const host=new URL(process.argv[2]), output=process.env.CAPTURES;
assert(['127.0.0.1','localhost'].includes(host.hostname) && host.protocol==='http:');
const samples=[
  ['above',[8.5,-.12,-3.7],[3,-3.9,-2]],
  ['side',[6.2,-3.9,1.4],[4,-4,-2.7]],
  ['below',[8,-6.6,-3.3],[2.9,-3.7,-1.9]],
  ['lip',[7,-6,2.9],[2.5,-3,2.9]],
  ['back',[6.8,-7,5.4],[2.9,-4.6,1.7]],
  ['along',[4.9,-4.5,-5.4],[3.5,-3.2,1.1]],
  ['wall',[11,-10,5],[11,-12,12]],
  ['cord',[11,-10,-4.8],[11,-22,-5]],
  ['floor',[6,-20,2],[11,-22,-5]],
  ['grate',[8,-23,3],[3.45,-25.9,12.17]],
  ['rim',[6.1,.36,1.3],[18,-1.4,-4]],
  ['jamb',[1.75,1.46,2.27],[.0046,-1.0526,.0141]],
  ['bend',[7,-.2,6],[5.2021965,-.0666509,6.2699146]]
];
function watch() {
  let bridge;
  Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>bridge,set(obj){
    bridge=obj;
    const open=obj.preview;
    obj.preview=async(...args)=>window.basin=await open(...args);
  }});
  window.turnTo=([name,eye,aim],mode)=>{
    const w=window.basin;
    const fill=!mode.includes('off');
    w.clip(mode.startsWith('cut'),fill);
    w.camera.position.fromArray(eye);
    w.orbit.target.fromArray(aim);
    w.camera.lookAt(w.orbit.target);
    w.camera.fov=39;
    w.camera.updateProjectionMatrix();
    w.draw();
    if(w.stopped || w.camera.position.distanceTo(new w.T.Vector3(...eye))>1e-6 ||
        w.camera.fov!==39 || w.joins.visible!==fill || w.hull.visible!==fill || w.clip.gear.visible!==fill)throw Error('Pose changed at '+name);
  };
}
async function images(page) {
  if(!output)return;
  for(const sample of samples) {
    const positions=new Map();
    for(const mode of ['on','off','cut-off','cut','off','on']){
      const png=await page.evaluate(({sample,mode})=>{
        turnTo(sample,mode);
        return basin.canvas.toDataURL('image/png').split(',')[1];
      },{sample,mode});
      const buffer=Buffer.from(png,'base64');
      if(positions.has(mode))assert(buffer.equals(positions.get(mode)),'Restored '+sample[0]);
      else fs.writeFileSync(path.join(output,sample[0]+'-'+mode+'.png'),buffer);
      positions.set(mode,buffer);
    }
    assert(!positions.get('on').equals(positions.get('off')),sample[0]);
  }
}

function coverage(poses) {
  const w=window.basin,scene=w.rock.parent,gl=w.canvas.getContext('webgl2');
  const targets=[w.joins,w.hull,w.rock,w.clip.gear,w.landing,w.east,w.line,w.fixture,w.clip.rim];
  // Preserve the real depth tests, clipping and facing. Red and blue are
  // the two halves of the wet mesh. Fittings and dry objects are green.
  // Antialiasing can mix edges but never makes an open pixel opaque.
  scene.background=new w.T.Color(0);
  scene.traverse(o=>{
    if(!o.material)return;
    if(!targets.includes(o)){o.material.colorWrite=false;return;}
    const original=o.material,m=o.material=original.clone();
    m.uniforms=original.uniforms;
    const rgb=o===w.joins?'1.,0.,0.':o===w.hull?'0.,0.,1.':'0.,1.,0.';
    m.fragmentShader=m.fragmentShader.replace(/}\s*$/,
      'gl_FragColor=vec4('+rgb+',1.);\n}');
  });
  function read() {
    w.draw();
    const values=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,values);
    if(gl.getError()!==gl.NO_ERROR || !w.joins || w.stopped)throw Error('Diagnostic render failed');
    return values;
  }
  const rows=[];
  for(const sample of poses) {
    turnTo(sample,'on');
    const view=read();
    // Swap the two wet batches without changing how the frame, grate
    // or line is drawn at its point of contact with the ground.
    const order=w.joins.renderOrder;
    w.joins.renderOrder=w.hull.renderOrder+.1;
    const reversed=read();
    w.joins.renderOrder=order;
    let observed=0,fill=0,hardware=0,changed=0;
    for(let i=0;i<view.length;i+=4){
      if(view[i]===255)observed++;
      if(view[i+1]===255)hardware++;
      if(view[i+2]===255)fill++;
      if(view[i]!==reversed[i] || view[i+1]!==reversed[i+1])changed++;
    }
    if(sample[0]==='bend'){
      const x=gl.drawingBufferWidth>>1,y=gl.drawingBufferHeight>>1;
      const at=4*(y*gl.drawingBufferWidth+x);
      if(view[at+2]!==255)throw Error('Expected submerged wall at bend, got '+view.slice(at,at+3));
    }
    rows.push({pose:sample[0],observed,fill,hardware,changed});
  }

  // From the middle, look all the way around and down. Every ray in
  // this sweep ends below the surface, so a clear pixel is a real hole.
  const {cx,cz}=w.model;
  let gaps=0,omitted=0;
  for(let i=0;i<25;i++){
    const angle=Math.PI*i/12;
    const aim=i===24?[cx,-22,cz-.2]:[cx+8*Math.cos(angle),-10,cz+8*Math.sin(angle)];
    turnTo(['sweep',[cx,-9,cz],aim],'on');
    const count=image=>{
      let n=0;
      for(let k=0;k<image.length;k+=4)
        if(image[k]+image[k+1]+image[k+2]<252)n++;
      return n;
    };
    gaps+=count(read());
    if(i===0) {
      w.hull.visible=false;
      omitted=count(read());
      w.hull.visible=true;
    }
  }
  return {rows,gaps,omitted};
}

(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:require('./graphics.cjs')});
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];
    p.setDefaultTimeout(125000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,132));});
    await p.route('**/*',r=>new URL(r.request().url()).origin===host.origin?r.continue():r.abort());
    await p.addInitScript(watch);
    await p.goto(host.href);
    await p.waitForFunction(()=>window.basin?.joins && basin.rock.material.uniforms.wallTiles?.value && basin.clip.water && basin.clip.rim);
    await p.evaluate(()=>{
      const w=window.basin;
      w.canvas.style.setProperty('height','742px','important');
      w.canvas.style.setProperty('width','390px','important');
      w.resize();
    });
    await p.waitForFunction(()=>basin.canvas.height===742 && basin.canvas.width===390);
    await images(p);
    const {rows,gaps,omitted}=await p.evaluate(coverage,samples);
    console.log({gaps,omitted});
    console.table(rows);
    assert.deepEqual(errors,[]);
    assert.equal(gaps,0,'Full turn and floor must have no open pixels');
    assert(omitted>100,'The sweep must detect missing infill');
    assert(rows.every(r=>r.changed===0),'Visible rock and fittings are independent of infill order');
    assert(rows.slice(0,3).every(r=>r.observed>100 && r.fill>100),'See both surfaces at the V');
    assert(rows.find(r=>r.pose==='cord').hardware>100,'Inspect the actual line');
    console.log('PASS BH-024 BH-026 · restored poses, hardware, complete turn and floor');
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

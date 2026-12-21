// BH-024. Revisit the V, including a reverse approach from open water.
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
    w.clip(mode==='cut',mode!=='off');
    w.camera.position.fromArray(eye);
    w.orbit.target.fromArray(aim);
    w.camera.lookAt(w.orbit.target);
    w.camera.fov=39;
    w.camera.updateProjectionMatrix();
    w.draw();
    if(w.stopped || w.camera.position.distanceTo(new w.T.Vector3(...eye))>1e-6 ||
        w.camera.fov!==39 || w.joins.visible!==(mode!=='off'))throw Error('Pose changed at '+name);
  };
}
async function images(page) {
  if(!output)return;
  for(const sample of samples) {
    const positions=new Map();
    for(const mode of ['on','off','cut','on']){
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
  const targets=[w.rock,w.hull,w.joins,w.landing,w.east,w.line,w.fixture,w.clip.rim];
  // Color only the final surviving fragments. Keep clipping, discards,
  // ordering, depth and the stencil settings of the displayed materials.
  scene.background=new w.T.Color(0);
  scene.traverse(o=>{
    if(!o.material)return;
    if(!targets.includes(o)){o.material.colorWrite=false;return;}
    const original=o.material, m=o.material=original.clone();
    m.uniforms=original.uniforms;
    const id=targets.indexOf(o)+1;
    // A single numeric ID would alias other surfaces on antialiased
    // edges. Red counts all protected samples, green the joins and
    // blue distinguishes the shell and fittings from recorded rock.
    const rgb=id===1?'1.,0.,0.':id===2?'0.,0.,1.':id===3?'0.,1.,0.':'1.,0.,1.';
    m.fragmentShader=m.fragmentShader.replace(/}\s*$/,
      'gl_FragColor=vec4('+rgb+',1.);\n}');
  });
  function read(show,legacy=false) {
    w.joins.visible=show;
    w.joins.renderOrder=legacy ? .6 : 1.1;
    w.hull.material.stencilWrite=!legacy;
    w.draw();
    const values=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,values);
    if(gl.getError()!==gl.NO_ERROR || !w.joins || w.stopped)throw Error('Diagnostic render failed');
    return values;
  }
  const rows=[];
  for(const sample of poses) {
    turnTo(sample,'on');
    const none=read(false), before=read(true,true), after=read(true);
    let sampleCount=0, joins=0, hardware=0, replaced=0, restored=0;
    for(let i=0;i<none.length;i+=4){
      if(none[i]===255 && !none[i+2])sampleCount++;
      if(none[i]===255 && none[i+2]===255)hardware++;
      if(none[i]!==after[i])replaced++;
      if(after[i+1]!==255)continue;
      joins++;
      if(none[i+2]===255 && !none[i] && !before[i+1])restored++;
    }
    // The near bend must fill the center. Looking through it formerly
    // returned the plinth, which has a different diagnostic color.
    if(sample[0]==='bend'){
      const x=gl.drawingBufferWidth>>1,y=gl.drawingBufferHeight>>1;
      const at=4*(y*gl.drawingBufferWidth+x);
      if(after[at]!==0 || after[at+1]!==0 || after[at+2]!==255)
        throw Error('Expected submerged wall at the bend, got '+after.slice(at,at+3));
    }
    rows.push({pose:sample[0],sampleCount,hardware,joins,replaced,restored});
  }
  return rows;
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
    const rows=await p.evaluate(coverage,samples);
    console.table(rows);
    assert.deepEqual(errors,[]);
    assert(rows.every(r=>r.replaced===0),'The joins must preserve the visible foreground');
    assert(rows.slice(0,4).every(r=>r.sampleCount>100 && r.joins>100),'Recorded and estimated surfaces must both draw');
    assert(rows.find(r=>r.pose==='below').restored>100,'Recover near returns over an occluded far wall');
    assert(rows.some(r=>r.hardware>100),'Check a real equipment silhouette');
    console.log('PASS BH-024 · same pose, protected pixels and recovered returns');
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

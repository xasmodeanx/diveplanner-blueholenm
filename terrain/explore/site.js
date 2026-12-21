// One load, one camera. Every interaction changes the pose or clipping on this scene.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const message = get('message');
  if (!message || document.documentElement.dataset.edition !== '15-map') {
    if (message) {
      message.hidden = false;
      message.querySelector('p').textContent = 'Explore was updated. Reload for the new model.';
      message.querySelector('a').href = './?edition=15-map';
    }
    return;
  }
  const note=get('about-box'), cut=get('cut'), reset=get('reset'), fill=get('fill');
  const above=get('above'), guide=get('guide'), labels=get('labels');
  const units=get('units');
  const zoom=document.querySelector('.zoom'), tools=document.querySelector('.tools');
  const inside=get('inside'), stops=get('stops'), here=get('here');
  let world, last, opening, selected=-1;
  const on=button=>button.getAttribute('aria-pressed')==='true';
  function read(places) {
    opening=places?guide:get('about');
    inside.hidden=places;
    stops.hidden=!places;
    get('close').setAttribute('aria-label',places?'Close spring guide':'Close model notes');
    get('heading').textContent=places?'Spring guide':'Inside the spring';
    note.showModal();
    note.scrollTop=0;
    get('close').focus();
  }
  get('about').onclick=()=>read(false);
  guide.onclick=()=>read(true);
  get('back').onclick=get('close').onclick=()=>note.close();
  note.onclose=()=>{(opening||get('about')).focus({preventScroll:true});};
  function fail(text) {
    const showing=!!world;
    world?.release();
    world=null;
    get('wall-status').hidden=true;
    get('map').replaceChildren();
    zoom.hidden=tools.hidden=get('rail').hidden=get('pins').hidden=here.hidden=true;
    units.disabled=cut.disabled=reset.disabled=above.disabled=guide.disabled=labels.disabled=true;
    message.hidden=false;
    message.querySelector('p').textContent=text;
    if (showing) {
      // Leave readable model notes open. A guide full of camera controls
      // needs to yield to the reload action when the scene is lost.
      opening=message.querySelector('a');
      if(note.open && !stops.hidden) note.close();
      if(!note.open) opening.focus({preventScroll:true});
    }
  }
  function checkArt() {
    const missing=!globalThis.CoveCels?.ready;
    document.querySelector('.friends').setAttribute('aria-hidden',String(missing));
    get('buddy-note').hidden=!missing;
  }
  const art=get('diver-cels');
  get('buddy-art').addEventListener('load',checkArt,{once:true});
  checkArt();
  if(!art.complete)for(const event of ['load','error']) art.addEventListener(event,checkArt,{once:true});
  const pins=[];
  function update(state) {
    if(!world || !state) return;
    last=state;
    const {width,height,cut,plan}=state;
    const narrow=matchMedia('(max-height:580px) and (orientation:landscape)').matches;
    above.setAttribute('aria-pressed',String(!cut && plan==='above'));
    const study=['wall','slab','lid'].includes(SpringPlaces.names[selected] || state.subject) && !cut;
    get('gesture').textContent=state.groundsKey ? 'Illustrated grounds' : !on(fill) ? 'Gaps show missing rock data' :
      study ? 'Stripes mark estimates' : 'Drag to rotate · Pinch to zoom';
    SpringPlaces.arrange(world,pins,state,{
      enabled:!state.groundsKey && on(labels),fill:on(fill),metric:units.textContent==='m',active:selected,
      top:(here.hidden?4:narrow?44:60)+(get('section-note').hidden?0:31),bottom:narrow?7:64,margin:narrow?112:6
    });
  }
  function clear() {
    selected=-1;
    here.hidden=true;
    pins.forEach(p=>p.classList.remove('active'));
  }
  function visit(i) {
    if(!world) return;
    selected=i;
    const key=SpringPlaces.names[i];
    const [name,detail,,speaker,copy]=SpringPlaces.spots[key];
    here.dataset.place=key;
    if(note.open) {
      opening=world.canvas;
      note.close();
    }
    if(['east','entry','lip'].includes(key) && !on(fill)) fill.click();
    pins.forEach((p,j)=>p.classList.toggle('active',j===i));
    get('subject').textContent=key==='grate'?'About the grate':key==='lid'?'A separate line':name;
    get('speaker').textContent=speaker;
    get('line').textContent=copy;
    here.hidden=false;
    get('detail').open=false;
    get('detail').querySelector('summary').setAttribute('aria-label',get('subject').textContent+'. '+detail+'. Read the field note');
    SpringPlaces.visit(world,key);
    world.draw();
    world.canvas.focus({preventScroll:true});
  }
  function show() {
    SpringPlaces.names.forEach((key,i)=>{
      const [name,detail]=SpringPlaces.spots[key];
      const pin=document.createElement('button'), b=document.createElement('button');
      const sub=document.createElement('span');
      b.textContent=name;
      pin.textContent=key==='ledge'?'V tip':name;
      pin.dataset.place=b.dataset.place=key;
      pin.setAttribute('aria-label','Look at '+pin.textContent+(key==='grate'?'. Cave closed to entry.':''));
      sub.textContent=detail;
      b.append(sub);
      get('spots').append(b);
      get('pins').append(pin);
      pins.push(pin);
      pin.onclick=b.onclick=()=>visit(i);
    });
    get('previous-stop').onclick=()=>visit((selected+pins.length-1)%pins.length);
    get('next-stop').onclick=()=>visit((selected+1)%pins.length);
    get('dismiss').onclick=()=>{clear();world.draw();world.canvas.focus({preventScroll:true});};
    if(get('grounds-guide'))get('grounds-guide').onclick=()=>{
      if(!world?.grounds)return;
      clear();
      opening=world.canvas;
      note.close();
      world.grounds();
    };
    labels.onclick=()=>{
      labels.setAttribute('aria-pressed',String(!on(labels)));
      if(world.groundsKey)world.draw();
      else update(last);
    };
    units.onclick=()=>{
      const metric=units.textContent==='ft';
      units.textContent=metric?'m':'ft';
      units.setAttribute('aria-label',metric?'Switch depth units to feet':'Switch depth units to metres');
      world.draw();
    };
    fill.onclick=()=>{
      fill.setAttribute('aria-pressed',String(!on(fill)));
      world.layers();
    };
    cut.onclick=()=>world.section(!world.cut);
    reset.onclick=()=>{
      clear();
      labels.setAttribute('aria-pressed','true');
      world.home();
    };
    above.onclick=()=>{
      clear();
      world.section(false);
      world.above();
    };
    const moves={left:[-.26],right:[.26],up:[0,-.22],down:[0,.22],in:[0,0,.78],out:[0,0,1/.78]};
    Object.entries(moves).forEach(([id,args])=>get(id).onclick=()=>world.move(...args));
    world.canvas.addEventListener('keydown',e=>{if(e.key==='Home') clear();},{capture:true});
    for(const id of ['floor','surface','focus']) get(id).addEventListener(id==='focus'?'input':'click',clear,{capture:true});
    message.hidden=true;
    zoom.hidden=tools.hidden=false;
    units.disabled=reset.disabled=above.disabled=cut.disabled=guide.disabled=labels.disabled=false;
    world.resize();
    world.draw();
  }
  async function start() {
    if (!window.THREE || !window.BlueHole || !window.buildBasin ||
        !window.SpringGround || !window.createSpringLandscape ||
        !window.SpringScene || !window.SpringAtlas || !window.SpringPlaces)
      return fail('The 3D viewer couldn’t load. Reload to try again.');
    let timer;
    try {
      await Promise.race([import('../vendor/OrbitControls.js'),new Promise((_,reject) => {
        timer = setTimeout(reject,30000);
      })]);
    } catch { return fail('Rotation controls couldn’t load. Reload to try again.'); }
    finally { clearTimeout(timer); }
    try {
      world=await SpringScene.preview(get,update,()=>fail('3D graphics stopped. Reload to try again.'),
        ()=>SpringPlaces.names[selected]);
      show();
    } catch { fail('The model or 3D graphics couldn’t load. Reload to try again.'); }
  }
  start();
})();

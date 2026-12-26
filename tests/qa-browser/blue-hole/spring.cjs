// BH-008, BH-012–024. Run against a freshly staged Blue Hole sister site.
// All links, names, photos and delayed writes in this file are synthetic.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const host=new URL(process.argv[2]);
const captures=process.env.CAPTURES;
const portable=host.protocol==='file:';
const publicRead=host.origin==='https://xasmodeanx.github.io' && host.pathname==='/diveplanner-blueholenm/';
assert((['127.0.0.1','localhost'].includes(host.hostname) && host.protocol==='http:')||publicRead||portable);
const errors=[], escapes=[];
const frame=(p,id)=>p.locator('#'+id), click=(p,id)=>frame(p,id).click();
const see=async(p,id)=>frame(p,id).waitFor({state:'visible'});
const visible=(p,id)=>frame(p,id).isVisible();
const read=(p,id)=>frame(p,id).innerText();
const set=(p,id,value)=>frame(p,id).fill(value);
const attr=(p,id,k)=>frame(p,id).getAttribute(k);
const top=async(p,id)=>p.locator('[data-tab="'+id+'"]').first().click();
const grab=async(p,file)=>{
  if(!captures)return;
  await p.screenshot({path:join(captures,file+'.png')});
};
let browser;
async function context(width=390,height=844,reducedMotion='reduce'){
  return browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900,
    reducedMotion,locale:'en-US',timezoneId:'Pacific/Auckland',permissions:[]});
}
async function open(ctx, {href=host.href,block='',init,intercept,waitUntil='load',legacy=false}={}){
  const p=await ctx.newPage();
  if (portable) await ctx.setOffline(true);
  p.setDefaultTimeout(165000);
  p.on('pageerror',err=>errors.push(err.stack||String(err)));
  p.on('console',m=>{if(/THREE.WebGLProgram|shader error|Content Security Policy|Uncaught/i.test(m.text()))errors.push(m.text().slice(0,250));});
  await p.route('**/*',async r=>{
    const url=new URL(r.request().url());
    if (!['blob:','data:'].includes(url.protocol) &&
        (url.origin!==host.origin || !url.pathname.startsWith(host.pathname) || /invite=|PrivateTank|buddy;/.test(url.href))) {
      escapes.push(url.origin+url.pathname);return r.abort();
    }
    if(intercept && await intercept(url,r))return;
    if (block && (typeof block==='string'?url.pathname.endsWith('/'+block):block(url,r))) return r.abort();
    return r.continue();
  });
  if(init)await p.addInitScript(init);
  await p.goto(href,{waitUntil});
  if (portable) assert.equal(await p.locator('html').getAttribute('data-portable'),'true');
  if(!legacy)await p.waitForSelector('body.interactive',{state:'attached'});
  return p;
}
async function settings(p) {await p.locator('#settings > summary').click();}
async function pro(p) {
  await settings(p);await click(p,'pro');
  await see(p,'date');
  assert.equal(await attr(p,'pro','aria-pressed'),'true');
}
async function gear(p) {
  if(await p.isVisible('#tank-notes > summary') && !await p.locator('.tank-row').first().isVisible())
    await p.click('#tank-notes > summary');
  const row=p.locator('.tank-row').first(), g=key=>row.locator('[data-gear="'+key+'"]');
  await row.locator('input').first().fill('PrivateTank');
  await g('kind').selectOption('AL80');
  await g('unit').selectOption('psi');
  await g('start').fill('3000');
  await g('basis').selectOption('SAC · psi/min');
  await g('amount').fill('15');
  assert.match(await read(p,'gas-check'),/surface pressure/);
  await g('reference').selectOption('1.01325');
  assert.match(await read(p,'gas-check'),/Estimated pressures at the planned times/);
  assert.equal(await visible(p,'editor-error'),false);
  assert.match(await read(p,'divers-caption'),/0\.85 bar absolute.+85%/);
}
async function meeting(p,place='Blue Hole Center',welcome=false) {
  await set(p,'date','2027-03-27');await set(p,'time','08:30');await set(p,'meet',place);
  if (welcome) {
    await click(p,'personalize');await set(p,'host','Synthetic Guide');await set(p,'message','See you at the center.');
  }
  await click(p,'step-next');
  assert.equal(await read(p,'step-title'),'Route');
  await click(p,'step-next');
  assert.match(await read(p,'step-title'),/Proposed dive/);
}
async function writer(ctx,who,init) {
  const p=await open(ctx,{block:'three.min.js',init});
  await click(p,'visit');await pro(p);
  await meeting(p,who);
  await gear(p);await click(p,'step-next');await click(p,'step-next');
  await click(p,'send-proof');
  return p;
}
function delay() {
  window.writes=[];
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
    writeText(text){return new Promise((resolve,reject)=>writes.push({text,resolve,reject}));}
  }});
}
async function copy(p,index=0) {
  await click(p,'copyLink');
  await p.waitForFunction(i=>window.writes?.length===i+1,index);
  return p.evaluate(i=>writes[i].text,index);
}
async function deliver(p,i,ok) {
  await p.evaluate(([i,ok])=>ok?writes[i].resolve():writes[i].reject(Error('interrupted')),[i,ok]);
  await p.waitForFunction(()=>!document.querySelector('#copyLink').disabled);
}
async function receive(p,link,keep=false){
  let prompted=0;
  const decision=async d=>{prompted++;if(keep)await d.dismiss();else await d.accept();};
  p.on('dialog',decision);
  await p.evaluate(hash=>new Promise(resolve=>{
    addEventListener('hashchange',()=>resolve(),{once:true});location.hash=hash;
  }),new URL(link).hash);
  p.off('dialog',decision);
  return prompted;
}
async function decoded(p,canvas) {
  return p.locator(canvas).first().evaluate(c=>jsQR(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data);
}
async function isolated(p){
  assert.equal(await attr(p,'pro','aria-pressed'),'false');
  for(const id of ['cards','proof','modal','manual','pre-dive','copy-state','compose-state','qr-preview','swim-map'])
    assert(!await visible(p,id),id);
  for(const id of ['date','time','host','meet','url','first-name','member','message','professional','mail'])
    assert.equal(await frame(p,id).inputValue(),'',id);
  assert(!await frame(p,'add-leader').isChecked());
  assert.equal(await p.locator('.tank-row input').first().inputValue(),'');
  assert(!await p.evaluate(()=>[...document.querySelectorAll('input,textarea')].some(x=>x.value.includes('PrivateTank'))));
  assert(!await p.evaluate(()=>/Earlier link|Earlier copy|PrivateTank/.test(document.body.textContent)));
  for(const id of ['gas-check','divers-caption','cue-lines','brief-source','copy-state','compose-state'])
    assert.equal(await frame(p,id).textContent(),'',id);
}
async function invitations(){
  const ctx=await context(),missing='three.min.js';
  try {
    const p=await open(ctx,{block:missing,init:delay});
    await see(p,'welcome');
    assert.equal(await decoded(p,'#site-qr canvas'),'site;81880');
    await click(p,'site-qr');
    assert.equal(await decoded(p,'#content canvas'),'site;81880');
    await click(p,'close');await click(p,'visit');
    assert.match(await read(p,'dossier'),/Example dive/iu);
    await click(p,'emergency-info');
    assert.match(await read(p,'content'),/1085 Blue Hole Rd/);
    assert.deepEqual(await p.locator('#content a[href^="tel:"]').evaluateAll(xs=>xs.map(x=>x.getAttribute('href'))),['tel:911','tel:+19196849111','tel:+15754723763']);
    await click(p,'close');await pro(p);
    await click(p,'step-next');
    assert(await visible(p,'editor-error'));
    await meeting(p,'Blue Hole Center',true);
    await click(p,'step-next');
    assert.match(await read(p,'editor-error'),/Choose a cylinder/);
    assert.doesNotMatch(await read(p,'gas-check'),/Juniper/);
    await gear(p);await click(p,'step-next');
    await click(p,'add-leader');
    for(const [id,value] of Object.entries({'first-name':'Test','last-name':'Buddy',member:'DEM0-501',mail:'test@example.org',professional:'123'})) await set(p,id,value);
    await click(p,'step-next');await see(p,'proof');await click(p,'send-proof');
    const linkA=await copy(p);
    assert.equal(new URL(linkA).search,'?edition='+await p.locator('html').getAttribute('data-edition'));
    assert.match(new URL(linkA).hash,/^#invite=bh1\./);
    assert.equal(await decoded(p,'#qr-preview canvas'),'buddy;DEM0-501;firstName:Test;lastName:Buddy;email:test@example.org;leaderNr:123');
    await deliver(p,0,false);
    assert.equal(await frame(p,'url').inputValue(),linkA);
    assert(await visible(p,'manual'));
    await click(p,'editInvite');
    for(let i=0;i<3;i++)await click(p,'step-back');
    await set(p,'meet','Meet at the Colorado Springs shop');
    assert(!await frame(p,'add-leader').isChecked());
    assert(!await frame(p,'personalize').isChecked());
    await click(p,'personalize');await click(p,'step-next');
    assert.match(await read(p,'editor-error'),/meeting changed/i);
    await click(p,'personalize');
    for(let i=0;i<4;i++)await click(p,'step-next');
    await see(p,'proof');
    await click(p,'send-proof');
    const linkB=await copy(p,1);
    assert.notEqual(linkA,linkB);
    const bytes=Buffer.from(new URL(linkB).hash.split('.')[1],'base64url').toString('utf8');
    assert.match(bytes,/santa-rosa-nm\/blue-hole/);
    assert.doesNotMatch(bytes,/PrivateTank|test@example.org|DEM0|center\.|Synthetic Guide/);
    assert.match(bytes,/Colorado Springs shop/);
    const guest=await context(360,740);
    try {
      const q=await open(guest,{href:linkB,block:missing});
      assert.equal(new URL(q.url()).hash,'');
      await see(q,'arrival');
      assert.match(await read(q,'arrival'),/8:30 AM MT/);
      assert.match(await read(q,'arrival'),/Colorado Springs shop/);
      assert.match(decodeURIComponent(await attr(q,'meet-pin','href')),/1085 Blue Hole Rd/);
      await grab(q,'guest-welcome');
      await click(q,'visit');
      assert.doesNotMatch(await read(q,'dossier'),/PrivateTank|DEM0|Guest preview/);
      assert.match(await read(q,'dossier'),/Colorado Springs shop/);
      await click(q,'guest-units');assert.match(await read(q,'itinerary'),/ bar/);
      await grab(q,'guest-plan');
      await pro(q);await top(q,'brief');await click(q,'pre-dive');
      assert.match(await read(q,'cue-source'),/shop/);
      await click(q,'cue-next');
      await receive(q,linkA);
      await see(q,'arrival');await isolated(q);
      assert.match(await read(q,'arrival'),/Test Buddy/);
      await click(q,'visit');await click(q,'codes');await q.getByRole('button',{name:'Dive buddy',exact:true}).click();
      assert.match(await read(q,'content'),/Test Buddy/);
      await click(q,'close');
      for (const hash of ['#invite=1.WRONG.1','#invite=bh1.invalid.wrong',new URL(linkB).hash.slice(0,-3)]) {
        await receive(q,new URL(hash,host));
        await see(q,'link-error');
        assert.match(await read(q,'link-error'),/example/i);
        assert(!await visible(q,'arrival'));await isolated(q);
        assert.doesNotMatch(await q.innerText('body'),/See you at the center|Test Buddy/);
        await click(q,'visit');assert.match(await read(q,'dossier'),/Example dive/i);
      }
      await q.reload(); await see(q,'welcome');
      assert(!await visible(q,'arrival'));assert(!await visible(q,'link-error'));
    } finally {await guest.close();}
    assert.equal(await receive(p,linkA,true),1);
    assert.equal(await frame(p,'meet').inputValue(),'Meet at the Colorado Springs shop');
    assert.equal(await receive(p,linkA),1);
    await see(p,'arrival');await isolated(p);
    await deliver(p,1,true);
    await isolated(p);
    await click(p,'visit');await pro(p);
    assert(!await visible(p,'copy-state'));
    console.log('BH-012, BH-015–017 · proposal, QR, meeting change, interruption and isolated guests');
    return {linkA,linkB};
  } finally {await ctx.close();}
}
async function concurrency({linkB}) {
  const ctx=await context(1120,780);
  try {
    const a=await writer(ctx,'First synthetic group',delay);
    const b=await writer(ctx,'Second synthetic group',delay);
    const first=await copy(a);
    await click(b,'copyLink');
    await b.waitForFunction(()=>document.querySelector('#copy-state').textContent.includes('Another copy'));
    assert.equal(await b.evaluate(()=>writes.length),0);
    await deliver(a,0,true);
    const second=await copy(b);
    assert.notEqual(first,second);
    await receive(b,linkB);
    await deliver(b,0,false);await isolated(b);
    assert.match(await read(a,'copy-state'),/Link copied/);
    console.log('BH-016 · two tabs, one delayed writer and an arrival before rejection');
  } finally {await ctx.close();}
}
async function pendingVisit({linkB}) {
  const ctx=await context(390,810);
  try {
    for(const result of [true,false]) {
      const p=await writer(ctx,'Initial group',delay);
      const first=await copy(p);
      await receive(p,linkB);await isolated(p);
      await click(p,'visit');await pro(p);await meeting(p,'Replacement group');
      await gear(p);await click(p,'step-next');await click(p,'step-next');await click(p,'send-proof');
      assert(!await frame(p,'copyLink').isDisabled());
      await click(p,'copyLink');
      await p.waitForFunction(()=>document.querySelector('#copy-state').textContent.includes('Another'));
      assert.equal(await p.evaluate(()=>writes.length),1);
      await deliver(p,0,result);
      await p.waitForFunction(async()=>!(await navigator.locks.query()).held.some(x=>x.name==='juniper-copy'));
      assert.doesNotMatch(await read(p,'copy-state'),/copied|failed|Earlier/i);
      const second=await copy(p,1);
      assert.notEqual(second,first);
      assert.match(Buffer.from(new URL(second).hash.split('.')[1],'base64url').toString(),/Replacement group/);
      await deliver(p,1,true);
      assert.match(await read(p,'copy-state'),/Link copied/);
      await p.close();
    }
    console.log('BH-016 · visitors retire feedback, unfinished operations retain exclusion');
  } finally {await ctx.close();}
}

// Start with a real link from the staged writer. Remove individual optional
// resources in clean profiles and then replace a private organizer session.
async function missingExtras({linkB}){
  for(const absent of ['presenter','2d','roundRect']) {
    const ctx=await context(390,844);
    try {
      const block=url=>url.pathname.endsWith('/three.min.js') ||
        (absent==='presenter' && url.pathname.endsWith('/explore/presenter.js'));
      const init=absent==='2d' ? function(){
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(name,...args){
          if(name==='2d') return null;
          return get.call(this,name,...args);
        };
      } : absent==='roundRect' ? function(){
        delete CanvasRenderingContext2D.prototype.roundRect;
      } : null;
      const p=await open(ctx,{href:linkB,block,init});
      assert.deepEqual(errors,[],'Opening a guest plan without '+absent);
      await see(p,'arrival');
      assert.equal(new URL(p.url()).hash,'');
      assert.match(await read(p,'arrival'),/Colorado Springs shop/);
      await click(p,'visit');await pro(p);
      if(absent==='presenter'){
        await top(p,'brief');assert(!await visible(p,'pre-dive'));
        assert.match(await read(p,'editor-error'),/Briefing cards could not load/);
      }else{
        await top(p,'tools');await click(p,'dive-replay');
        await see(p,'modal');
        assert.match(await read(p,'content'),/min/);
        assert.equal(await p.locator('#content .replay-map').isVisible(),absent==='roundRect');
        await click(p,'close');await top(p,'plan');
      }
      await p.evaluate(delay);
      await meeting(p,'Earlier test group',true);await gear(p);
      await click(p,'step-next');await click(p,'step-next');await click(p,'send-proof');
      const first=await copy(p);await deliver(p,0,false);
      assert.equal(await frame(p,'url').inputValue(),first);
      assert(await visible(p,'manual'));
      assert.equal(await receive(p,linkB),1);
      await see(p,'arrival');await isolated(p);
      assert.match(await read(p,'arrival'),/Colorado Springs shop/);
      assert.doesNotMatch(await p.innerText('body'),/Earlier test group|Synthetic Guide/);
      await click(p,'visit');await pro(p);
      await set(p,'meet','Prior draft');
      assert.equal(await receive(p,new URL('#invite=bh1.invalid.wrong',host)),1);
      await see(p,'link-error');await isolated(p);
      assert(!await visible(p,'arrival'));assert.match(await read(p,'link-error'),/example/i);
      assert.deepEqual(errors,[]);
      console.log('PASS guest and replacement without',absent);
    }finally{await ctx.close();}
  }
}

async function inBounds(p,selector,overlays=[]) {
  const result=await p.locator(selector).evaluate((e,list)=>{
    const r=e.getBoundingClientRect();
    const box={x:r.x,y:r.y,w:r.width,h:r.height};
    if (r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!r.width||!r.height) return box;
    for(const s of list) for(const b of document.querySelectorAll(s)) {
      const t=b.getBoundingClientRect();
      if (!t.width || !t.height || getComputedStyle(b).visibility==='hidden') continue;
      if(Math.min(r.right,t.right)-Math.max(r.left,t.left)>1 && Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)>1)
        return {...box,overlaps:s+'#'+b.id};
    }
  },overlays);
  assert.equal(result,undefined,selector+' '+JSON.stringify(result));
}
async function mapReady(p) {
  await p.waitForFunction(()=>document.body.classList.contains('ready'));
  await p.locator('#map canvas').waitFor({state:'attached'});
}
async function viewport(p,width,height){
  await p.setViewportSize({width,height});
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
}
async function noOverflow(p) {
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal page overflow');
}
async function exerciseMap(p) {
  await mapReady(p);
  await noOverflow(p);
  await click(p,'enter');
  await p.waitForSelector('#map canvas');
  await p.evaluate(()=>{window.startedMap=document.querySelector('#map canvas')});
  const width=p.viewportSize().width;
  await grab(p,width+'-explore');
  const closure=async()=>{
    await inBounds(p,'#cave-limit',['#stage button','#section-note','#focus-tools']);
    assert.match(await read(p,'cave-limit'),/Cave closed to entry/);
    assert.match(await p.locator('#map canvas').getAttribute('aria-label'),/Cave closed to entry/);
  };
  await closure();
  await click(p,'cut');
  await grab(p,width+'-section');
  await closure();
  assert.match(await read(p,'section-note'),/Cut crosses red frame/);
  await inBounds(p,'#section-note',['#stage button']);
  await click(p,'book');
  await p.locator('#stops button').filter({hasText:'Grate'}).click();
  assert.equal(await read(p,'place'),'Grate');
  assert.equal((await read(p,'step')).toLowerCase(),'cave closed to entry');
  await grab(p,width+'-boundary');
  await click(p,'reveal-layer');
  await grab(p,width+'-grate');
  await closure();
  await inBounds(p,'#section-note',['#stage button']);
  assert.match(await read(p,'section-note'),/View from open water/);
  const marker=p.locator('#pins [data-place=grate]');
  assert(await marker.isVisible(),'grate pin at '+width);
  assert.match(await marker.innerText(),/Grate · No entry/);
  await click(p,'layers');
  await frame(p,'fill').uncheck();
  await click(p,'map-tab');
  await frame(p,'labels').uncheck();
  await click(p,'close-options');
  await grab(p,width+'-strips');
  await closure();
  assert(!await marker.isVisible());
  await click(p,'measure');
  const instructions=await p.locator('#map canvas').getAttribute('aria-label');
  assert.match(instructions,/move the cursor/);
  assert.doesNotMatch(instructions,/arrows to turn/);
  assert.match(instructions,/Cave closed to entry/);
  assert.equal(await attr(p,'gauge','aria-live'),'polite');
  await grab(p,width+'-tape');
  assert(await visible(p,'gauge'));
  await closure();
  await click(p,'measure');
  await click(p,'overview');
  await noOverflow(p);
  assert(await p.evaluate(()=>document.querySelector('#map canvas')===window.startedMap));
}

async function cinema(p,{complete=true}={}) {
  const width=p.viewportSize().width;
  const inCinema=async(swimming=false)=>{
    await see(p,'cinema');
    const scene=p.locator('#vista canvas');
    assert.equal(await visible(p,'exit-swim'),swimming);
    assert.match(await scene.getAttribute('aria-label'),swimming?/Hold W to swim/:/adventure/);
    assert.equal(await scene.getAttribute('aria-describedby'),'cave-note');
    assert.match(await scene.getAttribute('aria-label'),/Cave closed to entry/);
    assert.doesNotMatch(await scene.getAttribute('aria-label'),/arrows to turn/);
    await inBounds(p,'#cave-note',['#audio-toggle','#instruments','#deck','#exit-swim','#pocket']);
    assert.match(await read(p,'cave-note'),/Cave closed to entry/);
    assert(await p.evaluate(()=>document.querySelector('#vista canvas')===window.startedMap));
    await noOverflow(p);
  };
  await click(p,'adventure-tab');
  const beats=['Gearing up','At the steps','On the surface','A clear day','Weightless','Buddy check',
    'Your reply','Red floats','White floats','The wall','Looking down','The floor',
    'Looking up','Back together','Back at the steps'];
  for (let i=0;i<(complete?beats.length:5);i++) {
    await inCinema();
    assert((await read(p,'dive-phase')).toLowerCase()===beats[i].toLowerCase(),await read(p,'dive-phase'));
    if(i===4)assert.match(await read(p,'speech'),/flying/);
    if(i===11)assert.match(await read(p,'speech'),/cave is closed to entry/);
    await inBounds(p,'#advance');
    if([0,1,2,3,4,5,6,8,9,11,12,13,14].includes(i)) await grab(p,width+'-scene-'+i);
    if(i===3){
      await click(p,'exit-beat');
      assert(!await visible(p,'cinema'));
      await click(p,'adventure-tab');
      await inCinema();
      assert((await read(p,'dive-phase')).toLowerCase()===beats[i].toLowerCase());
      await click(p,'prev-beat');
      assert((await read(p,'dive-phase')).toLowerCase()===beats[i-1].toLowerCase());
      await click(p,'advance');
    }
    await click(p,'advance');
  }
  if(!complete)await click(p,'exit-beat');
  assert(!await visible(p,'cinema'));
  await click(p,'dive');
  await inCinema(true);
  await see(p,'view-depth');
  await p.waitForFunction(()=>document.querySelector('#view-depth').textContent.length>1);
  await grab(p,width+'-swim');
  const depth0=await read(p,'view-depth');
  await swimMenu(p);
  await p.waitForFunction(v=>document.querySelector('#view-depth').textContent!==v,depth0);
  await inCinema(true);
  await grab(p,width+'-swim-next');
  await click(p,'exit-swim');
  assert(!await visible(p,'cinema'));
  assert.match(await p.locator('#map canvas').getAttribute('aria-label'),/arrows to turn/);
  assert.equal(await attr(p,'gauge','aria-live'),'off');
  assert(await p.evaluate(()=>document.querySelector('#map canvas')===window.startedMap));
}
async function trySite(w=390,h=844){
  const ctx=await context(w,h);
  const p=await open(ctx);
  try{
    await grab(p,w+'-welcome');
    await exerciseMap(p);
    console.log('PASS one map, grate, measure',w,h);
    await cinema(p,{complete:w===390});
    console.log('PASS Adventure, free swim, retained closure and scene',w,h);
  } catch(err) {
    await grab(p,w+'-problem').catch(()=>{});
    console.log(await p.evaluate(()=>[document.body.className,document.querySelector('#scene-status')?.innerText,document.querySelector('dialog[open]')?.id,document.activeElement?.id]).catch(()=>null));
    throw err;
  } finally{await ctx.close();}
}
async function localCopy(){
  assert(portable);
  const ctx=await context();
  try {
    const p=await open(ctx);
    await mapReady(p);
    await click(p,'visit');
    await pro(p);
    await meeting(p);
    await gear(p);await click(p,'step-next');await click(p,'step-next');
    assert.equal(await read(p,'send-proof'),'Summary');
    await click(p,'send-proof');
    assert.match(await read(p,'modal'),/Guest summary/);
    assert(!await visible(p,'copyLink'));
    assert(!await visible(p,'manual'));
    assert.match(await read(p,'copyAdvice'),/Only the web version/);
    await grab(p,'offline-review');
    console.log('PASS offline visitor and meeting, local exercise and no broken outbound invitation');
  } finally {await ctx.close();}
}
async function newPlaces(w=390,h=844) {
  const ctx=await context(w,h);
  const p=await open(ctx);
  const canvas=p.locator('#map canvas');
  const cutDescription=async(text)=>{
    await see(p,'section-note');
    await inBounds(p,'#section-note',['#cave-limit','#stage button:not(#pins button)']);
    assert.match(await read(p,'section-note'),text);
    assert.equal(await canvas.getAttribute('aria-describedby'),'gauge cave-limit section-note');
  };
  try {
    await mapReady(p);
    await click(p,'enter');
    const initial=await canvas.elementHandle();
    for (const [key,name,caption,aria] of [
      ['wall','Far wall',/see the far wall/,/hides the far wall/],
      ['lid','Round lid',/see the lid/,/hides the round lid/],
      ['slab','Rock by the line',/see the marked rock/,/hides the marked rock/],
      ['line','Descent line',/see the whole line/,/hides the buoy/]
    ]) {
      await click(p,'overview');
      await click(p,'book');
      await p.locator('#stops button').filter({hasText:name}).click();
      assert.equal(await read(p,'place'),name);
      await click(p,'reveal-layer');
      const pin='#pins [data-place='+key+']';
      await grab(p,w+'-'+key);
      assert.equal(await attr(p,'cut','aria-pressed'),'false');
      assert.equal(await canvas.getAttribute('aria-describedby'),'gauge cave-limit');
      assert(await p.locator(pin).isVisible(),key+' pin at '+w);
      await inBounds(p,pin,['#scene-notes span','#north','#closer','#farther','#overview','#angle','#cut','#layers']);
      assert.equal(await p.locator('#pins button:visible').count(),1);
      if(w<900) {
        const cdp=await ctx.newCDPSession(p);
        const b=await canvas.boundingBox();
        const before=await canvas.screenshot();
        for (const [type,distance] of [['touchStart',.09],['touchMove',.13],['touchMove',.16],['touchEnd',0]]) {
          const touchPoints=distance?[0,1].map(id=>({
            id,x:b.x+b.width*(.50+distance*(id*2-1)),y:b.y+b.height*.48
          })):[];
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
        }
        await cdp.detach();
        assert(!before.equals(await canvas.screenshot()),'pinch changes the scene');
      } else await click(p,'closer');
      assert(await p.locator(pin).evaluate(x=>x.classList.contains('active')));
      await canvas.press('ArrowLeft');
      await click(p,'cut');
      await grab(p,w+'-'+key+'-cut');
      await cutDescription(caption);
      assert.match(await canvas.getAttribute('aria-label'),aria);
      assert(!await p.locator(pin).isVisible());
      await click(p,'surface');
      await cutDescription(/Cut crosses red frame/);
      assert.equal(await p.locator('#pins button.active').count(),0);
      await canvas.press('Home');
      assert.equal(await attr(p,'cut','aria-pressed'),'false');
      assert.equal(await canvas.getAttribute('aria-describedby'),'gauge cave-limit');
      assert(!await visible(p,'section-note'));
      assert.equal(await p.locator('#pins button.active').count(),0);
      assert(await initial.evaluate(x=>x===document.querySelector('#map canvas')));
      await noOverflow(p);
    }
    console.log('PASS wall, slab, descent line, recentering and accessible cues',w,h);
  } catch (e) {
    const state=await p.evaluate(()=>Array.from(document.querySelectorAll(
      '#stage,#scene-notes,#focus-tools,#pins button.active,#map canvas,#stage #north'
    )).map(x=>[x.id||x.dataset.place||x.tagName,x.hidden,
      ...['left','top','width','height'].map(k=>Math.round(x.getBoundingClientRect()[k]))]));
    console.log(state);await grab(p,w+'-place-issue');
    throw e;
  } finally {await ctx.close();}
}

// A real organizer link can arrive when old HTML is cached or the
// landscape script is still in flight. Strip the fragment in the app.
async function updatedVisit({linkA,linkB}){
  assert(!publicRead && !portable);
  for(const prior of [process.env.PRIOR_EDITION,process.env.PREVIOUS_HTML].filter(Boolean)){
    const ctx=await context(360,740);
    try {
      let old=true;
      const p=await open(ctx,{href:linkB,block:'three.min.js',
        intercept:async(url,r)=>{
          if(old && r.request().isNavigationRequest()) {
            old=false;
            await r.fulfill({path:prior,contentType:'text/html; charset=utf-8'});
            return true;
          }
        },legacy:true});
      const again=p.locator('#message a');
      await again.waitFor();
      const retry=new URL(await again.getAttribute('href'),linkB);
      assert.notEqual(retry.search,new URL(linkB).search);
      assert.equal(retry.hash,new URL(linkB).hash);
      assert.equal(retry.origin,host.origin);
      await again.click();await see(p,'arrival');
      assert.match(await read(p,'arrival'),/Colorado Springs shop/);
      await isolated(p);assert.equal(new URL(p.url()).hash,'');
    }finally{await ctx.close();}
  }
  const ctx=await context(390,844);
  let release;
  const hold=new Promise(resolve=>{release=resolve;});
  let request=0;
  try{
    const p=await open(ctx,{href:linkA,waitUntil:'commit',block:'three.min.js',
      intercept:async(url,r)=>{
        if(!url.pathname.endsWith('/explore/ground.js'))return;
        request++;
        await hold;await r.continue();return true;
      }});
    await see(p,'arrival');
    assert.match(await read(p,'arrival'),/Test Buddy/);
    await click(p,'visit');
    assert.match(await read(p,'dossier'),/Test Buddy/);
    assert.equal(await p.locator('#map canvas').count(),0);
    assert.equal(request,1);
    const latest=async(a,b,expression)=>{
      await p.evaluate(pair=>new Promise(resolve=>{
        let n=0;
        const done=()=>{
          if(++n===2){removeEventListener('hashchange',done);resolve();}
        };
        addEventListener('hashchange',done);
        for(const hash of pair) location.hash=hash;
      }),[a,b].map(s=>new URL(s).hash));
      await see(p,'arrival');
      assert.match(await read(p,'arrival'),expression);
      assert.equal(new URL(p.url()).hash,'');
      await isolated(p);
    };
    await latest(linkA,linkB,/Colorado Springs shop/);
    release();await p.waitForLoadState('load');
    await see(p,'arrival');assert.match(await read(p,'arrival'),/Colorado Springs shop/);
    await latest(linkB,linkA,/Test Buddy/);
    await p.goBack();await see(p,'arrival');
    assert.match(await read(p,'arrival'),/Colorado Springs shop/);
    await isolated(p);
    await p.goForward();
    assert(!await visible(p,'arrival'));
    assert(!await visible(p,'link-error'));
    await isolated(p);
    console.log('PASS delayed land, successive fragments, Back and Forward. Earlier pages tested:',
      [process.env.PRIOR_EDITION,process.env.PREVIOUS_HTML].filter(Boolean).length);
  }finally{release();await ctx.close();}
}

async function withdrawSharing({linkB}){
  const ctx=await context(390,844);
  try{
    for(const change of ['buddy','meeting']) {
      const p=await open(ctx,{block:'three.min.js',init:delay});
      await click(p,'visit');await pro(p);
      await meeting(p,'A test group');
      await gear(p);await click(p,'step-next');
      await click(p,'add-leader');
      for(const [id,value] of Object.entries({'first-name':'Sample','last-name':'Buddy',member:'ID01-001',mail:'before@example.org',professional:'101'}))
        await set(p,id,value);
      await click(p,'step-next');await click(p,'send-proof');
      assert.match(await decoded(p,'#qr-preview canvas'),/before@example.org/);
      await click(p,'editInvite');
      if(change==='meeting'){
        for(let i=0;i<3;i++)await click(p,'step-back');
        await set(p,'meet','A different meeting');
      }else await click(p,'add-leader');
      assert(!await frame(p,'add-leader').isChecked());
      await settings(p);await click(p,'pro');
      assert.equal(await attr(p,'pro','aria-pressed'),'false');
      assert(!await visible(p,'received'));
      assert(!await visible(p,'proof'));
      assert.equal(await frame(p,'url').inputValue(),'');
      assert.equal(await p.locator('#qr-preview canvas').count(),0);
      assert.doesNotMatch(await p.locator('body').textContent(),/before@example\.org|ID01-001|Sample Buddy/);
      await click(p,'codes');
      assert.equal(await p.getByRole('button',{name:'Dive buddy',exact:true}).count(),0);
      await click(p,'close');
      assert.equal(await frame(p,'mail').inputValue(),'before@example.org','private draft remains editable');
      assert.equal(await receive(p,linkB),1);
      await isolated(p);
      await p.close();
    }
    console.log('PASS withdrawn consent retires the local copy without erasing the editor');
  }finally{await ctx.close();}
}

async function restoredVisits({linkA,linkB}){
  assert(!publicRead && !portable && ['127.0.0.1','localhost'].includes(host.hostname));
  const marker=new URL('vendor/three-LICENSE.txt',host).href;
  const ctx=await context();
  const p=await ctx.newPage();
  p.setDefaultTimeout(90000);
  p.on('pageerror',err=>errors.push(err.stack||String(err)));
  // Interception would affect cache eligibility. Observe the local build
  // without routing or changing its history. Avoid opening the GPU in
  // this check of the text-only path.
  p.on('request',r=>{
    const u=new URL(r.url());
    if(!['blob:','data:'].includes(u.protocol) && (u.origin!==host.origin ||
        !u.pathname.startsWith(host.pathname)||/invite=|PrivateTank|buddy;/.test(u.href))) escapes.push(u.origin+u.pathname);
  });
  await p.addInitScript(delay);
  await p.addInitScript(()=>{
    window.restorations=[];
    addEventListener('pageshow',e=>restorations.push(e.persisted));
    const real=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return /webgl/i.test(type)?null:real.call(this,type,...args);
    };
  });
  const restored=async(steps)=>{
    await p.evaluate(n=>{history.go(n);},steps);
    await p.waitForFunction(()=>window.restorations?.at(-1)===true &&
        document.querySelector('#welcome')?.open && document.querySelector('#pro')?.getAttribute('aria-pressed')==='false');
    assert.deepEqual(await p.evaluate(()=>restorations),[false,true]);
    assert.equal(new URL(p.url()).hash,'');
    assert(!await visible(p,'arrival'));
    assert.doesNotMatch(await read(p,'welcome'),/Test Buddy|PrivateTank|Colorado Springs shop|DEM0-501/);
    await isolated(p);
  };
  async function leave(confirm) {
    const dialog=p.waitForEvent('dialog');
    await p.evaluate(url=>{setTimeout(()=>location.assign(url),0);},marker);
    const d=await dialog;assert.equal(d.type(),'beforeunload');
    if(confirm){await d.accept();await p.waitForURL(marker);}
    else await d.dismiss();
  }
  try{
    await p.goto(linkA);
    await see(p,'arrival');assert.match(await read(p,'arrival'),/Test Buddy/);
    await click(p,'visit');await pro(p);await meeting(p,'Practice group');
    await gear(p);await click(p,'step-next');await click(p,'step-next');
    await click(p,'send-proof');
    await leave(false);
    assert.equal(await frame(p,'meet').inputValue(),'Practice group');
    assert.equal(await p.locator('.tank-row input').first().inputValue(),'PrivateTank');
    assert(await visible(p,'proof'));
    await leave(true);
    await p.goto(linkB);await see(p,'arrival');
    assert.match(await read(p,'arrival'),/Colorado Springs shop/);
    await isolated(p);await click(p,'visit');
    await restored(-2);
    await restored(2);
    console.log('PASS BH-016 · complete links, canceled and confirmed navigation, two persisted restorations');
  }finally{await ctx.close();}
}

async function metricPressure(){
  const ctx=await context();
  try{
    const p=await open(ctx,{block:'three.min.js'});
    await click(p,'visit');
    await pro(p);await meeting(p);
    assert.equal(await frame(p,'start').inputValue(),'3000');
    await frame(p,'units').selectOption('SI');
    const shown=await frame(p,'start').inputValue();
    assert.equal(shown,'206.8427188');
    const row=p.locator('.tank-row').first(),g=key=>row.locator('[data-gear="'+key+'"]');
    await g('kind').selectOption('AL80');
    await g('unit').selectOption('bar');
    await g('basis').selectOption('RMV · L/min');
    await g('amount').fill('18');
    await g('start').fill('206.8427187');
    assert.match(await read(p,'gas-check'),/below the planned start/);
    await g('start').fill('206.8427189');
    assert.match(await read(p,'gas-check'),/3000 psi.*206\.8427188 bar/);
    await g('start').fill(shown);
    const estimates=await read(p,'gas-check');
    assert.match(estimates,/Estimated pressures.+/s);
    assert.match(estimates,/Turn [\d.]+ bar.+Surface [\d.]+ bar/);
    assert.match(await read(p,'divers-caption'),/turning halfway.*travel and stop/);
    await click(p,'team-replay');
    await p.locator('#gas-scenario > summary').click();
    await see(p,'case-when');
    assert.equal(await frame(p,'case-when').inputValue(),'3');
    assert.equal(await p.locator('#case-when option:checked').innerText(),'8:30 · Swim back');
    await set(p,'case-delay','1');
    await grab(p,'metric-team');
    await click(p,'close');
    assert.equal(await read(p,'gas-check'),estimates);
    await click(p,'step-next');await click(p,'step-next');
    await see(p,'proof');await click(p,'send-proof');
    await grab(p,'metric-guest');
    assert.doesNotMatch(await read(p,'content'),/AL80|18 L\/min/);
    console.log('PASS BH-017 · metric conversion, both pressure boundaries, 8:30 team turn, isolated delay');
  }finally{await ctx.close();}
}

async function recoverScene({linkB}){
  assert(!portable && !publicRead);
  const ctx=await context(390,844);
  let blocked=0;
  try {
    const p=await open(ctx,{href:linkB,intercept:async(u,r)=>{
      if(!u.pathname.endsWith('/explore/model.js'))return;
      if(++blocked===1){await r.abort();return true;}
    }});
    const inspect=async tag=>{
      await grab(p,'recover-'+tag);
      console.log('scene',tag,await p.evaluate(()=>[
        document.body.dataset.mode,document.body.className,document.querySelector('#scene-status').textContent,
        document.querySelector('#map canvas')!==null,document.querySelector('#retry-graphics').hidden
      ]));
    };
    await see(p,'arrival');await isolated(p);
    assert.match(await read(p,'arrival'),/Colorado Springs shop/);
    await click(p,'enter');
    await inspect('missing');
    await see(p,'retry-graphics');
    assert.equal(blocked,1);
    assert.equal(await p.locator('#map canvas').count(),0);
    for(const width of [320,390]) {
      await p.setViewportSize({width,height:width===320?640:844});
      const v=await frame(p,'viewer').boundingBox(), retry=await frame(p,'retry-graphics').boundingBox();
      assert(retry.y>=v.y && retry.y+retry.height<=v.y+v.height+.5,'Clipped retry');
      for(const [list,name] of [['stops','Stair landing'],['stops','The V'],['subjects','What is a cenote?']]) {
        const target=p.locator('#'+list+' button').filter({hasText:name}).first();
        assert(await target.isVisible(),name+' without graphics');
        await target.click();
        await see(p,'story');
        assert.equal(await read(p,'place'),name);
        await click(p,'back');
        assert(await target.isVisible());
      }
      await p.evaluate(()=>window.scrollTo(0,0));
      await grab(p,'recover-guide-'+width);
    }
    await click(p,'retry-graphics');
    await mapReady(p);
    assert.equal(blocked,2);
    await click(p,'layers');await frame(p,'fill').uncheck();await click(p,'close-options');
    await click(p,'book');
    await p.locator('#stops button').filter({hasText:'Far wall'}).click();
    await click(p,'reveal-layer');
    await click(p,'measure');
    assert.equal(await attr(p,'measure','aria-pressed'),'true');
    await inspect('measuring');
    await p.locator('#map canvas').evaluate(canvas=>{
      const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      gl.getExtension('WEBGL_lose_context').loseContext();
    });
    await see(p,'retry-graphics');
    await inspect('lost');
    assert(await visible(p,'status'));
    assert.match(await read(p,'status'),/Retry from Explore/);
    assert.equal(await p.locator('#map canvas').count(),0);
    assert.equal(await p.locator('#stage.measuring').count(),0);
    for(const id of ['measure','spans','restart-measure','reveal-layer'])assert(!await visible(p,id),id);
    await click(p,'retry-graphics');await mapReady(p);await see(p,'measure');
    await inspect('restored');
    assert(!await visible(p,'status'));
    assert.doesNotMatch(await read(p,'status'),/Retry from Explore/);
    assert.equal(await p.locator('#map canvas').count(),1);
    assert.equal(await attr(p,'measure','aria-pressed'),'false');
    assert(!await frame(p,'fill').isChecked());
    await click(p,'book');
    assert.equal(await read(p,'place'),'Far wall');
    await click(p,'reveal-layer');
    assert(await p.locator('#pins [data-place=wall]').isVisible());
    await click(p,'overview');await click(p,'book');
    await p.locator('#subjects button').filter({hasText:'What is a cenote?'}).click();
    await click(p,'reveal-layer');
    assert.equal(await attr(p,'cut','aria-pressed'),'true');
    assert.equal(await read(p,'angle'),'Above');
    assert.match(await read(p,'section-note'),/Cut crosses red frame/);
    await inspect('section');
    await top(p,'dossier');
    assert.match(await read(p,'dossier'),/Colorado Springs shop/);
    assert.equal(await attr(p,'pro','aria-pressed'),'false');
    console.log('PASS BH-008, 012, 014, 016 · retry missing scene, context loss during measurement, retained visit and action, geology section');
  }finally{await ctx.close();}
}

async function photoLifetime({linkA,linkB}){
  const ctx=await context();
  try {
    const p=await open(ctx,{href:linkA,block:'three.min.js',init:()=>{
      const read=window.createImageBitmap.bind(window);
      window.createImageBitmap=async(...args)=>{
        if(window.holdBitmap)await new Promise(done=>{window.releaseBitmap=done;});
        return read(...args);
      };
    }});
    await see(p,'arrival');
    await click(p,'visit');await click(p,'codes');
    await p.getByRole('button',{name:'Dive buddy',exact:true}).click();
    const content=p.locator('#content canvas').first();
    const buddy=await content.evaluate(c=>c.toDataURL().split(',')[1]);
    const file={name:'sample.png',mimeType:'image/png',buffer:Buffer.from(buddy,'base64')};
    await click(p,'close');
    await pro(p);await meeting(p,'Demo group');await gear(p);await click(p,'step-next');
    await click(p,'add-leader');
    await frame(p,'buddy-photo').setInputFiles(file);
    await p.waitForFunction(()=>document.querySelector('#scan-status').textContent.startsWith('QR codes match'));
    assert.equal(await frame(p,'member').inputValue(),'DEM0-501');
    assert.equal(await frame(p,'first-name').inputValue(),'Test');
    assert.equal(await frame(p,'buddy-photo').inputValue(),'');
    await frame(p,'buddy-photo').setInputFiles({...file,buffer:Buffer.from('invalid')});
    await p.waitForFunction(()=>document.querySelector('#scan-status').textContent.includes('verify'));
    await click(p,'step-next');assert(await visible(p,'editor-error'));
    assert(!await visible(p,'proof'));
    await p.evaluate(()=>{window.holdBitmap=true;});
    await frame(p,'buddy-photo').setInputFiles(file);
    await p.waitForFunction(()=>!!window.releaseBitmap);
    await receive(p,linkB);await see(p,'arrival');await isolated(p);
    await p.evaluate(()=>{
      window.afterBitmap=false;
      const close=ImageBitmap.prototype.close;
      ImageBitmap.prototype.close=function(){
        window.afterBitmap=true;
        return close.call(this);
      };
      window.releaseBitmap();
    });
    await p.waitForFunction(()=>window.afterBitmap);
    assert.equal(await frame(p,'scan-status').textContent(),'');
    assert.equal(await frame(p,'buddy-photo').inputValue(),'');
    await isolated(p);
    assert.match(await read(p,'arrival'),/Colorado Springs shop/);
    assert.doesNotMatch(await read(p,'arrival'),/Test Buddy/);
    console.log('PASS BH-016 · real synthetic buddy PNG, invalid file and delayed decode after replacement');
  }finally{await ctx.close();}
}

async function swimMenu(p) {
  await click(p,'pocket');await see(p,'swim-map');await see(p,'pocket-chart');
  const state=()=>frame(p,'pocket-chart').evaluate(c=>[c.width,c.height,c.toDataURL('image/png')]);
  const stable=await state(),lamp=await attr(p,'lamp','aria-pressed');
  assert.equal(stable[0],650);assert.equal(stable[1],388);
  assert(stable[2].length>8000);
  const initial=await read(p,'pocket-reading');
  const clock=await read(p,'elapsed');
  await frame(p,'pocket-chart').evaluate(c=>{
    window.draws=0;
    new MutationObserver(r=>window.draws+=r.length).observe(c,{attributes:true,attributeFilter:['width','height']});
  });
  await click(p,'lamp');
  assert.notEqual(await attr(p,'lamp','aria-pressed'),lamp);
  await see(p,'season-tip');
  await click(p,'wet');await see(p,'swim-range');
  assert(!await visible(p,'season-tip'));
  await frame(p,'swim-range').press('End');
  assert.equal(await frame(p,'swim-range').inputValue(),'20');
  await click(p,'swim-auto');
  assert.equal(await frame(p,'swim-range').inputValue(),'10');
  assert(await state().then(now=>now.every((v,j)=>v===stable[j])));
  assert.equal(await p.evaluate(()=>window.draws),0);
  assert.equal(await read(p,'elapsed'),clock);
  await grab(p,p.viewportSize().width+'-options');
  await click(p,'find');
  await p.waitForFunction(()=>!document.getElementById('swim-map').open);
  await click(p,'pocket');await see(p,'swim-map');
  assert.notEqual(await read(p,'pocket-reading'),initial);
  assert.notEqual((await state())[2]===stable[2],true);
  await click(p,'resume-swim');
  console.log('PASS BH-014 · view options preserve map, pause clock, update only after movement');
}

async function freshVisit() {
  assert(!portable&&!publicRead);
  const ctx=await context();
  try {
    const p=await open(ctx,{block:'three.min.js',init:delay});
    await click(p,'visit');await pro(p);await meeting(p,'Practice group',true);
    await gear(p);await click(p,'step-next');await click(p,'step-next');
    await click(p,'send-proof');await copy(p);await deliver(p,0,false);
    await see(p,'manual');
    assert.match(await frame(p,'url').inputValue(),/#invite=/);
    for(const id of ['date','time','meet','personalize','host','message','url'])
      assert.equal(await attr(p,id,'autocomplete'),'off');
    await p.evaluate(()=>window.visited=true);
    const away=new URL('vendor/three-LICENSE.txt',host).href;
    const confirm=p.waitForEvent('dialog');
    await p.evaluate(url=>{setTimeout(()=>location.assign(url),0);},away);
    const d=await confirm;assert.equal(d.type(),'beforeunload');
    await d.accept();await p.waitForURL(away);
    await p.goBack();
    await see(p,'welcome');
    assert(!await p.evaluate(()=>window.visited));
    await isolated(p);assert(!await frame(p,'personalize').isChecked());
    assert.equal(await p.evaluate(()=>window.writes.length),0);
    console.log('PASS BH-016 · fresh document on Back clears the declined link and fields');
  } finally { await ctx.close(); }
}

async function lateExercise() {
  const ctx=await context();
  try {
    let ready;
    const gate=new Promise(r=>ready=r);
    const p=await open(ctx,{intercept:async(url,r)=>{
      if(!url.pathname.endsWith('/blue-hole.glb'))return false;
      await gate;await r.continue();return true;
    }});
    await click(p,'visit');await pro(p);
    await top(p,'tools');await click(p,'dive-replay');
    await see(p,'replay-time');
    assert.match(await p.locator('.replay-map').innerText(),/Landmarks only/);
    const at=()=>p.locator('.replay-board').evaluate(b=>[
      b.querySelector('.replay-scale span:last-child').textContent,
      b.querySelector('#replay-time').value,
      b.querySelector('.replay-plot circle').getAttribute('cx'),
      b.querySelector('.replay-plot circle').getAttribute('cy'),
      b.innerText
    ]);
    const atlas=()=>p.locator('.replay-map canvas').evaluate(c=>c.toDataURL());
    let still=await atlas();
    assert.equal(await p.locator('.replay-map svg,.replay-course').count(),0);
    for(const [i,minute] of [[2,5.5],[3,8.5],[5,15.5],[7,20]]){
      await frame(p,'replay-stage').selectOption(String(i));
      const state=await at();
      assert.equal(state[0],'20:00');
      assert(Math.abs(+state[2] - (7+306*minute/20))<.001,JSON.stringify(state));
      assert.equal(+state[1],minute);
      assert(still===await atlas(),'landmarks stay fixed as time changes');
      if(i===3){
        assert.equal(await p.evaluate(()=>SpringAtlas.centers().length),0);
        ready();
        await p.waitForFunction(()=>SpringAtlas.centers().length===2);
        assert.deepEqual(await at(),state);
        const updated=await atlas();assert(updated!==still);
        still=updated;
      }
      assert.deepEqual(await at(),state);
      if(i===3){
        await p.locator('.replay-plot').scrollIntoViewIfNeeded();
        await grab(p,'exercise');
        await p.locator('.replay-map').scrollIntoViewIfNeeded();
        await grab(p,'landmarks');
      }
    }
    console.log('PASS BH-017 · fixed landmarks, late relief and progress across four stages');
  } finally {await ctx.close();}
}

// Exercise optional rendering in the actual controller. Keep the browser
// instrumentation and temporary media strictly inside disposable contexts.
function watchScene(mode) {
  let api, builder, reader;
  Object.defineProperty(window,'SpringScene',{configurable:true,get:()=>api,set(value) {
    api=value;
    const open=api.open;
    api.open=async(...args)=>{
      const scene=await open(...args);
      window.testSpring=scene;
      return scene;
    };
  }});
  if (mode==='no-stencil') for (const name of ['WebGLRenderingContext','WebGL2RenderingContext']) {
    const proto=window[name]?.prototype;
    if(!proto)continue;
    const get=proto.getParameter;
    proto.getParameter=function(p){return p===this.STENCIL_BITS ? 0 : get.call(this,p);};
  }
  if (['shader','swim-shader'].includes(mode)) Object.defineProperty(window,'buildBasin',{
    configurable:true,get:()=>builder,set(value) {
      builder=(...args)=>{
        const clip=value(...args), connect=clip.connect;
        clip.connect=data=>{
          connect(data);
          clip.joins.material.fragmentShader='#error BH024_TEST\n'+clip.joins.material.fragmentShader;
        };
        return clip;
      };
    }
  });
  if (['late','lost','story','moving','deadline','places','swim-shader'].includes(mode)) {
    const wait=new Promise(resolve=>window.continueDrawing=resolve);
    Object.defineProperty(window,'SpringJoins',{configurable:true,get:()=>reader,set(value) {
      reader=value;
      const read=reader.decode;
      reader.decode=async(...args)=>{
        const data=await read(...args);
        window.decodedDrawing=true;
        await wait;
        window.settledDrawing=true;
        return data;
      };
    }});
    const timer=window.setTimeout;
    // Control the real deadline independently of WebGL setup time.
    window.setTimeout=(fn,delay,...args)=>{
      if (delay!==20000) return timer(fn,delay,...args);
      if (mode==='deadline') window.expireJoin=()=>fn(...args);
      return timer(fn,210000,...args);
    };
  }
  if(mode==='moving'){
    // Pause only the story frame callback. The first partial camera pose
    // remains on screen during the delayed decode, even on a slow GPU.
    const frame=window.requestAnimationFrame;
    window.requestAnimationFrame=fn=>frame.call(window,t=>{
      if(fn.name==='frame' && window.turnAt){
        const held=window.turnAt;
        window.turnAt=0;
        fn(held);
        window.midPose=testSpring.camera.position.toArray();
        window.turnHeld=true;
      }else if(fn.name==='frame' && window.turnHeld)window.resumeTurn=()=>frame.call(window,fn);
      else fn(t);
    });
  }
  if(mode==='timeout' || mode==='missing') {
    const timer=window.setTimeout;
    window.setTimeout=(fn,delay,...args)=>timer(fn,delay===20000?350:delay,...args);
  }
}

// Freeze a completed decode. The current scene may be paused on a story
// beat, waiting for a retry, or already gone when the promise resumes.
async function pendingJoin(which) {
  assert(!publicRead&&!portable);
  const ctx=await context(340,704,which==='moving'?'no-preference':'reduce');
  try {
    await ctx.addInitScript(watchScene,which);
    const p=await open(ctx);
    await mapReady(p);
    await p.waitForFunction(()=>window.decodedDrawing);
    if(which==='places') {
      await click(p,'enter');
      const pin=key=>p.locator('#pins [data-place='+key+']');
      const pose=()=>p.evaluate(()=>testSpring.camera.position.toArray().concat(testSpring.orbit.target.toArray()));
      for(const [key,name] of [['wall','Far wall'],['slab','Rock by the line']]){
        await click(p,'overview');
        await click(p,'book');
        await p.locator('#stops button').filter({hasText:name}).click();
        await click(p,'reveal-layer');
        assert(!await pin(key).isVisible(),'No rock pin on a simplified wall');
        await click(p,'layers');
        await frame(p,'fill').uncheck();
        await click(p,'close-options');
        await pin(key).waitFor({state:'visible'});
        await click(p,'layers');
        await frame(p,'fill').check();
        await click(p,'close-options');
        assert(!await pin(key).isVisible());
      }
      const before=await pose();
      await click(p,'measure');
      assert.match(await read(p,'gauge'),/turn off Estimated fill in View options, then reopen Measure/);
      await grab(p,'measure-simple');
      await click(p,'layers');
      await frame(p,'fill').uncheck();
      await click(p,'close-options');
      assert.equal(await attr(p,'measure','aria-pressed'),'false');
      await click(p,'measure');
      assert.match(await read(p,'gauge'),/Measure from gold rock/);
      await grab(p,'measure-raw');
      // Raw gaps can reveal a tan background. Pick an actual highlighted
      // source face through the same controls that worked with fill on.
      const target=await p.evaluate(()=>{
        const w=testSpring,gl=w.canvas.getContext('webgl2');
        const {left,top,width,height}=w.canvas.getBoundingClientRect();
        w.draw();
        const rgb=new Uint8Array(4*gl.drawingBufferWidth*gl.drawingBufferHeight);
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
        for(let y=height*.25|0;y<height*.75;y+=4)for(let x=40;x<width-40;x+=4){
          const i=4*((gl.drawingBufferHeight-1-y)*gl.drawingBufferWidth+x);
          if(rgb[i]<155 || rgb[i+1]<120 || rgb[i+2]>=.8*rgb[i+1] || rgb[i]<=rgb[i+1])continue;
          if(document.elementFromPoint(left+x,top+y)!==w.canvas)continue;
          const hit=w.pick(x,y);
          if(hit?.object===w.rock && w.model.observed(hit.face.a))return [left+x,top+y];
        }
      });
      assert(target,'visible gold rock during recovery');
      await p.touchscreen.tap(...target);
      assert.match(await read(p,'gauge'),/Below water .* · Pick the other end/);
      await grab(p,'measure-raw-hit');
      await click(p,'layers');
      await frame(p,'fill').check();
      await click(p,'close-options');
      await click(p,'measure');
      await p.evaluate(()=>window.continueDrawing());
      await p.waitForFunction(()=>window.settledDrawing);
      assert(await p.evaluate(()=>!testSpring.joins));
      await click(p,'measure');
      await pin('slab').waitFor({state:'visible'});
      assert(await p.evaluate(()=>testSpring.joins.visible));
      assert.deepEqual(await pose(),before);
    } else if(which==='deadline') {
      await p.evaluate(()=>window.expireJoin());
      assert.equal(await frame(p,'join-status').evaluate(n=>n.hidden),false,
        'Tell the visitor when decode times out, even while the decoder is suspended');
      await p.evaluate(()=>window.continueDrawing());
      await p.waitForFunction(()=>window.settledDrawing);
      assert(await p.evaluate(()=>!testSpring.joins && !testSpring.rock.material.stencilWrite));
      await click(p,'enter');
      await p.evaluate(()=>{
        const w=window.oldSpring=window.testSpring;
        w.canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
      });
      await click(p,'retry-graphics');
      await mapReady(p);
      await p.waitForFunction(()=>window.testSpring!==window.oldSpring && window.testSpring.joins);
      assert(await frame(p,'join-status').evaluate(n=>n.hidden),'A successful retry clears the old warning');
    } else {
      await click(p,'walk');
      await see(p,'cinema');
      await p.waitForFunction(()=>testSpring.rock.material.uniforms.wallTiles.value);
      for(let i=0;i<2;i++)await click(p,'advance');
      if(which==='moving'){
        await p.waitForFunction(()=>testSpring.camera.position.distanceTo(new testSpring.T.Vector3(4.9,.63,1.48))<.001);
        await p.evaluate(()=>{
          document.querySelector('#advance').click();
          window.turnAt=performance.now()+475;
        });
        await p.waitForFunction(()=>window.turnHeld && window.resumeTurn);
        assert(await p.evaluate(()=>midPose[1]<.63 && midPose[1]>-.38),'Stop inside the dive');
      }else await click(p,'advance');
      assert.equal((await read(p,'dive-phase')).toLowerCase(),'a clear day');
      const state=()=>p.evaluate(()=>[testSpring.camera.position.toArray(),
        testSpring.camera.quaternion.toArray(),testSpring.camera.projectionMatrix.toArray(),
        document.activeElement.id]);
      const before=await state();
      const view=p.locator('#vista canvas');
      const start=which==='moving'?null:await view.screenshot();
      await p.evaluate(()=>{
        const w=testSpring, connect=w.clip.connect;
        w.clip.connect=data=>{
          connect(data);
          w.joins.onAfterRender=()=>window.renderedJoin=true;
        };
        window.continueDrawing();
      });
      await p.waitForFunction(()=>window.settledDrawing);
      assert(await p.evaluate(()=>testSpring.cinema && testSpring.joins?.visible),
        'Adventure should show its fill while this beat is on screen');
      await p.waitForFunction(()=>window.renderedJoin);
      assert.equal((await read(p,'dive-phase')).toLowerCase(),'a clear day');
      if(start) {
        assert.deepEqual(await state(),before,'Completing the drawing must not restart the beat');
        assert(!(await view.screenshot()).equals(start),'Repaint even with motion reduced');
      }else{
        assert.deepEqual(await state(),before,'Repaint without jumping to the end of the turn');
        await p.evaluate(()=>{window.turnHeld=false;window.resumeTurn();});
        await p.waitForFunction(()=>Math.abs(testSpring.camera.position.y+.38)<.001);
      }
      await click(p,'exit-beat');
      assert(await p.evaluate(()=>!testSpring.cinema && testSpring.joins.visible));
    }
    console.log('PASS BH-008 BH-024 · late drawing',which);
  } finally { await ctx.close(); }
}

async function joinRecovery(which) {
  assert(!publicRead&&!portable);
  const ctx=await context(340,704);
  const marker=errors.length;
  let reads=0, release;
  const wait=new Promise(resolve=>release=resolve);
  try {
    await ctx.addInitScript(watchScene,which);
    const p=await open(ctx,{intercept:async(url,r)=>{
      if(which==='missing' && url.pathname.endsWith('/joins.js')){
        await r.abort();
        return true;
      }
      if(!url.pathname.endsWith('/joins.bin'))return false;
      reads++;
      if(which==='damaged'){
        const response=await r.fetch();
        const body=Buffer.from(await response.body());body[body.length-1]^=1;
        await r.fulfill({response,body});
        return true;
      }
      if(which==='timeout'){
        await wait;
        await r.abort().catch(()=>{});
        return true;
      }
      return false;
    }});
    await mapReady(p);
    await click(p,'enter');
    await p.waitForFunction(()=>!!window.testSpring);
    const canvas=await p.locator('#map canvas').elementHandle();
    if(['late','lost','swim-shader'].includes(which)){
      await p.waitForFunction(()=>window.decodedDrawing);
      await click(p,'layers');
      await frame(p,'fill').uncheck();
      await click(p,'close-options');
      if(which==='lost'){
        await p.evaluate(()=>{
          const w=window.testSpring;
          const gl=w.canvas.getContext('webgl2')||w.canvas.getContext('webgl');
          window.oldSpring=w;
          gl.getExtension('WEBGL_lose_context').loseContext();
        });
        await see(p,'retry-graphics');
        await p.evaluate(()=>window.continueDrawing());
        await p.waitForFunction(()=>window.settledDrawing);
        await click(p,'retry-graphics');
        await mapReady(p);
        await p.waitForFunction(()=>window.testSpring?.joins);
        assert(await p.evaluate(()=>oldSpring.stopped && !oldSpring.joins &&
          oldSpring.canvas!==testSpring.canvas && !testSpring.stopped));
        assert.equal(reads,2);
        console.log('PASS BH-024 · obsolete fill retired across context loss');
        return;
      }
      if(which==='swim-shader'){
        // Install the detailed interior while hidden. Compile it for
        // the first time after the swim has already built collisions.
        await p.evaluate(()=>window.continueDrawing());
        await p.waitForFunction(()=>testSpring.joins && !testSpring.joins.visible);
        await click(p,'dive');
        await p.waitForFunction(()=>testSpring.cinema && !testSpring.joins &&
          testSpring.hull.visible && !document.querySelector('#join-status').hidden);
        await p.keyboard.down('ArrowRight');
        await p.waitForTimeout(280);
        await p.keyboard.up('ArrowRight');
        assert(await p.evaluate(()=>!testSpring.stopped && testSpring.cinema));
        await click(p,'exit-swim');
        assert(await p.evaluate(()=>!testSpring.hull.visible));
      }else{
        await click(p,'dive');
        await see(p,'view-depth');
        await p.evaluate(()=>window.continueDrawing());
        await p.waitForFunction(()=>window.settledDrawing);
        assert(await p.evaluate(()=>testSpring.cinema && testSpring.hull.visible && !testSpring.joins));
        await click(p,'exit-swim');
        assert(await p.evaluate(()=>!testSpring.cinema && !testSpring.hull.visible && !testSpring.joins.visible));
      }
      await click(p,'layers');
      await frame(p,'fill').check();
      await click(p,'close-options');
      assert(await p.evaluate(failed=>testSpring.hull.visible &&
        (failed?!testSpring.joins:testSpring.joins.visible),which==='swim-shader'));
    }else if(which==='no-stencil'){
      await p.waitForFunction(()=>window.testSpring?.joins?.visible);
      assert(await p.evaluate(()=>document.querySelector('#join-status').hidden &&
        !testSpring.rock.material.stencilWrite && !testSpring.joins.material.stencilWrite));
    }else{
      await p.waitForFunction(()=>!document.querySelector('#join-status').hidden);
      assert(await p.evaluate(()=>!testSpring.joins && testSpring.hull.visible && !testSpring.rock.material.stencilWrite));
    }
    await p.waitForFunction(()=>window.testSpring.rock.material.uniforms.wallTiles?.value);
    assert.equal(reads,which==='missing'?0:1);
    await click(p,'cut');
    assert(await p.evaluate(c=>testSpring.cut && testSpring.rock.visible &&
      !testSpring.stopped && document.querySelector('#map canvas')===c,canvas));
    await grab(p,'join-'+which);
    if (which==='shader'||which==='swim-shader') {
      const events=errors.splice(marker);
      assert(events.length && events.every(e=>/BH024_TEST/.test(e)),JSON.stringify(events));
    }
    console.log('PASS BH-008 BH-024 · optional join '+which+' preserves pose, colors and scene');
  }finally{release();await ctx.close();}
}

async function fieldMeasure(){
  assert(!portable&&!publicRead);
  const ctx=await context();
  try{
    await ctx.addInitScript(watchScene,'normal');
    const p=await open(ctx);
    const canvas=p.locator('#map canvas');
    await mapReady(p);
    await click(p,'enter');
    await p.waitForFunction(()=>window.testSpring?.joins?.visible);
    p.setDefaultTimeout(35000);
    const select=async name=>{
      await click(p,'book');
      if(await visible(p,'back'))await click(p,'back');
      await p.locator('#stops button').filter({hasText:name}).first().click();
      if(name==='The V') {
        await p.keyboard.press('Escape');
        const tip=p.locator('#pins [data-place=ledge]');
        await tip.waitFor({state:'visible'});
        assert.equal((await tip.innerText()).trim(),'V tip');
      } else await click(p,'reveal-layer');
      await click(p,'measure');
      await see(p,'gauge');
    };
    await select('Stair landing');
    await grab(p,'tape-entry');
    assert(!await visible(p,'measure-cursor'),'A touch screen starts with no apparent point');
    const blank=await p.evaluate(()=>{
      const w=testSpring, {left,top,width,height}=w.canvas.getBoundingClientRect();
      const q=w.project(new w.T.Vector3(...w.model.landingFocus));
      const x=Math.round(q.x), y=Math.round(q.y);
      const hit=w.pick(x,y);
      return [left+x,top+y,hit?.object===w.landing];
    });
    assert(blank[2],JSON.stringify(blank));
    await p.touchscreen.tap(blank[0],blank[1]);
    assert.match(await read(p,'gauge'),/Zoom in and pick unstriped gold rock/);
    assert.equal(await p.locator('#tape circle').count(),0);
    await click(p,'measure');
    await select('The V');
    assert.match(await read(p,'gauge'),/Measure from gold rock/);
    await grab(p,'tape-v');
    const miss=await p.evaluate(()=>{
      const w=testSpring,{width,height,left,top}=w.canvas.getBoundingClientRect();
      for(const dx of [.5,.4,.6])for(const dy of [.5,.6,.4,.3]){
        const x=Math.round(width*dx),y=Math.round(height*dy);
        if(document.elementFromPoint(left+x,top+y)===w.canvas && w.pick(x,y)?.object===w.hull)
          return [left+x,top+y];
      }
    });
    assert(miss,'visible estimated triangle near the V');
    const missWith=async dots=>{
      await p.touchscreen.tap(...miss);
      assert.match(await read(p,'gauge'),/Zoom in and pick unstriped gold rock/);
      assert.equal(await p.locator('#tape circle').count(),dots);
      assert.equal(await attr(p,'measure','aria-pressed'),'true');
      await grab(p,'tape-miss-'+dots);
    };
    // Get two pixels over different camera-derived faces and compare
    // the user's readout to their Euclidean distance in metres.
    const pair=await p.evaluate(()=>{
      const w=testSpring,{width,height,left,top}=w.canvas.getBoundingClientRect();
      const q=w.project(new w.T.Vector3(...w.model.vPoint(w.data.positions)));
      const shots=[];
      for(const [dx,dy] of [[0,0],[12,-14],[-23,-6],[0,11],[14,8],[-15,7],[4,-11],[6,19],[-37,9],[6,-21],[14,-24],[23,-2]]){
        const x=Math.round(q.x+dx),y=Math.round(q.y+dy);
        if(document.elementFromPoint(left+x,top+y)!==w.canvas)continue;
        const hit=w.pick(x,y);
        if(hit?.object!==w.rock||hit.faceIndex>=w.model.terrainFaces||!w.model.observed(hit.face.a))continue;
        for (const origin of shots){
          const d=origin.hit.point.distanceTo(hit.point);
          if(d>.25&&d<1.7) return {a:origin.pixel,b:[left+x,top+y],d};
        }
        shots.push({pixel:[left+x,top+y],hit});
      }
    });
    assert(pair,'two visible recorded surfaces at the V');
    await p.touchscreen.tap(...pair.a);
    assert.match(await read(p,'gauge'),/Below water .* ft · Pick the other end/);
    assert.equal(await p.locator('#tape circle').count(),1);
    assert(!await visible(p,'measure-cursor'));
    await grab(p,'tape-first');
    await canvas.focus();await p.keyboard.press('Enter');
    assert(await visible(p,'measure-cursor'));
    assert.match(await read(p,'gauge'),/different point/);
    await missWith(1);
    await p.touchscreen.tap(...pair.b);
    assert(!await visible(p,'measure-cursor'));
    assert((await read(p,'gauge')).includes('Leg 1 · ≈'+(pair.d/.3048).toFixed(1)+' ft · '));
    assert.equal(await p.locator('#tape circle').count(),2);
    await grab(p,'tape-checked');
    await settings(p);await click(p,'display-units');
    await p.keyboard.press('Escape');
    assert((await read(p,'gauge')).includes('Leg 1 · ≈'+pair.d.toFixed(1)+' m · '));
    await missWith(2);
    await click(p,'spans');
    assert.match(await read(p,'modal'),/Water or Estimated fill clear them/);
    assert.match(await read(p,'modal'),/kick cycles/);
    await p.locator('#modal input').first().fill('0');
    assert.match(await read(p,'modal'),/Enter a positive distance/);
    await p.locator('#modal input').first().fill('0.5');
    assert((await read(p,'modal')).includes('≈'+Math.ceil(pair.d/.5)+' kick cycles'));
    await p.getByRole('button',{name:'Remove leg 1'}).click();
    await p.waitForSelector('#modal',{state:'hidden'});
    assert(!await visible(p,'spans'));
    await p.touchscreen.tap(...pair.b);
    await click(p,'restart-measure');
    await canvas.focus();await p.keyboard.press('Space');
    assert.match(await read(p,'gauge'),/Below water .* m · Pick the other end/);
    await p.keyboard.press('ArrowLeft');
    assert(await p.evaluate(()=>document.querySelector('#measure-cursor').style.left!=='50%'));
    await click(p,'restart-measure');
    assert.equal(await p.locator('#tape circle').count(),0);
    await p.keyboard.press('Escape');
    assert.equal(await attr(p,'measure','aria-pressed'),'false');
    console.log('PASS BH-014 · landing excluded, two rock hits, units, keyboard, kick count and reset');
  }catch(error){
    const p=ctx.pages()[0];
    await grab(p,'tape-problem').catch(()=>{});
    console.log('measure status',await read(p,'gauge'));
    throw error;
  }finally{await ctx.close();}
}

// Keep browser histories enabled only for the invitation restoration run.
// 'fresh' must also pass when the browser builds an entirely new document.
async function run(name) {
  const allowed=portable?['file']:publicRead?['visit']:['visit','other','invitations','fresh','field','pending','recovery'];
  assert(allowed.includes(name),'Choose one of '+allowed.join(', '));
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,
    ignoreDefaultArgs:name==='invitations'?['--disable-back-forward-cache']:[],
    args:[...require('./graphics.cjs')]});
  try{
    switch(name) {
      case 'invitations': {
        const links=await invitations();
        await concurrency(links);
        await pendingVisit(links);
        await updatedVisit(links);
        await withdrawSharing(links);
        await missingExtras(links);
        await restoredVisits(links);
        await metricPressure();
        await photoLifetime(links);
        await recoverScene(links);
        break;
      }
      case 'fresh': await freshVisit();break;
      case 'field':
        await lateExercise();
        await fieldMeasure();
        break;
      case 'file':
        await localCopy();
        await trySite();
        break;
      case 'visit':
        await trySite();
        await newPlaces();
        break;
      case 'other':
        for(const [w,h] of [[320,640],[640,360],[1280,820]]){
          await trySite(w,h);
          await newPlaces(w,h);
        }
        break;
      case 'pending':
        for(const mode of ['places','story','moving','deadline']) await pendingJoin(mode);
        break;
      case 'recovery':
        for(const mode of ['no-stencil','missing','damaged','timeout','late','lost','shader','swim-shader']) await joinRecovery(mode);
        break;
    }
    assert.deepEqual(escapes,[]);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run(process.argv[3] || (portable?'file':'visit')).catch(e=>{
  console.error(e);console.log(errors.slice(0,2));process.exitCode=1;
});

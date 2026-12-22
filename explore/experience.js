// BH-012–014. Landmarks, layers and scene recovery live outside the invitation and editor.
function createSpringExperience(ui) {
  'use strict';
  const { $, el, all, click, show, icon, report, help, top, ready, explore } = ui;
  const graphicsAlert = '3D is unavailable. Your plan and spring guide are still here. Retry from Explore.';
  const rows = [], pins = [], reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let world, tour, night = false, selected = -1, sceneRequest = 0, waiting = '';
  let opening = false;
  const storyAvailable=typeof readSpringStory==='function';
  const swimAvailable=typeof createSpringSwim==='function' &&
    typeof BuddyInstrument!=='undefined' && !!BuddyInstrument?.freeSwim &&
    typeof DiveProfile!=='undefined' && !!DiveProfile;
  // BH-008, BH-016. The app and the invitation run before the deferred
  // map scripts. A retry can fetch a failed part without erasing the visit.
  const modules=all('script[defer]').map(tag=>{
    let failed=false;
    const listen=node=>new Promise(resolve=>{
      node.onload=()=>resolve(true);
      node.onerror=()=>{failed=true;resolve(false);};
    });
    let result=listen(tag);
    return ()=>{
      if(failed){
        failed=false;
        const retry=document.createElement('script');
        retry.src=tag.src;
        result=listen(retry);
        document.head.append(retry);
      }
      return result;
    };
  });
  async function graphics() {
    if(!modules.length)return;
    let timer;
    try {
      const results=await Promise.race([Promise.all(modules.map(load=>load())),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Map scripts timed out')),30000);})]);
      if(!results.every(Boolean))throw Error('Map script unavailable');
    } finally {clearTimeout(timer);}
  }
  const sound = typeof createCoveSound === 'function' ? createCoveSound($,'blue-hole-sound-1') : null;
  const {spots,names}=SpringPlaces;
  const places=names.map(key=>spots[key]);
  const topics = [
    ['What is a cenote?','How an opening reaches the surface','BookOpen','Wink',
      'Water dissolved carbonate rock below Santa Rosa. As the ground above collapsed, the opening worked upward through sandstone. We can see the result from the rim. We can’t read the exact rock layers from this model.',Spring.geology],
    ['A clear day','Compare two underwater views','Eye','Bubbles',
      'Look from the surface down to the divers, then switch to Hazy water. The same scene can feel much smaller when the view closes in. Always check the water and activity on site.',Spring.visitor],
    ['Rebuilding Blue Hole','Two dives and a rescue exercise','Map','Wink',
      'We compared two 360° dives, rescue footage and depth records. We carried colors from the recordings around the walls. Stripes mark the shapes we estimated. Switch Estimated fill off in View options to see where the recordings leave gaps. Land comes from a 2016 survey. The site has changed since then.'],
    ['Before the dive','Check access and training areas','ClipboardList','Bubbles',
      'Ask the center about access, permits, classes and current conditions. Talk with your group about the water, the entry and the exit before you gear up.',Spring.permits]
  ];
  const catalog = places.concat(topics);
  const {entry:steps,ledge:point,east,red,white,line:descent,slab,lid,wall,floor,grate}=spots;
  const [geology,clarity,source] = topics;
  function guideFocus(node) { node.focus({preventScroll:true}); }
  function drawer(open) {
    document.body.classList.toggle('reading', open);
    $('book').setAttribute('aria-expanded', open);
    if (!open) return;
    cancelWaiting();
    options(false);
    document.querySelector('aside').scrollTop = 0;
  }
  click('book', () => {
    if (document.body.classList.contains('reading')) return $('fold').click();
    world?.resetMeasure?.();
    drawer(true);
    guideFocus($('guide-heading'));
  });
  $('measure').addEventListener('click', () => drawer(false));
  click('fold', () => {
    drawer(false);
    $('book').focus();
  });
  function expand(full) {
    document.body.classList.toggle('full', full);
    const btn = $('expand');
    icon(btn, full ? 'Minimize2' : 'Maximize2');
    btn.title = full ? 'Exit expanded view' : 'Expand view';
    btn.setAttribute('aria-label', btn.title);
    top();
  }
  click('expand', () => expand(!document.body.classList.contains('full')));
  // Both controls change the same live scene. Keep the spring visible while editing.
  function viewPage(map) {
    show('map-settings', map);
    show('water-settings', !map);
    $('water-tab').setAttribute('aria-pressed', !map);
    $('map-tab').setAttribute('aria-pressed', map);
    $('options').scrollTop = 0;
    world?.layers();
  }
  click('water-tab', () => viewPage(false));
  click('map-tab', () => viewPage(true));
  click('close-options', () => {
    options(false);
    $('layers').focus({ preventScroll: true });
  });
  function options(active) {
    if (active) {
      drawer(false);
      viewPage(false);
    }
    show('options', active);
    $('layers').setAttribute('aria-expanded', active);
    world?.layers();
    if (active) $('water-tab').focus({ preventScroll: true });
  }
  click('layers', () => options($('options').hidden));
  document.addEventListener('click', (e) => {
    if (!$('options').hidden && !e.target.closest('.top-right, #definition')) options(false);
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.key === 'Escape' &&
      !e.target.closest('#settings') &&
      !e.defaultPrevented &&
      !document.querySelector('dialog[open]')
    ) {
      if (!$('options').hidden) {
        options(false);
        $('layers').focus({ preventScroll: true });
      } else if (document.body.matches('.ready.reading')) $('fold').click();
      else if ($('measure').getAttribute('aria-pressed') === 'true') $('measure').click();
      else if (document.body.classList.contains('full')) expand(false);
    }
  });
  click('map-help',()=>{ options(false); help(); });
  function lighting(value) {
    night = !!value;
    document.body.classList.toggle('moonlit', night);
    for (const art of all('.panorama, #fallback img')) {
      art.src = art.src.split('#')[0] + (night ? '#moon' : '');
    }
    world?.lighting(night);
    $('night').setAttribute('aria-pressed', night);
    icon($('night'), night ? 'Sun' : 'Moon');
  }
  click('night',()=>lighting(!night));
  for (const id of ['water','sun','fill','depth-lines','diver-pair','labels']) {
    $(id).onchange = () => {
      if (id==='sun') lighting(false);
      if (id==='water' || id==='fill') world?.resetMeasure();
      world?.layers();
    };
  }
  function cancelWaiting() {waiting='';}
  function overview() {
    cancelWaiting();
    explore();
    options(false);
    resetMeasure();
    back();
    drawer(false);
    world?.home();
    $('book').focus({preventScroll:true});
  }
  click('overview',overview);
  click('north',()=>world?.groundsKey?world.grounds():world?.above(true));
  click('closer',()=>world?.move(0,0,.8));
  click('farther',()=>world?.move(0,0,1.25));
  click('cut',()=>world?.section(!world.cut));
  click('angle',()=>{ if ($('angle').dataset.side==='1') world?.above(); else world?.side(); });
  function guideEntry(button, symbol, name, description) {
    button.classList.add('guide-entry');
    button.replaceChildren();
    icon(el('span', '', button, 'medal'), symbol);
    const label = el('div', name, button);
    el('em', description, label);
    icon(el('span', '', button), 'ChevronRight');
  }
  function back() {
    $('explore').dataset.page = 'home';
    $('guide-heading').textContent = 'Spring guide';
    show('back',false); show('story',false); show('places',true);
    document.querySelector('.hero').hidden=false;
    selected=-1;
    pins.forEach(pin=>pin.classList.remove('active'));
    world?.draw();
    top();
  }
  click('back',()=>{ const last=selected;back(); rows[last]?.focus(); });
  if($('grounds-guide')){
    guideEntry($('grounds-guide'),'Map','Explore the grounds','Street, shelters and cliff · Illustrated');
    const openGrounds=()=>{
      if(!world?.grounds)return;
      cancelWaiting();
      resetMeasure();
      back();
      drawer(false);
      options(false);
      world.grounds();
      world.canvas.focus({preventScroll:true});
    };
    for(const id of ['grounds-guide','grounds-map'])if($(id))$(id).onclick=openGrounds;
  }
  function chapter(index) {
    cancelWaiting();
    selected=index;
    const item=catalog[index];
    const [name,sub,,speaker,line,href] = item;
    $('explore').dataset.page='stop';
    $('guide-heading').textContent=index<places.length?'Places':'Inside the spring';
    show('back',true); show('story',true); show('places',false);
    document.querySelector('.hero').hidden=true;
    $('step').textContent = sub;
    $('place').textContent = name;
    $('speaker').textContent = speaker;
    $('bubble-line').textContent = line;
    $('storytext').textContent = line;
    const has = !!globalThis.CoveCels?.portrait($('guide-face'),speaker==='Wink','pair');
    $('storytext').hidden=has;
    $('bubble-line').closest('p').hidden=!has;
    $('finds').replaceChildren();
    if (href) {
      const a=el('a',item===geology?'Read about the geology ↗':item===clarity?'Visitor information ↗':'City dive permits ↗',$('finds'));
      a.href=href; a.target='_blank';a.rel='noopener noreferrer';
    }
    show('directions',!index);
    $('previous').disabled=index===0;
    $('next').textContent=index===catalog.length-1?'Back to guide':'Next ›';
    pins.forEach((p,j)=>p.classList.toggle('active',j===index));
    if (world && index<places.length) {
      if (['entry','east','lip'].includes(names[index]) && !$('fill').checked) $('fill').click();
      SpringPlaces.visit(world,names[index]);
    } else world?.draw();
    bindAction(item,index);
    drawer(true); top();guideFocus($('guide-heading'));
  }
  function bindAction(item,index) {
    const action=$('reveal-layer');
    action.onclick=null;
    action.hidden=!world || ![steps,point,east,red,white,descent,slab,lid,wall,floor,grate,geology,clarity,source].includes(item);
    if (!action.hidden) {
      const id=item===geology?'section':[steps,east,grate,descent,slab,lid,wall].includes(item)?'show':item===clarity?'water':item===source?'fill':'cut';
      action.textContent=id==='section'?'Show the section':id==='show'?(item===steps?'Show the landing':item===grate?'Show grate':item===slab?'Show the bend':item===lid?'Show the lid':item===wall?'Show far wall':item===descent?'Show descent line':'Show east entry'):id==='water'?'Compare clarity':id==='fill'?'Toggle estimated fill':'Toggle cutaway';
      action.onclick=()=>{
        if(!world)return;
        if(id==='section'){world.section(true);world?.side();}
        else if(id==='water'){$('water').selectedIndex=1-$('water').selectedIndex;$('water').onchange();}
        else if(id==='show') {
          if([steps,east].includes(item) && !$('fill').checked) $('fill').click();
          SpringPlaces.visit(world,names[index]);
        } else $(id).click();
        drawer(false);
        world?.canvas.focus({preventScroll:true});
      };
    }
  }
  click('previous',()=>chapter(Math.max(0,selected-1)));
  click('next',()=>selected+1<catalog.length?chapter(selected+1):back());
  catalog.forEach(([name,sub,symbol],i)=>{
    const b=el('button','',i<places.length?$('stops'):$('subjects'));
    rows.push(b); guideEntry(b,symbol,name,sub); b.onclick=()=>chapter(i);
    if (i>=places.length) return;
    const pin=el('button','',$('pins')), mark=el('span','',pin);
    pin.dataset.place=names[i];
    mark.dataset.i=symbol; icon(mark,symbol);pin.append(names[i]==='ledge'?'V tip':name); pins.push(pin);
    pin.onclick=()=>chapter(i);
  });
  click('scout',()=>chapter(places.indexOf(red)));
  function update({project,heading,width,height,cut,plan,focus,reserved,viewing,groundsKey}) {
    if (!world || !height || !width) return;
    $('north').title=groundsKey?'Show grounds north up':'Show approximate north up';
    $('needle').style.transform='rotate('+(-heading)+'deg)';
    const label=plan==='side'?'Above':cut?'View section':'Side view';
    $('angle').textContent=label;
    $('angle').setAttribute('aria-label',label==='View section'?'View section from rim to floor':label);
    $('angle').dataset.side=plan==='side'?'1':'0';
    const full=$('fill').checked;
    $('relief-key').textContent=groundsKey?'Illustrated grounds':full?'Stripes mark estimates':'Gaps show missing data';
    // The chart and its spoken cue use the controller’s current subject.
    // The chapter stays open for reading when the camera recenters.
    const current=names.indexOf(viewing);
    pins.forEach((pin,i)=>pin.classList.toggle('active',i===current));
    // A short, wide view leaves the bend beside the notes at the top.
    // Reserve their actual footprint instead of excluding the whole row.
    const lineView=(viewing==='line' || viewing==='slab') && plan==='landmark' && !cut && width>=530;
    if(lineView) {
      const area=world.canvas.getBoundingClientRect();
      for(const id of ['scene-notes','angle','night','layers','closer','farther']){
        const {left,top,width:w,height:h}=$(id).getBoundingClientRect();
        if(w&&h)reserved.push({x:left-area.left,y:top-area.top,w,h});
      }
    }
    SpringPlaces.arrange(world,pins,{width,height,project,cut,plan,reserved},{
      enabled:!groundsKey && $('labels').checked,fill:full,metric:CoveSettings.metric(),
      top:lineView?35:$('scene-notes').offsetTop+$('scene-notes').offsetHeight+4,
      bottom:height<350?52:cut?148:115,active:current
    });
    const caption=groundsKey?'Illustrated grounds · ≈'+(Math.round(heading)%360)+'°':!full?'Gaps show missing data':cut?'Stripes mark estimates':'Stripes mark estimates · ≈'+(Math.round(heading)%360)+'°';
    if (!$('stage').classList.contains('measuring')) $('gauge').textContent=caption;
    $('gauge').title='Visual use only. North and dimensions are approximate.';
    const moving=!groundsKey && (cut||plan==='side'||plan==='manual'||plan==='landmark');
    show('focus-tools',moving);
    const cursor=$('focus-point'),p=project(focus);
    cursor.hidden=!moving || !p.visible || ([grate,wall,slab,lid,descent].includes(places[current]) && $('labels').checked);
    cursor.style.left=p.x+'px';cursor.style.top=p.y+'px';
  }
  function refresh() {
    if (world && !world.cinema) world.layers();
  }
  function leave() {
    tour?.finish();
    tour?.reset();
    waiting='';
    resetMeasure();
    back();
    drawer(false);options(false);
    for (const id of ['labels','fill','depth-lines','diver-pair']) $(id).checked=true;
    $('water').selectedIndex=$('sun').selectedIndex=0;
    world?.freshMeasure();
    lighting(false);
    world?.home();
  }
  function resetMeasure(){world?.resetMeasure();}
  function loading(active) {
    opening=active;
    $('retry-graphics').hidden=active||!!world;
    $('scene-status').textContent=active?'Opening the spring…':'3D is unavailable. Read the spring guide or the plan, or try the model again.';
    if (world) $('scene-status').textContent='The model is ready.';
    $('adventure-tab').disabled=!storyAvailable;
    show('dive',!!tour && swimAvailable);
    show('walk',storyAvailable);
    if (storyAvailable && !active && !tour) $('tour-label').textContent='Read the adventure';
    if(tour) $('tour-label').textContent='Adventure with Bubbles';
    $('enter').className=world||active?'outline wide':'primary wide';
    $('load-label').textContent=world||active?'Explore on my own':'Open the spring guide';
  }
  function failed() {
    ++sceneRequest;
    const reading=waiting==='adventure' && !welcomeOpen() && document.body.dataset.mode==='explore';
    tour?.dispose();
    resetMeasure();
    for(const id of ['measure','spans','restart-measure','reveal-layer']){
      $(id).hidden=true;
      $(id).onclick=null;
    }
    options(false);
    world?.release(); world=null; tour=null; waiting='';
    $('wall-status').hidden=true;
    $('map').replaceChildren();
    document.body.classList.remove('ready','unlocked','reading','full');
    loading(false);
    if (reading && storyAvailable) readSpringStory(ui);
    else if (!welcomeOpen()) report(graphicsAlert);
  }
  function welcomeOpen(){return $('welcome').open;}
  async function start() {
    const request=++sceneRequest;
    loading(true);
    try {
      await graphics();
      if(request!==sceneRequest)return;
      if (!globalThis.SpringAtlas || typeof SpringScene==='undefined') throw Error('Missing scene data');
      const candidate=await SpringScene.open($,update,failed,()=>names[selected]);
      if(request!==sceneRequest || candidate.stopped){candidate.release();return;}
      world=candidate;
      const hasRuler=typeof createSpringRuler==='function';
      show('measure',hasRuler);
      if(hasRuler) world.attachRuler(createSpringRuler(world,ui));
      if(selected>=0)bindAction(catalog[selected],selected);
      if(typeof createSpringStory==='function') tour=createSpringStory(world,ui,reduce,sound);
      document.body.classList.add('ready','unlocked');
      world.lighting(night);
      loading(false);
      world.resize();
      // A newer message can arrive while the model is loading.
      const status = $('status').firstElementChild;
      if (status.textContent === graphicsAlert) {
        show('status', false);
        status.textContent = '';
      }
      ready();
      requestAnimationFrame(()=>world?.resize());
      if(waiting && !welcomeOpen() && document.body.dataset.mode==='explore') story(waiting==='swim');
    } catch (err) {
      if(request===sceneRequest) {failed();console.warn('Blue Hole scene unavailable',err);}
    }
  }
  function story(swim=false) {
    explore();
    drawer(false); options(false); resetMeasure();
    if (!world && opening) { waiting=swim?'swim':'adventure'; return; }
    waiting='';
    if (!tour || (swim && !swimAvailable)) {
      if (!swim && storyAvailable) readSpringStory(ui);
      return;
    }
    try { tour.start(swim); }
    catch {
      if (!swim && storyAvailable) readSpringStory(ui);
      else report('Free swim couldn’t start. The map and plan are still available.');
    }
  }
  click('retry-graphics',start);
  click('adventure-tab',()=>story());
  click('dive',()=>story(true));
  back();
  return {start,cancelWaiting,overview,leave,refresh,resetMeasure,lighting,drawer,options,expand,story};
}

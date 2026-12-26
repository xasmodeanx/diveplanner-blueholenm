// BH-013. Reader-paced visits to the one basin. The guest is the third diver.
// Positions are cinematic staging in metres. They are independent of the plan.
function springBeats(world) {
  'use strict';
  const rim = [-6.25,2.1,-.1], far = [20.5,1.15,-4.2], down = [14,-18,-2.45];
  const [red,white]=world ? SpringAtlas.centers() : [];
  // Align the sight line across the two frame centres. From below, the
  // line between the squares lies across the screen instead of hiding
  // behind the characters or the deck. Use the same landmarks as Explore.
  const mid=world ? red.map((v,i)=>(v+white[i])*.5) : [];
  const lift=world ? new world.T.Vector3(red[2]-white[2],0,white[0]-red[0]).normalize() : null;
  const below=world ? [mid[0]-.7*lift.x,-16.7,mid[2]-.7*lift.z] : [];
  return [
    ['meet','Wink','Gearing up','See that patch of blue behind us? That’s the whole dive site.','I’m in!','Wink waves from beside Bubbles at the stone rim.',rim,[14,-2.1,-3.8],67,'cheer'],
    ['oct','Bubbles','At the steps','This concrete platform runs along the wall. We’re waist-deep here. One last buddy check, Wink?','Ready!','The platform follows the wall below the surface. Its width is estimated.',[4.95,1.51,-1.6],[.55,-1.52,.76],69,'hm'],
    ['float','Bubbles','On the surface','See the red floats? Let’s put our faces in and look straight down.','Look down','Red floats bob beside your buddies. Bubbles points down.',[4.9,.63,1.48],[19,.94,.85],71],
    ['buddies','Bubbles','A clear day','Look between our fins. All the way down.','Look closer ›','Two divers hang in the blue. Two square frames and the floor are visible far beneath them.',[14.3,-.38,-2.2],down,106],
    ['sink','Wink','Weightless','There’s all that open water below my fins. I feel like I’m flying.','Follow them','Their fins move slowly through open water, high above the rock.',[14.3,-.85,-2.2],down,106],
    ['check','Wink','Buddy check','You okay?','Signal OK','Wink makes a circle with thumb and finger and waits for you.',[7,-2,-2],[12,-5,2],77],
    ['okay','Wink','Your reply','Got it. Let’s look at those two squares.','Find the first one','Your black-gloved hand returns the OK sign.',[7,-2,-2],[12,-5,2],77],
    ['look','Bubbles','Red floats','The red floats mark the first square. About twenty feet down. Look through the middle.','Look across','A square training frame hangs below the surface. Through it you can see deeper rock.',[9,-2.6,-1.2],red,76],
    ['look','Wink','White floats','See the second square? It hangs about five feet deeper.','Turn to the wall','A second open square hangs from four white floats.',[13,-4.8,-3],white,72],
    ['wall','Bubbles','The wall','See where the rock juts out? Follow the shadow underneath it. When we dive, we stay at least ten feet from the walls.','Look down','The view follows the layered edge of the shelf from open water.',[9.3,-5.1,-3.3],[8.2,-7.9,-8.7],72],
    ['look','Wink','Looking down','It opens out beneath us. Watch how the light changes on the rock.','Find the bottom','The view angles down past the shelf into the deeper blue.',[10,-7.4,-4.3],[8,-18,-5],78],
    ['look','Bubbles','The floor','There’s the floor. We stay in open water. The cave is closed to entry. Ready to head up?','Look up','A small grate sits below you on the rocky floor. The cave is closed to entry.',below,world?.end,79],
    ['sun','Bubbles','Looking up','Now find the squares again. Look how small they are up there!','Head up','Bubbles and Wink signal up. The surface is bright beyond the training frames.',below,mid,85],
    ['rise','Bubbles','Back together','One more buddy check before we surface.','Return to the surface','Bubbles gives the OK signal and waits with Wink.',[9,-4,-1],[11,-1.2,-2.5],71],
    ['thanks','Wink','Back at the steps','Still think it’s a little patch of blue?','Explore on my own','Your two buddies are back at the surface with you.',[5,.54,-.6],far,70,'chuckle']
  ];
}
function readSpringStory(ui) {
  const { $, el, modal }=ui;
  const book=modal('Adventure with Bubbles');
  const beats=springBeats();
  const step=el('article','',book,'paper');
  step.setAttribute('aria-live','polite');
  step.tabIndex=-1;
  const controls=el('div','',book,'row');
  const prev=el('button','Back',controls,'outline');
  const next=el('button','',controls,'primary');
  function page(i) {
    const [,speaker,phase,line,label,action]=beats[i];
    step.replaceChildren();
    el('small',(i+1)+' of '+beats.length+' · '+phase,step);
    el('p',action,step,'fine');
    el('strong',speaker,step);
    el('p',line,step);
    prev.disabled=!i;
    prev.onclick=()=>page(i-1);
    next.textContent=label;
    next.onclick=()=>i===beats.length-1 ? $('modal').close() : page(i+1);
    step.focus({preventScroll:true});
    $('modal').scrollTop=0;
  }
  page(0);
}
function createSpringStory(world, ui, reduce, sound) {
  'use strict';
  const { $, show, report }=ui;
  const { T }=world;
  const dialog=$('cinema'), button=$('advance'), deck=$('deck');
  const art = typeof createPixels === 'function' ? createPixels($('foreground'),false,{ascentReply:false}) : null;
  const beats=springBeats(world);
  let index=0, active=false, swimmer, animation=0, stamp=0, tick=0, epoch=0, from, to, current;
  let width=0,height=0, lastRender=0, lastPaint=0, offset=0;
  const up=new T.Vector3(0,1,0);
  function toPose(beat) {
    const eye=new T.Vector3(...beat[6]), aim=new T.Vector3(...beat[7]);
    const orientation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,aim,up));
    return {eye,aim,orientation,fov:beat[8]};
  }
  // Match the actual framing on this screen, including the space above
  // the dialogue. Carry the last drawn pose into Back or a quick tap.
  function framing() {
    if(index===3 || index===4)return Math.min(133,Math.max(82,2*Math.atan(1.05*height/width)*180/Math.PI));
    if(index===12)return Math.min(134,Math.max(64,2*Math.atan(.85*height/width)*180/Math.PI));
    return to.fov;
  }
  function paint(t,force=false) {
    if (!active || !width || !height || world.stopped) return;
    if(swimmer) {
      const elapsed=stamp?Math.min(5,(t-stamp)/1000):0;
      stamp=t;
      const paused=swimmer.paused();
      if (!paused || force) swimmer.step(paused?0:Math.max(0,elapsed),force);
      else swimmer.step(0);
      return;
    }
    const beat=beats[index], key=beat[0];
    const duration = reduce.matches?0:1.15;
    const elapsed=Math.max(0,(t-epoch)/1000);
    const u = duration ? T.MathUtils.smoothstep(elapsed,0,duration) : 1;
    const surface=!reduce.matches && (index<=2 || index===12 || index===14);
    if (force || ((u<1 || tick<1) && t-lastRender>40) || (surface && t-lastRender>115)) {
      const fov=framing(), shift=index===12 ? .08*offset : offset;
      // Looking from the floor to the surface nearly reverses the gaze.
      // Interpolating two targets could pass right through the camera.
      current=from===to || u===1 ? {...to,fov,shift} : {
        eye:from.eye.clone().lerp(to.eye,u), aim:to.aim,
        orientation:from.orientation.clone().slerp(to.orientation,u),
        fov:T.MathUtils.lerp(from.fov,fov,u),
        shift:T.MathUtils.lerp(from.shift,shift,u)
      };
      world.firstPerson(current.eye,current.aim,{orientation:current.orientation,
        fov:current.fov,offset:current.shift,time:reduce.matches?0:t/1000,
        torch:world.night && index>=3,moving:from!==to && u<1});
      lastRender=t;tick=u;
    }
    if (force || t-lastPaint>53) {
      const time=reduce.matches?3:elapsed;
      art?.paint(key,time,time,index>=3&&index<beats.length-1,world.night,reduce.matches,null,()=>{},world.night);
      lastPaint=t;
    }
  }
  function frame(now) {
    if (!active) return;
    try {
      if (!document.hidden) paint(now);
    } catch {
      finish();
      report('The simulated view stopped. You’re back at the spring.');
      return;
    }
    if (active && (swimmer||!reduce.matches)) animation=requestAnimationFrame(frame);
  }
  function size(w=width,h=height) {
    if (!w||!h||!active) return;
    width=w;height=h;
    const below=deck.getBoundingClientRect().height;
    offset=swimmer?0:Math.floor(below*.38);
    art?.fit(w,h,below,0,h/(2*Math.tan(36*Math.PI/180)));
    paint(performance.now(),true);
  }
  function change(next, initial=false) {
    index=next;
    const [key,speaker,phase,line,label,description,,,,sfx]=beats[index];
    $('talker').textContent=speaker;
    $('dive-phase').textContent=phase;
    $('speech').textContent=line;
    $('visual-cue').textContent=description;
    button.textContent=label;
    $('prev-beat').disabled=!index;
    $('face').hidden = !globalThis.CoveCels?.portrait($('face'),speaker==='Wink',key);
    dialog.classList.toggle('shore',index<3||index===beats.length-1);
    dialog.classList.toggle('on-land',index<2);
    to=toPose(beats[index]);
    from=(initial||!current||reduce.matches)?to:current;
    tick=0;epoch=performance.now();
    sound?.cue(key,sfx);
    size();
  }
  function start(free) {
    if (active || world.stopped) return;
    show('swim-hud',free);show('swim-nav',free);show('instruments',free);
    show('lines',!free);show('rails',!free);show('audio-toggle',!free&&!!sound);
    dialog.classList.toggle('swimming',free);
    dialog.classList.toggle('roaming',free);
    dialog.style.setProperty('--bar','0px');
    dialog.classList.remove('shore','on-land');
    dialog.showModal();
    stamp=lastRender=lastPaint=width=height=0;
    active=true;
    if (free) {
      $('swim-tip').textContent='Hold to swim · Drag to steer';
      $('swim-warning').textContent='';
      swimmer=createSpringSwim(world,ui,finish);
      $('foreground').hidden=true;
    } else {
      $('foreground').hidden=false;
      change(index,true);
    }
    world.enter(size,free);
    if (free) world.canvas.focus({preventScroll:true});
    else button.focus({preventScroll:true});
    animation=requestAnimationFrame(frame);
  }
  function finish(done=false) {
    if(!active) return;
    active=false; cancelAnimationFrame(animation);
    sound?.stop();
    swimmer?.dispose();swimmer=null;
    if(dialog.open)dialog.close();
    world.exit();
    if (done)index=0;
    $('tour-label').textContent=index?'Resume with Bubbles':'Adventure with Bubbles';
    if (!world.stopped) $('book').focus({preventScroll:true});
  }
  button.onclick=()=>index===beats.length-1?finish(true):change(index+1);
  $('prev-beat').onclick=()=>change(Math.max(0,index-1));
  $('exit-beat').onclick=$('exit-swim').onclick=()=>finish();
  dialog.oncancel=e=>{e.preventDefault();finish();};
  dialog.onclose=()=>{if(!dialog.open)finish();};
  const resize=new ResizeObserver(()=>{if(active)size();});
  resize.observe(deck);
  function visibility(){stamp=0;}
  document.addEventListener('visibilitychange',visibility);
  return {
    start(free) {
      try { start(free); }
      catch (error) { finish(); throw error; }
    },
    finish,
    reset(){index=0; $('tour-label').textContent='Adventure with Bubbles';},
    dispose(){
      finish(); resize.disconnect(); document.removeEventListener('visibilitychange',visibility);
      button.onclick=$('prev-beat').onclick=$('exit-beat').onclick=$('exit-swim').onclick=null;
      dialog.oncancel=dialog.onclose=null;
    }
  };
}

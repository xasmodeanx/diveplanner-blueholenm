// One load, one camera. Every interaction changes the pose or clipping on this scene.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const message = get('message');
  if (!message || document.documentElement.dataset.edition !== '8') {
    if (message) {
      message.hidden = false;
      message.querySelector('p').textContent = 'Explore was updated. Reload for the new model.';
      message.querySelector('a').href = './?edition=8';
    }
    return;
  }
  const canvas = document.querySelector('canvas');
  const zoom = document.querySelector('.zoom');
  const tools = document.querySelector('.tools');
  const note = document.querySelector('dialog');
  const cut = get('cut'), focus = get('focus'), reset = get('reset'), rail = get('rail');
  let stopped = false;
  get('about').onclick = () => { note.showModal(); note.scrollTop = 0; get('close').focus(); };
  get('back').onclick = get('close').onclick = () => note.close();
  note.onclose = () => get('about').focus();

  function fail(text) {
    stopped = true;
    canvas.hidden = tools.hidden = zoom.hidden = rail.hidden = true;
    cut.disabled = reset.disabled = true;
    get('message').hidden = false;
    get('message').querySelector('p').textContent = text;
  }

  async function load(model) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('./explore/blue-hole.glb?revision=' + model.digest.slice(0,12),
        {signal:controller.signal, mode:'same-origin',redirect:'error'});
      if (!response.ok) throw Error('Model unavailable');
      const reader = response.body.getReader();
      const bytes = new Uint8Array(model.size);
      let used = 0;
      for (;;) {
        const {value,done} = await reader.read();
        if (done) break;
        if (used + value.length > bytes.length) {
          controller.abort();
          throw Error('Extra model data');
        }
        bytes.set(value,used);
        used += value.length;
      }
      if (used !== bytes.length) throw Error('Truncated model');
      return await model.decode(bytes.buffer);
    } finally {
      clearTimeout(timer);
    }
  }

  function show(T, model, data) {
    const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    const ratio = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(ratio);
    renderer.localClippingEnabled = true;
    if (!renderer.capabilities.isWebGL2 &&
        (!renderer.extensions.get('OES_element_index_uint') || !renderer.extensions.get('OES_standard_derivatives')))
      throw Error('Missing mesh or shader capability');
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36,1,.04,600);
    const orbit = new T.OrbitControls(camera,canvas);
    orbit.minDistance = 1.4;
    orbit.maxPolarAngle = Math.PI - .03;
    orbit.minPolarAngle = .005;
    orbit.rotateSpeed = .68;
    const clip = window.buildBasin(T,model,data,scene,ratio);
    const {cx,cz} = model;
    const end = model.lowPoint(data.positions);
    let homeDistance, frame = 0;
    const cancel = () => { cancelAnimationFrame(frame); frame = 0; };
    const displacement = new T.Vector3();
    function constrain() {
      // Keep the orbit target on the site after touch, keyboard and trackpad pans.
      const target = orbit.target;
      displacement.set(T.MathUtils.clamp(target.x,cx-20,cx+20),
        T.MathUtils.clamp(target.y,end[1],0),T.MathUtils.clamp(target.z,cz-17,cz+17)).sub(target);
      if (displacement.lengthSq()) {
        target.add(displacement);
        camera.position.add(displacement);
      }
    }
    function draw() {
      if (stopped || !homeDistance) return;
      constrain();
      renderer.render(scene,camera);
      if (renderer.info.programs.some(p => p.diagnostics?.runnable === false))
        return fail('3D graphics could not draw the complete model. Reload to try again.');
      focus.value = 100*orbit.target.y/end[1];
      const depth = Math.round(-orbit.target.y);
      const percent = +focus.value;
      get('level').textContent = depth ? ' · ≈'+depth+' m' : ' · 0 m';
      const level = depth ? 'about ' + depth + (depth === 1 ? ' metre' : ' metres') + ' below the surface' :
        'near the surface';
      focus.setAttribute('aria-valuetext',percent === 0 ? 'Near the surface' :
        percent === 100 ? 'Near the lowest captured rock, ' + level : percent + '% down, ' + level);
      // World-anchored depth ticks. Suppress them if they would cross or sit behind the hill.
      const {width:w,height:h} = canvas.getBoundingClientRect();
      let top = -Infinity;
      const distance = camera.position.distanceTo(orbit.target);
      rail.hidden = !cutActive() || camera.position.x - cx < distance*.48 ||
        Math.abs(camera.position.y - orbit.target.y) > distance*.85;
      Array.from(rail.children).forEach((span,i) => {
        const p = new T.Vector3(cx,-i*10,cz+16.7).project(camera);
        const x = (1+p.x)*w*.5, y = (1-p.y)*h*.5;
        const hide = p.z>=1 || p.z<=-1 || x<0 || x>w-8 || y<10 || y>h-10 || y-top<32;
        span.hidden = hide;
        span.style.transform = 'translate(calc('+Math.max(55,x)+'px - 100%),calc('+y+'px - 50%))';
        if (!hide) top = y;
      });
    }

    function resize() {
      if (stopped) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const old = homeDistance;
      const aspect = camera.aspect = w/h;
      homeDistance = Math.max(45,45.5/aspect) / (2*Math.tan(camera.fov*Math.PI/360));
      orbit.maxDistance = 2.25 * homeDistance;
      renderer.setSize(w,h,false);
      camera.updateProjectionMatrix();
      if (old) {
        camera.position.sub(orbit.target).multiplyScalar(homeDistance/old).add(orbit.target);
        orbit.update();
        draw();
      } else home();
    }
    function cutActive() { return cut.getAttribute('aria-pressed') === 'true'; }
    const fill = get('fill');
    fill.onclick = () => {
      fill.setAttribute('aria-pressed', String(fill.getAttribute('aria-pressed') !== 'true'));
      section(cutActive());
    };
    function section(active) {
      cut.setAttribute('aria-pressed',String(active));
      cancel();
      const filled = fill.getAttribute('aria-pressed') === 'true';
      get('gesture').textContent = filled ? 'Drag to rotate · Pinch to zoom' : 'Gaps show missing rock data';
      clip(active,filled);
      draw();
    }
    function home() {
      fill.setAttribute('aria-pressed','true');
      cancel();
      orbit.target.set(cx,-10,cz);
      camera.position.set(1,.64,.20).setLength(homeDistance).add(orbit.target);
      orbit.update();
      section(true);
    }
    function move(turn,tilt=0,scale=1) {
      cancel();
      const pose = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      pose.theta += turn;
      pose.phi = T.MathUtils.clamp(pose.phi + tilt,orbit.minPolarAngle,orbit.maxPolarAngle);
      pose.radius *= scale;
      camera.position.setFromSpherical(pose).add(orbit.target);
      orbit.update();
    }
    function pointAt(fraction) {
      const depth = -end[1] * fraction;
      const f = T.MathUtils.smoothstep(depth,10,-end[1]);
      return new T.Vector3(cx+(end[0]-cx)*f,-depth,cz+(end[2]-cz)*f);
    }
    function travel(fraction, animate) {
      cancel();
      const start = orbit.target.clone();
      const from = start.y / end[1];
      const offset = start.sub(pointAt(from));
      const to = t => {
        const target = pointAt(from+(fraction-from)*t);
        // Slider scrubs preserve a manual horizontal pan. The named endpoints recenter.
        target.addScaledVector(offset,animate ? 1-t : 1);
        camera.position.sub(orbit.target).add(target);
        orbit.target.copy(target);
        orbit.update();
      };
      if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return to(1);
      const startTime = performance.now();
      function glide(now) {
        if (stopped) return;
        const t = T.MathUtils.smoothstep(now-startTime,0,550);
        to(t);
        frame = t < 1 ? requestAnimationFrame(glide) : 0;
      }
      frame = requestAnimationFrame(glide);
    }
    function pan(x,y) {
      cancel();
      const delta = new T.Vector3(x,y,0).applyQuaternion(camera.quaternion);
      delta.multiplyScalar(camera.position.distanceTo(orbit.target)*.065);
      camera.position.add(delta);
      orbit.target.add(delta);
      orbit.update();
    }
    const actions = {
      ArrowLeft:() => move(-.26),ArrowRight:() => move(.26),
      ArrowUp:() => move(0,-.22),ArrowDown:() => move(0,.22),
      '+':() => move(0,0,.78),'-':() => move(0,0,1/.78),Home:home
    };
    canvas.onkeydown = e => {
      if (!Object.hasOwn(actions,e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (e.shiftKey && e.key.startsWith('Arrow'))
        pan(...({ArrowUp:[0,1],ArrowDown:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]})[e.key]);
      else actions[e.key]();
    };
    get('left').onclick = actions.ArrowLeft;
    get('right').onclick = actions.ArrowRight;
    get('in').onclick = actions['+'];
    get('out').onclick = actions['-'];
    get('surface').onclick = () => travel(0,true);
    get('floor').onclick = () => travel(1,true);
    focus.oninput = () => travel(+focus.value/100,false);
    orbit.addEventListener('start',cancel);
    get('up').onclick = actions.ArrowUp;
    get('down').onclick = actions.ArrowDown;
    reset.onclick = home;
    cut.onclick = () => section(!cutActive());
    get('message').hidden = true;
    canvas.hidden = tools.hidden = zoom.hidden = false;
    cut.disabled = reset.disabled = false;
    resize();
    orbit.addEventListener('change',draw);
    new ResizeObserver(resize).observe(canvas);
  }
  canvas.addEventListener('webglcontextlost',() => fail('3D graphics stopped. Reload to try again.'));
  async function start() {
    if (!window.THREE || !window.BlueHole || !window.buildBasin)
      return fail('The 3D viewer couldn’t load. Reload to try again.');
    let timer;
    try {
      await Promise.race([import('../vendor/OrbitControls.js'),new Promise((_,reject) => {
        timer = setTimeout(reject,30000);
      })]);
    } catch { return fail('Rotation controls couldn’t load. Reload to try again.'); }
    finally { clearTimeout(timer); }
    let data;
    try { data = await load(window.BlueHole); }
    catch { return fail('The model couldn’t load. Reload to try again.'); }
    if (!stopped) {
      try { show(window.THREE,window.BlueHole,data); }
      catch { fail('3D graphics are unavailable. Try a WebGL browser or reload.'); }
    }
  }
  start();
})();

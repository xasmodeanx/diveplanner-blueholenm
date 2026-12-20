// BH-010 · Display one reconstruction in its own camera coordinates.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  const surfaces = {
    wall: { title:'Morning wall', file:'morning-wall.json', digest:'b90d18ef694914a4a3358c750d7f50b3d7def2059b1f6e53e783b555a5930d89' },
    basin: { title:'Basin size' },
    ledges: { title:'Rock ledges', file:'rock-ledges.json', digest:'cfd0afb4ad286519b543623b8f939e058fe6224823c0152e25d4a2227ce13c38' },
    slope: { title:'Rocky slope', file:'rock-slope.json', digest:'95f3edee7c51e61fe93b51801024c6f8900649694f4a57c755d6a41505cf07cf' }
  };
  const choice = new URLSearchParams(location.search).get('view');
  const id = Object.hasOwn(surfaces, choice) ? choice : 'ledges';
  const basin = id === 'basin';
  const current = surfaces[id];
  get(id).setAttribute('aria-current', 'page');
  document.title = current.title + ' · Explore Blue Hole';
  const dialog = document.querySelector('dialog');
  const tools = document.querySelector('.tools');
  const buttons = document.querySelectorAll('[data-mode]');
  const cut = get('cut');
  const hint = basin ? 'Historical estimates · Rings show widths only.' : 'Gaps show missing data. For visual review only.';
  let failed = false;
  if (id === 'wall') get('scope').textContent = 'Morning dive · Scale unknown';
  if (basin) {
    canvas.setAttribute('aria-label', 'Size comparison of two historical widths and depth. Arrow keys rotate. Plus and minus zoom.');
    get('scope').textContent = '1999 size diagram · Wall shape unknown';
    get('sizes').hidden = false;
    get('notes').hidden = true;
    get('history').hidden = false;
    get('heading').textContent = 'Basin size';
    get('edition').textContent = 'June 1999 · Blue Hole';
    get('note').textContent = hint;
    buttons.forEach((b, i) => { b.textContent = ['Orbit', 'Side', 'Top'][i]; });
  }
  get('about').onclick = () => dialog.showModal();
  get('close').onclick = () => dialog.close();

  /** Replace an unusable view with a reload path. Keep the field notes. */
  function fail(reason) {
    failed = true;
    canvas.hidden = tools.hidden = get('controls').hidden = true;
    get('message').hidden = false;
    get('message').querySelector('p').textContent = reason;
    get('note').textContent = hint;
    get('counts').textContent = '';
  }

  /** Fetch only this edition's numeric asset. Detect mixed revisions or damage. */
  async function load() {
    if (basin) return {};
    const response = await fetch('./explore/' + current.file);
    if (!response.ok) throw Error('Missing model');
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > 3000000) throw Error('Oversize');
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
    if (hex !== current.digest) throw Error('Edition');
    return readFragment(JSON.parse(new TextDecoder().decode(bytes)));
  }

  /** Use one immutable surface for all modes. Render only on interaction or resize. */
  function show({ positions, indices, width, colors }) {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.localClippingEnabled = true;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, .01, 80);
    const orbit = new T.OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.maxPolarAngle = Math.PI * .95;
    orbit.minPolarAngle = basin ? .00001 : Math.PI * .05;
    let select;
    if (basin) {
      scene.add(sizeStudy(T));
      select = value => {
        const pose = value === 'mesh' ? [0,0,1] : value === 'slice' ? [0,1,0] : [.45,.58,1];
        camera.position.set(...pose).setLength(distance || 4);
        orbit.update();
        draw();
      };
    } else {
      select = buildFragment(T, scene, positions, indices, width, draw, colors);
    }
    function draw() {
      if (!failed) renderer.render(scene, camera);
    }
    // Keep model-relative zoom through rotation of the phone.
    let distance;
    function resize() {
      if (failed) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const zoom = distance ? camera.position.length() / distance : 1;
      camera.aspect = w / h;
      distance = (basin ? 3.85 : 3.62) / Math.min(1, camera.aspect);
      orbit.minDistance = .7;
      orbit.maxDistance = Math.max(12, distance * 2);
      camera.position.setLength(distance * zoom);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      orbit.update();
      draw();
    }

    function mark(value) {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.mode === value));
    }
    function mode(value) {
      mark(value);
      select(value);
    }
    function reset() {
      cut.value = '50';
      camera.position.set(...(id === "wall" ? [0, .08, 1] : [-.32, .62, 1])).setLength(distance || 4);
      orbit.update();
      mode('surface');
    }
    /** Keyboard and single-tap alternatives to orbit and pinch. */
    function move(turn, tilt = 0, factor = 1) {
      if (basin && (turn || tilt)) mark('surface');
      const s = new T.Spherical().setFromVector3(camera.position);
      s.theta += turn;
      s.phi = T.MathUtils.clamp(s.phi + tilt, orbit.minPolarAngle, orbit.maxPolarAngle);
      s.radius *= factor;
      camera.position.setFromSpherical(s);
      orbit.update();
    }
    const actions = {
      ArrowLeft: () => move(-.28), ArrowRight: () => move(.28),
      ArrowUp: () => move(0, -.2), ArrowDown: () => move(0, .2),
      '+': () => move(0, 0, .8), '-': () => move(0, 0, 1.25), Home: reset
    };
    canvas.onkeydown = e => {
      if (Object.hasOwn(actions, e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        actions[e.key]();
      }
    };
    get('left').onclick = actions.ArrowLeft;
    get('right').onclick = actions.ArrowRight;
    get('closer').onclick = actions['+'];
    get('farther').onclick = actions['-'];
    get('reset').onclick = reset;

    for (const b of buttons) b.onclick = () => mode(b.dataset.mode);
    if (basin) {
      let direction;
      orbit.addEventListener('start', () => { direction = camera.position.clone().normalize(); });
      orbit.addEventListener('change', () => {
        if (direction && direction.angleTo(camera.position) > .001) mark('surface');
      });
      orbit.addEventListener('end', () => { direction = null; });
    }
    orbit.addEventListener('change', draw);
    get('message').hidden = true;
    canvas.hidden = tools.hidden = get('controls').hidden = false;
    reset();
    resize();
    new ResizeObserver(resize).observe(canvas);
  }

  /** Build the fragment layers once. Return the mode switch for these layers. */
  function buildFragment(T, scene, positions, indices, width, draw, rock) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    geo.setIndex(new T.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    const color = new T.Color();
    const colors = new Float32Array(positions.length);
    const low = new T.Color(0x205877), high = new T.Color(0xffcd83);
    for (let i = 0; i < positions.length; i += 3) {
      const mix = .48 + .41 * positions[i+1] + .16 * positions[i+2];
      color.lerpColors(low, high, Math.min(1, Math.max(0, mix))).toArray(colors, i);
    }
    const natural = new T.BufferAttribute(Float32Array.from(rock, x => (x / 255) ** .72), 3);
    const relief = new T.BufferAttribute(colors, 3);
    geo.setAttribute('color', natural);
    const surface = new T.MeshPhongMaterial({
      vertexColors:true, side:T.DoubleSide, specular:0x18383c, shininess:18,
      polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1
    });
    const wire = new T.MeshBasicMaterial({ wireframe:true, color:0xc3fff1, transparent:true, opacity:.56 });
    const mesh = new T.Mesh(geo, surface);
    const lines = new T.Mesh(geo, wire);
    const plane = new T.Plane(new T.Vector3(-1, 0, 0), 0);
    const band = new T.Mesh(geo, new T.MeshBasicMaterial({
      color:0xffb441, side:T.DoubleSide,
      clippingPlanes:[plane, new T.Plane(new T.Vector3(1, 0, 0), 0)]
    }));
    lines.visible = band.visible = false;
    scene.add(mesh, lines, band, new T.HemisphereLight(0xd9ffff, 0x507c91, .66));
    const key = new T.DirectionalLight(0xffe9c9, .68);
    key.position.set(-3, 4, 2);
    const rim = new T.DirectionalLight(0x63efff, .32);
    rim.position.set(1, 2, -3);
    scene.add(key, rim);

    get('counts').textContent = (positions.length / 3).toLocaleString('en-US') + ' points · ' +
      (indices.length / 3).toLocaleString('en-US') + ' triangles';
    function slice() {
      plane.constant = (cut.valueAsNumber / 100 - .5) * width;
      band.material.clippingPlanes[1].constant = .045 - plane.constant;
      draw();
    }
    cut.oninput = slice;
    return value => {
      geo.setAttribute('color', value === 'surface' ? natural : relief);
      lines.visible = value === 'mesh';
      band.visible = value === 'slice';
      cut.parentElement.hidden = !band.visible;
      surface.clippingPlanes = band.visible ? [plane] : [];
      surface.needsUpdate = true;
      surface.color.setHex(lines.visible ? 0x274a60 : 0xffffff);
      get('note').textContent = band.visible ? 'Gold marks the artificial cut. Gaps show missing data.' : hint;
      slice();
    };
  }

  canvas.addEventListener('webglcontextlost', () => fail('3D graphics stopped. Reload to try again.'));
  // The legacy controls require THREE at evaluation time.
  async function start() {
    if (!window.THREE) return fail('3D graphics could not load. Reload to try again.');
    try {
      await import('../vendor/OrbitControls.js');
    } catch {
      return fail('Rotation controls could not load. Reload to try again.');
    }
    load().then(data => {
      try { show(data); }
      catch { fail('3D graphics are unavailable. Try a WebGL browser or reload.'); }
    }, () => fail('This fragment could not load. Reload to try again.'));
  }
  start();
})();

// BH-010 · Display one reconstruction in its own camera coordinates.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  const surfaces = {
    wall: { title:'Morning wall', file:'morning-wall.json', digest:'b90d18ef694914a4a3358c750d7f50b3d7def2059b1f6e53e783b555a5930d89' },
    outcrop: { title:'Outcrop', file:'exit-rim.json', digest:'a45f5ad4cd2a2e06a5f62144c753ee5ec93e9163685d4488fdd3fb4ee31adb36' },
    masonry: { title:'Stonework', file:'entry-rim.json', digest:'5d0e88d49b39fc05861e56fc7ef550859999ba3243870756d559fe5d13551bf6' },
    steps: { title:'Stairs', file:'steps.json', digest:'9ee8b6a2168cefe4fd97d3b7559eba209ffc9bc610635f66bafef7b489b8e1d3' },
    land: { title:'Land survey', file:'land.json', digest:'b222920a606032e4bba881c51c9aad5cf6acbc3969aab8889a6569020e7824f4' },
    basin: { title:'Basin size' },
    ledges: { title:'Rock ledges', file:'rock-ledges.json', digest:'cfd0afb4ad286519b543623b8f939e058fe6224823c0152e25d4a2227ce13c38' },
    slope: { title:'Rocky slope', file:'rock-slope.json', digest:'95f3edee7c51e61fe93b51801024c6f8900649694f4a57c755d6a41505cf07cf' }
  };
  const choice = new URLSearchParams(location.search).get('view');
  const id = Object.hasOwn(surfaces, choice) ? choice : 'ledges';
  const land = id === 'land';
  const basin = id === 'basin';
  const current = surfaces[id];
  const picker = get('views');
  if (!picker) {
    // An older cached page may load this script during a Pages update.
    get('message').querySelector('p').textContent = 'Explore was updated. Reload to continue.';
    get('message').querySelector('a').href = '?edition=2&view=' + id;
    return;
  }
  const navigate = value => { location.search = '?view=' + encodeURIComponent(value); };
  picker.value = id;
  window.addEventListener('pageshow', () => { picker.value = id; });
  picker.onchange = () => navigate(picker.value);
  get('next').onclick = () => navigate(picker.options[(picker.selectedIndex + 1) % picker.length].value);
  canvas.setAttribute('aria-label', current.title + '. Arrow keys rotate. Plus and minus zoom.');
  get('heading').textContent = current.title;
  document.title = current.title + ' · Explore Blue Hole';
  const dialog = document.querySelector('dialog');
  const tools = document.querySelector('.tools');
  const buttons = document.querySelectorAll('[data-mode]');
  const cut = get('cut');
  let hint = basin ? 'Historical estimates · Rings show widths only.' : 'Gaps show missing data. For visual review only.';
  let failed = false;
  const sources = {
    ledges:'Rock ledges underwater, from the afternoon dive.',
    slope:'A rocky slope underwater, from the afternoon dive.',
    wall:'A section of the wall underwater, from the morning dive. Its outer edges may appear stretched.',
    masonry:'Stonework above water near the entry, from the morning recording.',
    outcrop:'The rocky outcrop above water, from the afternoon recording.'
  };
  if (Object.hasOwn(sources, id)) {
    get('origin').textContent = sources[id] + ' We reconstructed the surface by matching points in several frames of 360° video.';
  }
  if (id === 'masonry' || id === 'outcrop') get('scope').textContent = 'Above water · 2026 · Scale unknown';
  if (id === 'steps') {
    get('scope').textContent = '2026 video fit · Scale unknown';
    buttons[0].textContent = 'Surface';
    get('origin').textContent = 'Six visible edges in the morning video helped us fit five rises between the wall and the center rail.';
    get('appearance').textContent = 'The model assumes equal steps. Color is illustrative. The rail, the rest of the stairway and hidden surfaces are omitted.';
    get('limits').textContent = 'The full width and physical dimensions are unknown. This model cannot establish current access.';
    hint = 'Five fitted rises · Only part of the stairway is shown.';
    get('note').textContent = hint;
  }
  if (land) {
    get('scope').textContent = '2016 lidar · Gold bar = 10 m';
    get('edition').textContent = 'October 2016 · USGS 3DEP';
    buttons[0].textContent = 'Land';
    get('origin').textContent = 'Airborne lasers measured elevations around Blue Hole on October 5, 2016. This view predates the reported wall collapse in 2024.';
    get('appearance').textContent = 'Colors indicate elevation. Teal marks low ground. In Land view, contour lines follow one-metre elevation intervals. The gold bar spans 10 metres east to west. Its arrow points to grid north. Heights and distances use the same scale.';
    get('limits').textContent = 'The survey includes nearly level returns over the pool. We excluded low points and long connections. Gaps may extend onto land. The opening cannot establish the shoreline or underwater shape.';
    hint = 'Historical ground only · Gaps include the pool and missing data.';
    get('note').textContent = hint;
    document.querySelector('label[for=cut]').textContent = 'Slice through land';
  }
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
  function show({ positions, indices, width, colors, scale, center }) {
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
      if (land) scene.add(surveyKey(T, scale, center));
      select = buildFragment(T, scene, positions, indices, width, draw, colors, scale, center);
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
      if (id === 'steps' || id === 'ledges') distance = Math.max(distance, 4.2);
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
      camera.position.set(...(land ? [.26,1.55,1] : id === 'steps' ? [.8,.75,1] : ['wall','masonry','outcrop'].includes(id) ? [0, .08, 1] : [-.32, .62, 1])).setLength(distance || 4);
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

  /** Ten grid metres along east and a shorter grid-north arrow beyond the crop. */
  function surveyKey(T, scale, center) {
    const group = new T.Group();
    const gold = new T.MeshBasicMaterial({color:0xffca63});
    function bar(x, z, w, depth) {
      const part = new T.Mesh(new T.BoxGeometry(w, .24, depth), gold);
      part.position.set(x, 2, z);
      group.add(part);
    }
    bar(0, 29, 10, .34);
    for (const x of [-5,0,5]) bar(x, 29, .16, 1.2);
    bar(-8, 29, .28, 3.8);
    const arrow = new T.Mesh(new T.ConeGeometry(.88,1.8,8), gold);
    arrow.rotation.x = -Math.PI / 2;
    arrow.position.set(-8,2,26.6);
    group.add(arrow);
    group.position.set(...center).multiplyScalar(-scale);
    group.scale.setScalar(scale);
    return group;
  }

  /** Build the fragment layers once. Return the mode switch for these layers. */
  function buildFragment(T, scene, positions, indices, width, draw, rock, scale, center) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    geo.setIndex(new T.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    let contours;
    if (land) {
      const contour = new T.BufferGeometry();
      const segments = readFragment.contours(positions, indices, scale, center[1]);
      contour.setAttribute('position', new T.Float32BufferAttribute(segments, 3));
      contours = new T.LineSegments(contour, new T.LineBasicMaterial({
        color:0x532d21, transparent:true, opacity:.72
      }));
      scene.add(contours);
    }
    const color = new T.Color();
    const colors = new Float32Array(positions.length);
    const low = new T.Color(0x205877), high = new T.Color(0xffcd83);
    for (let i = 0; i < positions.length; i += 3) {
      const mix = .48 + .41 * positions[i+1] + .16 * positions[i+2];
      color.lerpColors(low, high, Math.min(1, Math.max(0, mix))).toArray(colors, i);
    }
    const natural = new T.BufferAttribute(Float32Array.from(rock, x => (x / 255) ** (land ? 1.12 : .72)), 3);
    const relief = new T.BufferAttribute(colors, 3);
    geo.setAttribute('color', natural);
    const surface = new T.MeshPhongMaterial({
      flatShading:id === 'steps', vertexColors:true, side:T.DoubleSide, specular:0x18383c, shininess:18,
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
    scene.add(mesh, lines, band, new T.HemisphereLight(0xd9ffff, 0x507c91, land ? .49 : .66));
    const key = new T.DirectionalLight(0xffe9c9, land ? .49 : .68);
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
      if (contours) contours.visible = value === 'surface';
      geo.setAttribute('color', land || value === 'surface' ? natural : relief);
      lines.visible = value === 'mesh';
      band.visible = value === 'slice';
      cut.parentElement.hidden = !band.visible;
      surface.clippingPlanes = band.visible ? [plane] : [];
      surface.needsUpdate = true;
      surface.color.setHex(lines.visible ? 0x274a60 : 0xffffff);
      get('note').textContent = band.visible ? (land ? 'Gold marks the cut. Gaps include missing data.' : id === 'steps' ? 'Gold marks the artificial cut.' : 'Gold marks the cut. Gaps show missing data.') : hint;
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
    }, () => fail('This view could not load. Reload to try again.'));
  }
  start();
})();

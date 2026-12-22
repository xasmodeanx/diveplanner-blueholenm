// BH-010 · Explore separate evidence sets without introducing planning state.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  // These meshes share the floor's coordinates and have no separate menu items.
  const extensions = {
    rise: { file:'rising-rock.json', digest:'d8e7c28620f4d913c70a62517c77e66c0d06edc0dd3055387e2af5d4b04a37a6' },
    cross: { file:'cross-wall.json', digest:'316dcf3e5cf29ed545de858e53e55b1d6f2807eab9654d17cf3958cdac3bf4df' }
  };
  const surfaces = {
    terrain: { title:'Floor + wall', parts:['floor','rise','cross'] },
    floor: { title:'Dive floor', file:'floor.json', digest:'966b71c7c30eac3251bd6cd5b1c3295c6f730c34c4ff9ef6b85527db2f408340' },
    shore: { title:'Rim overview', parts:['masonry','steps','outcrop'] },
    wall: { title:'Morning wall', file:'morning-wall.json', digest:'b90d18ef694914a4a3358c750d7f50b3d7def2059b1f6e53e783b555a5930d89' },
    outcrop: { title:'Outcrop', file:'exit-rim.json', digest:'a45f5ad4cd2a2e06a5f62144c753ee5ec93e9163685d4488fdd3fb4ee31adb36' },
    masonry: { title:'Stonework', file:'entry-rim.json', digest:'5d0e88d49b39fc05861e56fc7ef550859999ba3243870756d559fe5d13551bf6' },
    steps: { title:'Stairs', file:'steps.json', digest:'9ee8b6a2168cefe4fd97d3b7559eba209ffc9bc610635f66bafef7b489b8e1d3' },
    land: { title:'Land survey', file:'land.json', digest:'b222920a606032e4bba881c51c9aad5cf6acbc3969aab8889a6569020e7824f4' },
    bottom: { title:'Bottom points', kind:'points', file:'bottom.json', digest:'bfe000e7adf502272d96613c9271ec94e8b03b22d6d6cf2722940323dd171caa' },
    basin: { title:'Basin size' },
    ledges: { title:'Rock ledges', file:'rock-ledges.json', digest:'cfd0afb4ad286519b543623b8f939e058fe6224823c0152e25d4a2227ce13c38' },
    slope: { title:'Rocky slope', file:'rock-slope.json', digest:'95f3edee7c51e61fe93b51801024c6f8900649694f4a57c755d6a41505cf07cf' }
  };
  const choice = new URLSearchParams(location.search).get('view');
  const id = Object.hasOwn(surfaces, choice) ? choice : 'terrain';
  const terrain = id === 'terrain';
  const floor = id === 'floor' || terrain;
  const shore = id === 'shore';
  const canPan = floor || shore;
  const land = id === 'land';
  const basin = id === 'basin';
  const current = surfaces[id];
  const cloud = current.kind === 'points';
  const picker = get('views');
  if (!picker || !Array.from(picker.options).some(o => o.value === 'terrain')) {
    // An older cached page may load this script during a Pages update.
    get('message').querySelector('p').textContent = 'Explore was updated. Reload to continue.';
    get('message').querySelector('a').href = '?edition=5&view=' + id;
    return;
  }
  const navigate = value => { location.search = '?edition=5&view=' + encodeURIComponent(value); };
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
  if (id === 'masonry' || id === 'outcrop') {
    get('scope').textContent = 'Above water · 2026 · Unscaled here';
    get('limits').textContent = 'This view shows one fragment. Rim overview estimates its position relative to the opposite shore. Do not use the estimate for navigation.';
  }
  if (id === 'steps') {
    get('scope').textContent = '2026 video fit · Unscaled here';
    buttons[0].textContent = 'Surface';
    get('origin').textContent = 'Six visible edges in the morning video helped us fit five rises between the wall and the center rail.';
    get('appearance').textContent = 'The model assumes equal steps. Color is illustrative. The rail, the rest of the stairway and hidden surfaces are omitted.';
    get('limits').textContent = 'The actual dimensions remain unverified. Rim overview shows an approximate placement. This model cannot establish current access.';
    hint = 'Five fitted rises · Only part of the stairway is shown.';
    get('note').textContent = hint;
  }
  if (canPan) {
    document.querySelector('.turn span').textContent = 'Drag to turn · Two fingers to pan or zoom';
    canvas.setAttribute('aria-label', current.title + '. Arrow keys rotate, Shift and arrows pan, plus and minus zoom. Home resets.');
  }
  if (shore) {
    get('scope').textContent = '2026 · Approximate scale · No waterline';
    get('next').setAttribute('aria-label','Next model, separate outcrop');
    get('origin').textContent = 'Eight shared landmarks put the morning entry and afternoon outcrop in the same view. We estimate about 25 metres horizontally between the centers of the stonework and outcrop.';
    get('appearance').textContent = 'Stone colors come from the video. The simple staircase shows a fit to five rises on one side of the rail. The model omits the rail, the rest of the steps and the terrain between the shores.';
    get('limits').textContent = 'Camera motion and a 2016 land survey suggest an entry opening about 2.4 metres wide. The fit is approximate, especially in height. No waterline or link to the dive floor has been established. Do not use this view for navigation.';
    hint = 'Patch centers ≈ 25 m apart horizontally. Gap unmapped.';
    get('note').textContent = hint;
    buttons.forEach((b, i) => { b.textContent = ['Overview','Entry','Outcrop'][i]; });
    document.querySelector('.modes').setAttribute('aria-label','Rim viewpoints');
  }
  if (terrain) {
    get('scope').textContent = '2026 · Estimated scale · Depth unknown';
    get('origin').textContent = 'Shared rock features let us place part of the morning wall beside the afternoon floor and slope. Morning wall is a separate reconstruction.';
    get('appearance').textContent = 'Rock shows colors from the video with adjusted lighting. Mesh reveals the triangles. Slice cuts all three layers together. The two labels locate features in the original floor study.';
    get('limits').textContent = 'Motion estimates from the two dives differ by about 10%. We used the afternoon estimate, checked against the dive profile. Depth, tilt and position relative to shore remain uncertain. Do not use this view for navigation.';
    hint = 'Gaps show missing data. Some patches may overlap.';
    get('note').textContent = hint;
    document.querySelector('label[for=cut]').textContent = 'Slice floor and wall';
  } else if (floor) {
    get('scope').textContent = '2026 · Estimated scale · Depth unknown';
    get('origin').textContent = 'Overlapping views from the afternoon dive revealed 13 parts of the rocky floor. We kept the pieces separate wherever evidence ran out.';
    get('appearance').textContent = 'Rock uses adjusted colors from the recording. Mesh shows the triangles. Slice cuts across them. The labels show approximate areas from the bottom study.';
    get('limits').textContent = 'Camera motion and the dive profile give a rough scale for these patches. The heights remain uncertain. This is only part of the floor. Do not use it to navigate a dive.';
    hint = 'Partial floor · Heights uncertain. Gaps show missing data.';
    get('note').textContent = hint;
    document.querySelector('label[for=cut]').textContent = 'Slice through floor';
  }
  if (cloud) {
    get('scope').textContent = 'Partial coverage · Unscaled here';
    get('origin').textContent = 'Matching features across 264 views from the afternoon dive gave us this partial picture of the bottom. Colors show height within this trial fit. Actual depths remain unknown.';
    get('appearance').textContent = 'Rocks adds the ledges and slope in their estimated positions. A second fit with 127 views reversed which patch appeared higher. Slice shows a moving band of points only.';
    get('limits').textContent = 'The floor study has a rough scale, but distances and depths here are unverified. This covers only part of the bottom. Do not use it to navigate a dive.';
    buttons.forEach((b, i) => { b.textContent = ['Points', 'Rocks', 'Slice'][i]; });
    document.querySelector('label[for=cut]').textContent = 'Move section';
    hint = 'Labels show approximate locations. Gaps show missing data.';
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
    document.querySelectorAll('.patch').forEach(node => { node.hidden = true; });
    canvas.hidden = tools.hidden = get('controls').hidden = true;
    get('message').hidden = false;
    get('message').querySelector('p').textContent = reason;
    get('note').textContent = hint;
    get('counts').textContent = '';
  }

  /** Fetch only this edition's numeric asset. Detect mixed revisions or damage. */
  async function load(asset = current) {
    if (asset === surfaces.basin) return {};
    if (asset.parts) {
      const list = await Promise.all(asset.parts.map(key => load(extensions[key] || surfaces[key])));
      if (asset === surfaces.terrain) return readFragment.together(list);
      return { parts:Object.fromEntries(asset.parts.map((key,i) => [key,list[i]])) };
    }
    const response = await fetch('./explore/' + asset.file);
    if (!response.ok) throw Error('Missing model');
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > 3000000) throw Error('Oversize');
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
    if (hex !== asset.digest) throw Error('Edition');
    return readFragment(JSON.parse(new TextDecoder().decode(bytes)), asset.kind);
  }

  /** Use one immutable surface for all modes. Render only on interaction or resize. */
  function show({ positions, indices, width, colors, scale, center, parts, layers }) {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas, antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.localClippingEnabled = true;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, .01, shore ? 220 : 80);
    const orbit = new T.OrbitControls(camera, canvas);
    orbit.enablePan = canPan;
    orbit.maxPolarAngle = Math.PI * .95;
    orbit.minPolarAngle = basin ? .00001 : Math.PI * .05;
    let select, markPatches, rimPose;
    if (shore) {
      const rim = readFragment.rim;
      const frame = buildRim(T, scene, parts);
      let preset;
      markPatches = patchLabels(T, camera, readFragment.metresPerOpening, [0,0,0], [
        ['Entry',rim.masonry.centroid,() => preset === 'surface'],
        ['Outcrop',rim.outcrop.centroid,() => preset === 'surface'],
        ['Stonework',rim.masonry.centroid,() => preset === 'mesh'],
        ['Fitted steps',rim.steps.centroid,() => preset === 'mesh']
      ]);
      select = value => {
        preset = value;
        rimPose = frame(value);
        get('note').textContent = value === 'mesh' ? 'Five estimated rises. The gap to the stonework is unmapped.' :
          value === 'slice' ? 'Afternoon outcrop · Edges mark the end of coverage.' : hint;
        resize(true);
      };
    } else if (basin) {
      scene.add(sizeStudy(T));
      select = value => {
        const pose = value === 'mesh' ? [0,0,1] : value === 'slice' ? [0,1,0] : [.45,.58,1];
        camera.position.set(...pose).setLength(distance || 4);
        orbit.update();
        draw();
      };
    } else if (cloud) {
      markPatches = patchLabels(T, camera, scale, center);
      select = buildPoints(T, scene, positions, width, draw, center, scale);
    } else {
      if (floor) {
        markPatches = patchLabels(T, camera, scale, center);
        const span = readFragment.floorSpan(width/scale);
        get('appearance').textContent += ' The patches span about ' + span + ' metres in the direction the slice moves.';
      }
      if (land) scene.add(surveyKey(T, scale, center));
      select = buildFragment(T, scene, layers || [{positions,indices,colors}], width, draw, scale, center);
    }
    function draw() {
      if (failed) return;
      renderer.render(scene, camera);
      if (markPatches) markPatches();
    }
    // Keep model-relative zoom through rotation of the phone.
    let distance, manual = false;
    if (shore) orbit.addEventListener('start', () => { manual = true; });
    function resize(reframe = false) {
      if (failed) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const zoom = distance && reframe !== true ? camera.position.distanceTo(orbit.target) / distance : 1;
      camera.aspect = w / h;
      if (shore) {
        const pose = rimPose(camera.aspect, camera.fov);
        distance = pose.range;
        if (reframe === true || !manual) {
          orbit.target.copy(pose.center);
          camera.position.copy(pose.direction).add(orbit.target);
        }
      } else distance = (basin ? 3.85 : 3.62) / Math.min(1, camera.aspect);
      if (terrain) distance = Math.max(3.78,distance*.95);
      else if (id === 'steps' || id === 'ledges' || cloud || floor) distance = Math.max(distance, 4.2);
      orbit.minDistance = shore ? .4 : .7;
      orbit.maxDistance = shore ? 140 : Math.max(12, distance * 2);
      camera.position.sub(orbit.target).setLength(distance * zoom).add(orbit.target);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      orbit.update();
      draw();
    }

    function mark(value) {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.mode === value));
    }
    function mode(value) {
      manual = false;
      mark(value);
      select(value);
    }
    function reset() {
      if (shore) return mode('surface');
      cut.value = '50';
      orbit.target.set(0,0,0);
      const pose = {
        terrain:[-.55,.74,1], bottom:[.1,1.25,1], floor:[.14,1.35,1], land:[.26,1.55,1], steps:[.8,.75,1],
        wall:[0,.08,1], masonry:[0,.08,1], outcrop:[0,.08,1]
      };
      camera.position.set(...(pose[id] || [-.32,.62,1])).setLength(distance || 4);
      orbit.update();
      mode('surface');
    }
    /** Keyboard and single-tap alternatives to orbit and pinch. */
    function move(turn, tilt = 0, factor = 1) {
      if (shore) manual = true;
      if (basin && (turn || tilt)) mark('surface');
      const s = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      s.theta += turn;
      s.phi = T.MathUtils.clamp(s.phi + tilt, orbit.minPolarAngle, orbit.maxPolarAngle);
      s.radius *= factor;
      camera.position.setFromSpherical(s).add(orbit.target);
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
        if (canPan && e.shiftKey && e.key.startsWith('Arrow')) {
          manual = true;
          const v = {ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
          const delta = new T.Vector3(...v,0).applyQuaternion(camera.quaternion)
            .multiplyScalar(.05 * camera.position.distanceTo(orbit.target));
          camera.position.add(delta);
          orbit.target.add(delta);
          orbit.update();
          draw();
        } else actions[e.key]();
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
    if (canPan) {
      const anchor = new T.Vector3(0,0,shore ? 12 : 0);
      const limit = shore ? 18 : 1.4;
      orbit.addEventListener('change', () => {
        if (orbit.target.distanceTo(anchor) <= limit) return;
        camera.position.sub(orbit.target);
        orbit.target.sub(anchor).setLength(limit).add(anchor);
        camera.position.add(orbit.target);
      });
    }
    orbit.addEventListener('change', draw);
    get('message').hidden = true;
    canvas.hidden = tools.hidden = get('controls').hidden = false;
    reset();
    if (!shore) resize();
    new ResizeObserver(() => resize()).observe(canvas);
  }

  /** Project the estimated patch centers with the same transform as the samples.
   * Keep labels outside the point data and hide them during sectioning. */
  function patchLabels(T, camera, scale, center, labels = [
      ['Ledges', readFragment.placements.ledges.centroid],
      ['Slope', readFragment.placements.slope.centroid]
    ]) {
    const patches = labels.map(([title, xyz, visible]) => {
      const node = document.createElement('span');
      node.className = 'patch';
      node.textContent = title;
      node.hidden = true;
      canvas.after(node);
      const at = new T.Vector3(...xyz).sub(new T.Vector3(...center)).multiplyScalar(scale);
      return { node, at, visible };
    });
    return () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const bounds = [];
      for (const {node, at, visible} of patches) {
        if (visible && !visible()) { node.hidden = true; continue; }
        const p = at.clone().project(camera);
        const x = (p.x + 1) * w / 2, y = (1 - p.y) * h / 2;
        const below = (shore && y < 48) || bounds.some(([a,b]) => Math.abs(a-x)<78 && Math.abs(b-y)<50 && y>=b-4);
        node.classList.toggle('below', below);
        node.hidden = !cut.parentElement.hidden || Math.abs(p.z)>1 ||
          x < 47 || x > w-47 || y < (below?8:48) || y > h-(below?48:8) ||
          (x>w-110 && y>h-(below?195:160)) || bounds.some(([a,b]) =>
            Math.abs(a-x)<14 && Math.abs(b-y)<14 || (!below && Math.abs(a-x)<78 && Math.abs(b-y)<50));
        if (!node.hidden) {
          node.style.left = x + 'px';
          node.style.top = y + 'px';
          bounds.push([x,y]);
        }
      }
    };
  }

  /** Keep all three pieces in local metres. Only the camera moves between
   * presets. Fit to the selected bounds and leave room for labels and tools. */
  function buildRim(T, scene, parts) {
    const boxes = {};
    let triangles = 0;
    for (const [key,mesh] of Object.entries(parts)) {
      const geo = new T.BufferGeometry();
      const p = readFragment.place(mesh, key, [0,0,0], readFragment.metresPerOpening, readFragment.rim);
      geo.setAttribute('position',new T.BufferAttribute(p,3));
      geo.setIndex(new T.BufferAttribute(mesh.indices,1));
      geo.computeBoundingBox();
      geo.computeVertexNormals();
      boxes[key] = geo.boundingBox;
      triangles += mesh.indices.length/3;
      const stairs = key === 'steps';
      if (!stairs) geo.setAttribute('color',new T.BufferAttribute(Float32Array.from(mesh.colors,x => (x/255)**.72),3));
      scene.add(new T.Mesh(geo,new T.MeshPhongMaterial({
        side:T.DoubleSide,vertexColors:!stairs,flatShading:stairs,
        color:stairs?0xbd8340:0xffffff,specular:0x122f39,shininess:14
      })));
    }
    get('counts').textContent = 'Three pieces · ' + triangles.toLocaleString('en-US') + ' triangles';
    const day = new T.DirectionalLight(0xfff0df,.70);
    day.position.set(-3,4,2);
    const fill = new T.DirectionalLight(0xc1e9ff,.47);
    fill.position.set(3,1,-3);
    scene.add(day,fill,new T.HemisphereLight(0xe6fbff,0x658090,.63));
    const entry = boxes.masonry.clone().union(boxes.steps);
    const entire = entry.clone().union(boxes.outcrop);
    return view => (aspect, fov) => {
      const all = view === 'surface', nearEntry = view === 'mesh';
      const bounds = all ? entire : nearEntry ? entry : boxes.outcrop;
      const center = bounds.getCenter(new T.Vector3());
      const pose = all ? (aspect>1.65 ? [1.3,1,-.16] : [.34,1.7,1]) :
        nearEntry ? [.08,.74,1] : [-.10,.14,-1];
      const direction = new T.Vector3(...pose).normalize();
      const side = new T.Vector3(0,1,0).cross(direction).normalize();
      const up = direction.clone().cross(side);
      const tangent = Math.tan(fov*Math.PI/360);
      let range = 0;
      for (const x of [bounds.min.x,bounds.max.x])
        for (const y of [bounds.min.y,bounds.max.y])
          for (const z of [bounds.min.z,bounds.max.z]) {
            const d = new T.Vector3(x,y,z).sub(center);
            range = Math.max(range,d.dot(direction)+Math.max(
              Math.abs(d.dot(side))/(aspect*(nearEntry && aspect>1 ? .60 : .8)),
              Math.abs(d.dot(up))/(all ? .84 : .9))/tangent);
          }
      return {center,direction,range};
    };
  }

  /** Draw the selected observations. Add the two original surfaces only on request. */
  function buildPoints(T, scene, positions, width, draw, center, scale) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    const display = new Float32Array(positions.length);
    const low = new T.Color(0x33d0d5), high = new T.Color(0xffcd77);
    for (let i = 0; i < positions.length; i += 3) {
      const height = Math.min(1, Math.max(0, .48 + 1.35 * positions[i+1]));
      new T.Color().lerpColors(low, high, height).toArray(display, i);
    }
    geo.setAttribute('color', new T.BufferAttribute(display, 3));
    const material = new T.PointsMaterial({sizeAttenuation:false, vertexColors:true});
    scene.add(new T.Points(geo, material));
    get('counts').textContent = (positions.length / 3).toLocaleString('en-US') + ' points';
    const selection = new T.BufferAttribute(new Uint16Array(positions.length / 3), 1);
    function section() {
      const members = readFragment.band(positions, (cut.valueAsNumber/100 - .5)*width, .08*width);
      selection.array.set(members);
      selection.needsUpdate = true;
      geo.setIndex(selection);
      geo.setDrawRange(0, members.length);
      get('note').textContent = members.length
        ? members.length + ' points in this band. Gaps show missing data.'
        : 'No points here. Move the slider or reset the view.';
      draw();
    }
    cut.oninput = section;
    // One shared request. Never show a late response over a different mode.
    let overlay, pending, mode;
    async function rocks() {
      const keys = ['ledges', 'slope'];
      const data = await Promise.all(keys.map(key => load(surfaces[key])));
      const group = new T.Group();
      data.forEach((mesh, i) => {
        const g = new T.BufferGeometry();
        const p = readFragment.place(mesh, keys[i], center, scale);
        g.setAttribute('position', new T.BufferAttribute(p, 3));
        g.setAttribute('color', new T.BufferAttribute(Float32Array.from(mesh.colors, v => (v/255)**.68), 3));
        g.setIndex(new T.BufferAttribute(mesh.indices, 1));
        g.computeVertexNormals();
        group.add(new T.Mesh(g, new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
      });
      group.add(new T.HemisphereLight(0xffffff,0x647f94,.62));
      const sun = new T.DirectionalLight(0xffebc3,.38);
      sun.position.set(-2,3,1);
      group.add(sun);
      scene.add(group);
      group.visible = false;
      return group;
    }
    function reveal() {
      if (failed || mode !== 'mesh') return;
      overlay.visible = true;
      material.size = 1.7;
      get('note').textContent = 'Trial fit · Which patch sits higher is unresolved.';
      draw();
    }
    return value => {
      mode = value;
      if (overlay) overlay.visible = false;
      material.size = value === 'surface' ? 2.8 : 4.2;
      cut.parentElement.hidden = value !== 'slice';
      if (value === 'slice') return section();
      geo.setIndex(null);
      geo.setDrawRange(0, positions.length/3);
      get('note').textContent = hint;
      if (value === 'mesh') {
        if (overlay) return reveal();
        get('note').textContent = 'Loading both rock surfaces…';
        if (!pending) pending = rocks().then(group => {
          overlay = group;
          reveal();
        }).catch(() => {
          pending = null;
          if (failed || mode !== 'mesh') return;
          buttons[0].click();
          get('note').textContent = 'Showing points. Tap Rocks to retry the surfaces.';
        });
      }
      draw();
    };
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

  /** One camera and one pair of section planes for every layer in this frame. */
  function buildFragment(T, scene, layers, width, draw, scale, center) {
    // The combined view looks toward rising rock at +X. Keep that side
    // of the cut. Every other surface retains its original clipping direction.
    const side = terrain ? 1 : -1;
    const plane = new T.Plane(new T.Vector3(side,0,0),0);
    const end = new T.Plane(new T.Vector3(-side,0,0),0);
    const switches = layers.map(layer => buildLayer(T, scene, layer, plane, end, scale, center));
    scene.add(new T.HemisphereLight(0xd9ffff, 0x507c91, land || floor ? .49 : .66));
    const key = new T.DirectionalLight(0xffe9c9, land || floor ? .49 : .68);
    key.position.set(-3, 4, 2);
    const rim = new T.DirectionalLight(0x63efff, .32);
    rim.position.set(1, 2, -3);
    scene.add(key, rim);
    const count = field => layers.reduce((n,m)=>n+m[field].length/3,0).toLocaleString('en-US');
    get('counts').textContent = count('positions') + ' points · ' + count('indices') + ' triangles';
    function slice() {
      plane.constant = -side * (cut.valueAsNumber / 100 - .5) * width;
      end.constant = .045 - plane.constant;
      draw();
    }
    cut.oninput = slice;
    return value => {
      for (const switchLayer of switches) switchLayer(value);
      cut.parentElement.hidden = value !== 'slice';
      const section = land ? 'Gold marks the cut. Gaps include missing data.' :
        id === 'steps' ? 'Gold marks the artificial cut.' : 'Gold marks the cut. Gaps show missing data.';
      get('note').textContent = value === 'slice' ? section : hint;
      slice();
    };
  }

  /** Each layer retains its own positions, colors, normals and local face indices. */
  function buildLayer(T, scene, {positions,indices,colors:rock}, plane, end, scale, center) {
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
    const natural = new T.BufferAttribute(Float32Array.from(rock, x => (x / 255) ** (land ? 1.12 : floor ? .83 : .72)), 3);
    const relief = new T.BufferAttribute(colors, 3);
    geo.setAttribute('color', natural);
    const surface = new T.MeshPhongMaterial({
      flatShading:id === 'steps', vertexColors:true, side:T.DoubleSide, specular:0x18383c, shininess:18,
      polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1
    });
    const wire = new T.MeshBasicMaterial({ wireframe:true, color:0xc3fff1, transparent:true, opacity:.56 });
    const mesh = new T.Mesh(geo, surface);
    const lines = new T.Mesh(geo, wire);
    const band = new T.Mesh(geo, new T.MeshBasicMaterial({
      color:0xffb441, side:T.DoubleSide,
      clippingPlanes:[plane,end]
    }));
    lines.visible = band.visible = false;
    scene.add(mesh,lines,band);
    return value => {
      if (contours) contours.visible = value === 'surface';
      geo.setAttribute('color', land || value === 'surface' ? natural : relief);
      lines.visible = value === 'mesh';
      band.visible = value === 'slice';
      surface.clippingPlanes = band.visible ? [plane] : [];
      surface.needsUpdate = true;
      surface.color.setHex(lines.visible ? 0x274a60 : 0xffffff);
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

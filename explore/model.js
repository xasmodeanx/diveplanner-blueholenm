// BH-005, BH-011. One right-handed frame. All positions and controls use metres.
(function (root) {
  'use strict';
  const digest = '559295c94e2687aa0fc4a7ef89f9d26ab28a70b30cb519a97c25481a35ad9667';
  const size = 5482116, vertices = 156195, faces = 248488;
  const terrain = 155411, terrainFaces = 246952;
  const land = 97118, original = 100422;
  const underwater = i => i < 93665 || (i >= original && i < terrain);
  // A quarter turn about Y for the central cut. Preserve every length and handedness.
  const plan = (x,z) => [z,-x];

  // A pinned, local GLB profile. Accept no external resources, transforms or alternate scenes.
  async function decode(buffer) {
    if (buffer.byteLength !== size) throw Error('Wrong model length');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
    if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') !== digest)
      throw Error('Wrong model revision');
    const view = new DataView(buffer);
    const header = view.getUint32(12, true);
    const start = 28 + header;
    const indices = new Uint32Array(buffer, start, faces * 3);
    const positions = new Float32Array(buffer, start + indices.byteLength, vertices * 3);
    const colors = new Uint8Array(buffer, start + indices.byteLength + positions.byteLength);
    if (view.getUint32(0,true) !== 0x46546c67 || view.getUint32(4,true) !== 2 ||
        start !== 1140 || colors.length !== vertices * 4 ||
        indices.some(i => i >= vertices) || !positions.every(v => Number.isFinite(v) && Math.abs(v) < 40))
      throw Error('Invalid geometry');
    // Rotate a copy. Leave the checked GLB available for independent verification.
    const oriented = positions.slice();
    for (let i=0; i<positions.length; i+=3) {
      oriented[i] = positions[i+2];
      oriented[i+2] = -positions[i];
    }
    return {indices, positions:oriented, colors};
  }

  // Approximate plan trace of the old opening, supplemented by 2026 entry controls.
  // Pairs are grid East, North offsets from (529840,3866490) except at the steps.
  const trace = [
    [6,3],[6.8,5.1],[6.5,7.2],[6.1,9.5],[6.3,12.5],[3.2,13],[1,12.9],[.6,14.6],
    [-.8,16],[-3,15.8],[-5,15.7],[-7,15.6],[-9.5,15.5],[-11.5,14],[-13.2,12.3],
    [-15,10.9],[-16.2,9.2],[-16.6,7],[-17.6,4.6],[-18,2.5],[-17.9,.6],[-17.6,-1.6],
    [-16.6,-3.5],[-15,-5.4],[-13.3,-7.1],[-11,-7.4],[-.3,-8.97],[1.2,-8.5],
    [2.7,-6.2],[3,-3.5],[3.8,-2],[4,.1],[5,1.2]
  ];
  const a = .98811789, b = .15369789;
  const opening = trace.map(([east,north]) => [
    -a * (east + 3.67) + b * (north + 7.99),
     b * (east + 3.67) + a * (north + 7.99)
  ]);
  opening.splice(26,0,[5.78,0],[2.4,0],[1.8,0],[1.14,-1.8],[-.25,-1.8],[-.25,0]);
  const rim = opening.map(([x,z]) => plan(x,z));
  // Area centroid in the horizontal plane. Keep it fixed through orbit, section and resize.
  function centroid(points) {
    let area = 0, u = 0, v = 0;
    points.forEach(([x,z],i) => {
      const [s,t] = points[(i + 1) % points.length];
      const w = x * t - s * z;
      area += w;
      u += (x + s) * w;
      v += (z + t) * w;
    });
    return [u / (3 * area), v / (3 * area)];
  }
  const [cx,cz] = centroid(rim);

  // Intersect only actual triangle edges. Do not close gaps or bridge adjacent observations.
  function section({positions:p,indices:f}, radius = Infinity) {
    const lines = [];
    // Equipment is clipped with the scene. Gold is reserved for the terrain.
    for (let i = 0; i < Math.min(f.length,3 * terrainFaces); i += 3) {
      const from = lines.length;
      let u = f[i + 2] * 3;
      for (let j = i; j < i + 3; j++) {
        const v = f[j] * 3;
        if ((p[u] < cx) !== (p[v] < cx)) {
          const w = (cx - p[u]) / (p[v] - p[u]);
          lines.push(cx, p[u + 1] + w * (p[v + 1] - p[u + 1]),
            p[u + 2] + w * (p[v + 2] - p[u + 2]));
        }
        u = v;
      }
      if (lines.length !== from && f[i] >= land && f[i] < original) {
        const a = lines[from+2], b = lines[from+5];
        const low = cz-radius, high = cz+radius;
        if (Math.min(a,b) > high || Math.max(a,b) < low) lines.length = from;
        else if (a !== b) {
          const y = lines[from+1], slope = (lines[from+4]-y)/(b-a);
          for (const j of [from,from+3]) {
            const z = Math.min(high,Math.max(low,lines[j+2]));
            lines[j+1] = y + slope * (z-a);
            lines[j+2] = z;
          }
        }
      }
    }
    return lines;
  }

  // Construction lines for orientation only. Each column starts on the approximate
  // opening. Angular samples from inside the pool accommodate overhangs. Keep the
  // original surface buffer entirely separate from this smooth, hatched estimate.
  function guide(positions) {
    const n = 96, rows = 36, level = 9, tau = 2 * Math.PI;
    const start = [], angles = [], bins = Array.from({length:n * (rows + 1)}, () => []);
    for (let i = 0; i < n; i++) {
      const dx = Math.cos(tau * i / n), dz = Math.sin(tau * i / n);
      let radius = Infinity;
      rim.forEach(([x,z],k) => {
        const [u,v] = rim[(k + 1) % rim.length];
        const den = dx * (v - z) - dz * (u - x);
        if (Math.abs(den) < 1e-10) return;
        const t = ((x - cx) * (v - z) - (z - cz) * (u - x)) / den;
        const q = ((x - cx) * dz - (z - cz) * dx) / den;
        if (q >= 0 && q <= 1 && t > 0) radius = Math.min(radius,t);
      });
      if (!Number.isFinite(radius)) throw Error('Rim projection');
      start.push(Math.hypot(radius,level));
      angles.push(Math.atan2(level, radius));
    }
    for (let k = 0; k < 3 * vertices; k += 3) {
      if (!underwater(k / 3)) continue;
      const x = positions[k] - cx, y = positions[k + 1] + level, z = positions[k + 2] - cz;
      const i = Math.round(n * (Math.atan2(z,x) / tau + 1)) % n;
      const elevation = Math.atan2(y,Math.hypot(x,z));
      const j = Math.round(rows * (angles[i] - elevation) / (angles[i] + Math.PI / 2));
      if (j > 0 && j <= rows) bins[j * n + i].push(Math.hypot(x,y,z));
    }
    function median(samples) {
      samples.sort((u,v) => u - v);
      return samples[Math.floor(samples.length / 2)];
    }
    const pole = median(bins.slice(-3 * n).flat());
    if (!Number.isFinite(pole)) throw Error('No floor reference');
    const anchor = bins.map(s => s.length >= 4 ? median(s) : 0);
    const radius = new Float64Array(bins.length);
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        radius[k] = j === 0 ? start[i] : j === rows ? pole :
          anchor[k] || start[i] + (pole - start[i]) * j / rows;
      }
    }
    // Relax missing angular bins. No additional measured points or depths are created.
    for (let loop = 0; loop < 160; loop++) {
      for (let j = 1; j < rows; j++) {
        for (let i = 0; i < n; i++) {
          const k = j * n + i;
          const sum = radius[k - n] + radius[k + n] +
            radius[k + (i ? -1 : n - 1)] + radius[k + (i < n - 1 ? 1 : 1 - n)];
          radius[k] = (sum + 3 * anchor[k]) / (anchor[k] ? 7 : 4);
        }
      }
    }
    const points = [], faces = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const angle = angles[i] - (angles[i] + Math.PI / 2) * j / rows;
        const r = radius[k] * Math.cos(angle);
        points.push(cx + r * Math.cos(tau * i / n), radius[k] * Math.sin(angle) - level,
          cz + r * Math.sin(tau * i / n));
        const next = (i + 1) % n + j * n;
        if (j < rows) faces.push(k, next, k + n);
        if (j < rows - 1) faces.push(k + n, next, next + n);
      }
    }
    // Columns along +/- Z follow the same plane as the real intersections.
    function profile(i) {
      return Array.from({length:rows + 1}, (_,j) => {
        const k = (j * n + i) * 3;
        return [cx,points[k + 1],points[k + 2]];
      });
    }
    return {positions:points, indices:faces, profile:profile(n/4).concat(profile(3*n/4).reverse().slice(1))};
  }

  // A cropped illustration of surrounding land. Where the old survey has holes,
  // a lined underlay interpolates between neighboring heights below the sampled faces.
  const extent = 19.5;
  function surround(positions,profile) {
    const rows = 15, n = 160;
    const ground = [], faces = [], ring = [];
    // Eight nearest ground samples, inverse squared horizontal distance.
    function height(x,z) {
      const nearest = [];
      for (let i = land * 3; i < original * 3; i += 3) {
        const d = (x - positions[i])**2 + (z - positions[i+2])**2;
        if (nearest.length === 8 && d >= nearest[7][0]) continue;
        let j = nearest.length;
        while (j && nearest[j-1][0] > d) j--;
        nearest.splice(j,0,[d,positions[i+1]]);
        if (nearest.length > 8) nearest.pop();
      }
      let num = 0, den = 0;
      for (const [d,h] of nearest) {
        const weight = 1 / (.08 + d);
        num += h * weight;
        den += weight;
      }
      return Math.max(.08,num / den - .15);
    }
    // Walk the rim by its own edges, including the recess by the steps.
    const subdivisions = rim.map(([x,z],i) => {
      const [u,v] = rim[(i+1) % rim.length];
      return Math.max(1,Math.ceil(Math.hypot(u-x,v-z)*n/85));
    });
    for (let i = 0; i < rim.length; i++) {
      const [x,z] = rim[i], [u,v] = rim[(i+1) % rim.length];
      for (let j = 0; j < subdivisions[i]; j++) {
        const f = j / subdivisions[i];
        ring.push([x+(u-x)*f,z+(v-z)*f]);
      }
    }
    const count = ring.length;
    for (let i = 0; i < count; i++) {
      const [x,z] = ring[i];
      const r = Math.hypot(x-cx,z-cz);
      for (let j = 0; j <= rows; j++) {
        const f = 1 + (extent/r-1) * j/rows;
        const u = cx+(x-cx)*f, v = cz+(z-cz)*f;
        ground.push(u,j ? height(u,v) : 0,v);
        if (j === rows) continue;
        const k = i*(rows+1)+j, l = (i+1)%count*(rows+1)+j;
        faces.push(k,l,k+1,k+1,l,l+1);
      }
    }
    // Flat section artwork behind the measured mesh. No triangles are added to the GLB.
    const top = [];
    for (const i of [0,profile.length-1]) {
      const z = profile[i][2], end = cz + (i === 0 ? extent : -extent);
      const edge = [];
      for (let j = 1; j <= rows; j++) {
        const v = z + (end-z)*j/rows;
        edge.push([cx,height(cx,v),v]);
      }
      top.push(edge);
    }
    const border = [...profile,...top[1],[cx,-28,cz-extent],[cx,-28,cz+extent],...top[0].reverse()];
    return {positions:ground, indices:faces, border};
  }

  // Centerlines of the GLB's two open frames. Each corner begins with twelve
  // points around a tube. The four floats that follow each frame have 86 each.
  function equipment(positions) {
    const rims = [], ties = [];
    function center(start,count) {
      const p = [0,0,0];
      for (let i=start*3; i<(start+count)*3; i++)
        p[i%3] += positions[i] / count;
      return p;
    }
    for (const base of [terrain,terrain+392]) {
      for (let i=0; i<4; i++) {
        const corner=center(base+12*i,12);
        rims.push(...corner,...center(base+12*((i+1)%4),12));
        ties.push(...corner,...center(base+48+86*i,86));
      }
    }
    return {rims,ties};
  }

  // Focus on a sampled point central to the deepest 60 cm of visible rock.
  // This is an endpoint for the camera, never a claim about maximum dive depth.
  function lowPoint(p) {
    const visible = i => underwater(i / 3) && p[i] <= cx;
    let y = Infinity, x = 0, z = 0, count = 0;
    for (let i = 0; i < 3 * vertices; i += 3)
      if (visible(i)) y = Math.min(y,p[i+1]);
    for (let i = 0; i < 3 * vertices; i += 3) {
      if (!visible(i) || p[i+1] > y+.6) continue;
      x += p[i];
      z += p[i+2];
      count++;
    }
    let closest = Infinity, index;
    for (let i = 0; i < 3 * vertices; i += 3) {
      if (!visible(i) || p[i+1] > y+.6) continue;
      const d = (p[i]-x/count)**2 + (p[i+2]-z/count)**2;
      if (d < closest) {
        closest = d;
        index = i;
      }
    }
    return Array.from(p.subarray(index,index+3));
  }

  const api = {lowPoint, surround, extent, guide, decode, digest, size, vertices, faces, underwater, land, original, terrain, terrainFaces, equipment, rim, cx, cz, section};
  if (typeof module !== 'undefined') module.exports = api;
  else root.BlueHole = api;
})(globalThis);

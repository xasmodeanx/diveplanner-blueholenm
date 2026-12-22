// BH-010. No geographic transform. The first camera looks along -Z with +Y up.
(function (root) {
  'use strict';

  /** Check the entire numeric payload before typed conversion. Throw on a bad
   * triangle, nonfinite value, unexpected field or size outside preview limits.
   * Return centered XYZ in uniform display units, byte RGB, indices and the X span. */
  function readFragment(data, kind = 'mesh') {
    const cloud = kind === 'points';
    if (!cloud && kind !== 'mesh') throw Error('Unknown geometry');
    const { positions: p, indices: f, colors: c } = data;
    if (Object.keys(data).sort().join() !== (cloud ? 'positions' : 'colors,indices,positions') ||
        !Array.isArray(p) || p.length < 9 || p.length > 150000 || p.length % 3)
      throw Error('Geometry format');
    if (!cloud && (!Array.isArray(f) || f.length < 3 || f.length > 300000 || f.length % 3))
      throw Error('Mesh format');
    if (!cloud && (!Array.isArray(c) || c.length !== p.length || c.some(x => !Number.isInteger(x) || x < 0 || x > 255)))
      throw Error('Invalid vertex colors');
    const lo = [Infinity, Infinity, Infinity], hi = lo.map(x => -x);
    for (let i = 0; i < p.length; i++) {
      const x = p[i], axis = i % 3;
      if (!Number.isFinite(x) || Math.abs(x) > 1000) throw Error('Bad vertex');
      lo[axis] = Math.min(lo[axis], x);
      hi[axis] = Math.max(hi[axis], x);
    }
    const center = lo.map((x, i) => (x + hi[i]) / 2);
    const span = hi.map((x, i) => x - lo[i]);
    if (span[0] < 1e-5) throw Error('No slice extent');
    const scale = 2 / Math.max(...span);
    const positions = Float32Array.from(p, (x, i) => (x - center[i % 3]) * scale);
    const result = { positions, scale, center, lo, hi, width:span[0]*scale };
    if (cloud) return result;
    for (let i = 0; i < f.length; i++) {
      const x = f[i];
      if (!Number.isInteger(x) || x < 0 || x >= p.length / 3) throw Error('Bad index');
      if (i % 3 === 2 && (x === f[i - 2] || x === f[i - 1] || f[i - 2] === f[i - 1]))
        throw Error('Repeated corner');
    }
    return { ...result, colors:Uint8Array.from(c), indices: Uint16Array.from(f) };
  }
  /** Reframe meshes which already share local axes. Keep each triangle list
   * private to its 16-bit buffer, including where pieces meet at a seam. */
  readFragment.together = function (meshes) {
    const lo = [0,1,2].map(i => Math.min(...meshes.map(m => m.lo[i])));
    const hi = [0,1,2].map(i => Math.max(...meshes.map(m => m.hi[i])));
    const center = lo.map((x,i) => (x+hi[i])/2);
    const scale = 2/Math.max(...hi.map((x,i) => x-lo[i]));
    const layers = meshes.map(mesh => ({
      indices:mesh.indices,
      colors:mesh.colors,
      positions:Float32Array.from(mesh.positions, (n,i) =>
        (n/mesh.scale + mesh.center[i%3] - center[i%3])*scale)
    }));
    return { layers, center, scale, width:(hi[0]-lo[0])*scale };
  };
  // Motion and profile estimate for the BHFLOOR surfaces. Round the
  // entire span along local X to the nearest five metres. No depth datum.
  readFragment.floorSpan = localX => 5 * Math.round(localX * 2 / 5);
  // Trial alignments from the 264-view fit. Rows act on raw column vectors.
  readFragment.placements = {
    ledges:{"M":[[0.1506598,-0.0189872,-0.0108996],[0.0218369,0.1248923,0.0842778],[-0.0015693,-0.0849652,0.1263176]],"T":[-0.991032,0.0937365,-1.106902],"centroid":[-0.92097,0.021292,-0.973151],"vertexMean":[-0.988575,-0.02,-0.764001]},
    slope:{"M":[[0.1742771,0.0185729,-0.0822132],[0.0007648,0.1884736,0.0441995],[0.0842815,-0.0401152,0.1695991]],"T":[0.991032,-0.0937365,1.106902],"centroid":[0.969402,-0.13143,0.94235],"vertexMean":[0.636343,-0.4089,2.003976]}
  };
  // BHSHORE1 uses its own origin and axes. The lidar and motion comparisons
  // support a trial horizontal scale. There is no depth datum or floor tie.
  readFragment.rim = {
    masonry:{"M":[[0.90975879,-0.01563692,-0.092289],[0.01327859,0.91415037,-0.02399182],[0.09265771,0.02252588,0.90957681]],"T":[1.72625454,-0.31265263,-0.0305262],"centroid":[1.740045,-0.27589,-0.0376]},
    outcrop:{"M":[[-0.29204644,-0.00562291,0.19597963],[-0.04617291,0.34369211,-0.05894533],[-0.19054578,-0.07466507,-0.28609122]],"T":[-0.0311915,0.33974491,10.01823849],"centroid":[0.163817,0.424285,10.085571]},
    steps:{"M":[[0.073402409,0.002137851,0.009133442],[-0.00195722,0.073956557,-0.001581386],[-0.009173847,0.001327058,0.073416505]],"T":[0.191883124,-0.757654838,-0.353123333],"centroid":[0.18826,-0.780918,-0.377148]}
  };
  readFragment.metresPerOpening = 2.4;
  /** Recover source coordinates from the normalized mesh, then apply the specified
   * registration and the common scale for that frame. */
  readFragment.place = function (mesh, key, center, scale, frame = readFragment.placements) {
    const {M, T} = frame[key];
    const out = new Float32Array(mesh.positions.length);
    for (let i = 0; i < out.length; i += 3) {
      for (let row = 0; row < 3; row++) {
        let n = T[row];
        for (let j = 0; j < 3; j++)
          n += M[row][j] * (mesh.positions[i+j] / mesh.scale + mesh.center[j]);
        out[i+row] = (n-center[row]) * scale;
      }
    }
    return out;
  };
  /** Select points within a moving band, in local X display units. */
  readFragment.band = function (positions, middle, radius) {
    const selected = [];
    for (let i = 0; i < positions.length; i += 3)
      if (Math.abs(positions[i] - middle) <= radius) selected.push(i / 3);
    return selected;
  };
  /** Intersect only existing land triangles with whole metres above 1400 m.
   * Half-open intervals avoid extra intersections at vertices on a contour. */
  readFragment.contours = function (p, faces, scale, yCenter) {
    const segments = [];
    for (let i = 0; i < faces.length; i += 3) {
      const tri = [faces[i]*3, faces[i+1]*3, faces[i+2]*3];
      const h = tri.map(v => Math.round((p[v+1] / scale + yCenter) * 100));
      for (let level = Math.ceil(Math.min(...h)/100)*100; level < Math.max(...h); level += 100) {
        // A level touching only the lowest corner has no line segment.
        if (level === Math.min(...h) && h.filter(y => y === level).length === 1) continue;
        for (let a = 0; a < 3; a++) {
          const b = (a + 1) % 3;
          if ((h[a] <= level) === (h[b] <= level)) continue;
          const t = (level - h[a]) / (h[b] - h[a]);
          for (let axis = 0; axis < 3; axis++)
            segments.push((1-t) * p[tri[a]+axis] + t * p[tri[b]+axis]);
        }
      }
    }
    return segments;
  };
  if (typeof module !== 'undefined') module.exports = readFragment;
  else root.readFragment = readFragment;
})(globalThis);

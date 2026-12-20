// BH-010. No geographic transform. The first camera looks along -Z with +Y up.
(function (root) {
  'use strict';

  /** Check the entire numeric payload before typed conversion. Throw on a bad
   * triangle, nonfinite value, unexpected field or size outside preview limits.
   * Return centered XYZ in uniform display units, byte RGB, indices and the X span. */
  function readFragment(data) {
    const { positions: p, indices: f, colors: c } = data;
    if (Object.keys(data).sort().join() !== 'colors,indices,positions' ||
        !Array.isArray(p) || !Array.isArray(f) ||
        p.length < 9 || p.length > 150000 || p.length % 3 ||
        f.length < 3 || f.length > 300000 || f.length % 3) throw Error('Mesh format');
    if (!Array.isArray(c) || c.length !== p.length || c.some(x => !Number.isInteger(x) || x < 0 || x > 255))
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
    for (let i = 0; i < f.length; i++) {
      const x = f[i];
      if (!Number.isInteger(x) || x < 0 || x >= p.length / 3) throw Error('Bad index');
      if (i % 3 === 2 && (x === f[i - 2] || x === f[i - 1] || f[i - 2] === f[i - 1]))
        throw Error('Repeated corner');
    }
    return { positions, scale, center, colors:Uint8Array.from(c), indices: Uint16Array.from(f), width: span[0] * scale };
  }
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

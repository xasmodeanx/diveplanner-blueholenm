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
    return { positions, colors:Uint8Array.from(c), indices: Uint16Array.from(f), width: span[0] * scale };
  }
  if (typeof module !== 'undefined') module.exports = readFragment;
  else root.readFragment = readFragment;
})(globalThis);

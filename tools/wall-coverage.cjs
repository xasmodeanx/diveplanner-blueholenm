'use strict';
// BH-005, BH-011. Count sampled directions supported by actual underwater triangles.
// Depth and angle bins are equally weighted. This is NOT physical surface area.
const model = require('../explore/model.js');
const cols = 720, rows = 280, stepsPerMetre = 10;
// Original triangles are sampled in their corrected placement in both masks.
const originalFaces = 210590; // Edition 7, before the second pass over both recordings.
const bands = [0,5,10,15,20,26,28];

// Intersect a horizontal slice with each triangle. For each resulting segment,
// mark every ray in its shorter subtended arc, wrapping at +X. Half-open bins
// give shared edges one owner. A repeated or overlapping patch counts once.
function trace({positions:p, indices:f}, end = model.terrainFaces) {
  const hits = new Uint8Array(cols * rows);
  const turn = cols / (2 * Math.PI);
  for (let i = 0; i < 3 * Math.min(f.length / 3, end); i += 3) {
    if (f[i]===f[i+1]) continue;
    if (![f[i], f[i+1], f[i+2]].every(model.underwater)) continue;
    const a = 3 * f[i], b = 3 * f[i+1], c = 3 * f[i+2];
    const lo = -Math.max(p[a+1], p[b+1], p[c+1]);
    const hi = -Math.min(p[a+1], p[b+1], p[c+1]);
    for (let j = Math.max(0, Math.ceil(lo * stepsPerMetre - .5));
         j < rows && j + .5 < hi * stepsPerMetre; j++) {
      const y = -(j + .5) / stepsPerMetre;
      let start, stop;
      for (let k = 0, u = c; k < 3; k++) {
        const v = 3 * f[i+k];
        if ((p[u+1] >= y) !== (p[v+1] >= y)) {
          const t = (y - p[u+1]) / (p[v+1] - p[u+1]);
          const x = p[u] - model.cx + t * (p[v] - p[u]);
          const z = p[u+2] - model.cz + t * (p[v+2] - p[u+2]);
          const angle = turn * Math.atan2(z, x);
          if (start === undefined) start = angle;
          else stop = angle;
        }
        u = v;
      }
      if (stop === undefined) continue;
      if (Math.abs(stop - start) > cols / 2) stop += stop > start ? -cols : cols;
      const last = Math.max(start, stop);
      for (let x = Math.ceil(Math.min(start, stop) - .5); x + .5 < last; x++)
        hits[j * cols + (x + cols) % cols] = 1;
    }
  }
  return hits;
}

function tally(mask, top, bottom) {
  return mask.subarray(top * stepsPerMetre * cols, bottom * stepsPerMetre * cols)
    .reduce((sum, hit) => sum + hit, 0);
}

function compare(data) {
  const before = trace(data, originalFaces), after = trace(data);
  if (before.some((hit, i) => hit && !after[i])) throw Error('Missing earlier observations');
  return bands.slice(1).map((bottom,i) => {
    const top = bands[i], total = (bottom - top) * stepsPerMetre * cols;
    const first = tally(before, top, bottom), current = tally(after, top, bottom);
    return {top, bottom, total, first, current, added:current - first};
  });
}

async function read({rawSurvey=false}={}) {
  const raw = require('node:fs').readFileSync(require.resolve('../explore/blue-hole.glb'));
  const decode = rawSurvey ? model.source : model.decode;
  return decode(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
}
if (require.main === module) read().then(data => {
  console.log('Underwater rock at 0.1 m and 0.5° intervals, including sloping floor. Same shelf placement throughout.');
  console.table(compare(data));
});
module.exports = {cols, rows, trace, tally, compare, read};

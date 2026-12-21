'use strict';
// BH-024. Build-time queries against exactly the same display faces and
// estimated shell as Explore. The spatial index stays out of the browser.
const fs = require('node:fs');
const path = require('node:path');
const {read} = require('./wall-coverage.cjs');
const model = require('../explore/model.js');
const T = require('../vendor/three.min.js');
const V = T.Vector3;

function surfaces(positions, indices) {
  const vertices = Array.from({length:positions.length/3},
    (_,i) => new V().fromArray(positions,3*i));
  const faces = Array.from({length:indices.length/3}, (_,i) => {
    const [a,b,c] = [0,1,2].map(k => vertices[indices[3*i+k]]);
    const center = a.clone().add(b).add(c).multiplyScalar(1/3);
    return {a,b,c,center};
  });

  function branch(faces) {
    const box = new T.Box3();
    for (const {a,b,c} of faces) box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    if (faces.length <= 6) return {box,faces};
    const v = box.getSize(new V());
    const axis = v.x > v.y && v.x > v.z ? 'x' : v.y > v.z ? 'y' : 'z';
    faces.sort((a,b) => a.center[axis]-b.center[axis]);
    const half = Math.trunc(faces.length/2);
    return {box,left:branch(faces.slice(0,half)),right:branch(faces.slice(half))};
  }

  const root = branch(faces);
  const found = new V(), ray = new T.Ray();
  let distance;
  function intersect(node) {
    if (!ray.intersectsBox(node.box)) return;
    if (!node.faces) {
      intersect(node.left);
      intersect(node.right);
      return;
    }
    for (const {a,b,c} of node.faces) {
      if (!ray.intersectTriangle(a,b,c,false,found)) continue;
      const d = ray.origin.distanceToSquared(found);
      if (d > 1e-10 && d < distance) distance = d;
    }
  }

  const best = new V(), triangle = new T.Triangle();
  function approach(node, point) {
    if (node.box.distanceToPoint(point) > distance) return;
    if (!node.faces) {
      let {left,right} = node;
      if (left.box.distanceToPoint(point) >= right.box.distanceToPoint(point))
        [left,right] = [right,left];
      approach(left,point);
      approach(right,point);
      return;
    }
    for (const {a,b,c} of node.faces) {
      triangle.set(a,b,c).closestPointToPoint(point,found);
      const d = point.distanceTo(found);
      if (d < distance) {
        distance = d;
        best.copy(found);
      }
    }
  }
  return {
    range(eye,point) {
      ray.origin.copy(eye);
      ray.direction.subVectors(point,eye).normalize();
      distance = Infinity;
      intersect(root);
      return Math.sqrt(distance);
    },
    closest(point) {
      distance = Infinity;
      approach(root,point);
      return best;
    }
  };
}

async function exportRanges(folder) {
  const write = (name,data) => fs.writeFileSync(path.join(folder,name),data,{flag:'wx'});
  const {positions,indices} = await read();
  const guide = model.guide(positions);
  const terrain = indices.subarray(0,3*model.terrainFaces);
  const drawing = surfaces(new Float32Array(guide.positions),guide.indices);
  const measured = surfaces(positions,terrain);
  const center = new V(model.cx,-9,model.cz), point = new V(), far = new V();
  const active = Uint8Array.from({length:model.vertices},(_,i) => +model.observed(i));
  const rays = new Float32Array(7*model.vertices);
  for (let i=0; i<model.terrain; i++) {
    if (!active[i]) continue;
    point.fromArray(positions,3*i);
    // Signed depth behind the sample from open water, then the distance
    // from that sample to the next observation on the same ray.
    const depth = point.distanceTo(center);
    const j = 7*i;
    rays[j] = drawing.range(center,point)-depth;
    rays[j+1] = measured.range(center,point)-depth;
    far.subVectors(point,center).normalize().add(point);
    rays[j+2] = drawing.range(point,far);
    rays[j+3] = measured.range(point,far);
    drawing.closest(point).toArray(rays,j+4);
  }
  write('meta.json',JSON.stringify({center:center.toArray(),digest:model.digest,
    fixture:model.fixture(),line:model.descent()}));
  write('rock.f32',positions);
  write('tri.u32',terrain);
  write('observed.u8',active);
  write('ranges.f32',rays);
}

if (require.main===module) exportRanges(process.argv[2]).catch(error=>{
  console.error(error);
  process.exitCode=1;
});

'use strict';
// BH-024. Build-time queries against exactly the same display faces and
// estimated shell as Explore. The spatial index stays out of the browser.
const fs = require('node:fs');
const path = require('node:path');
const {read} = require('./wall-coverage.cjs');
const model = require('../explore/model.js');
const T = require('../vendor/three.min.js');
const V = T.Vector3;

function surfaces(positions, indices, smooth = false) {
  let normals;
  if (smooth) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    normals = geometry.getAttribute('normal');
  }
  const vertices = Array.from({length:positions.length/3},
    (_,i) => new V().fromArray(positions,3*i));
  const faces = Array.from({length:indices.length/3}, (_,i) => {
    const [a,b,c] = [0,1,2].map(k => vertices[indices[3*i+k]]);
    const center = a.clone().add(b).add(c).multiplyScalar(1/3);
    return {a,b,c,center,i};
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

  const weight=new V(), normal=new V(), vertex=new V();
  const root = branch(faces);
  const found = new V(), ray = new T.Ray();
  let distance, facing;
  function intersect(node) {
    if (!ray.intersectsBox(node.box) || node.box.distanceToPoint(ray.origin)**2 > distance) return;
    if (!node.faces) {
      intersect(node.left);
      intersect(node.right);
      return;
    }
    for (const {a,b,c,i} of node.faces) {
      // For the visible guide, keep the inside of the outward-wound
      // shell. The renderer and picker use the same face direction.
      if (!(facing?ray.intersectTriangle(c,b,a,true,found):
          ray.intersectTriangle(a,b,c,false,found))) continue;
      const d = ray.origin.distanceToSquared(found);
      if (d <= 1e-10 || d >= distance) continue;
      // On an inward ray a short fold on the near bank can show
      // its reverse in isolation. Match the draw and pick tests.
      if (facing && (found.x-model.cx)*ray.direction.x+(found.z-model.cz)*ray.direction.z<0) {
        T.Triangle.getBarycoord(found,a,b,c,weight);
        normal.set(0,0,0);
        for (let k=0;k<3;k++)
          normal.addScaledVector(vertex.fromBufferAttribute(normals,indices[3*i+k]),weight.getComponent(k));
        if (normal.normalize().dot(ray.direction)<.02) continue;
      }
      distance = d;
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
    range(eye,point,visible = false,limit = Infinity) {
      facing = visible;
      ray.origin.copy(eye);
      ray.direction.subVectors(point,eye).normalize();
      distance = limit*limit;
      intersect(root);
      return distance < limit*limit ? Math.sqrt(distance) : Infinity;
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
  const drawing = surfaces(new Float32Array(guide.positions),guide.indices,true);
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
  // BH-024. Probe from open water on both sides of an overhang. A
  // visible corner needs backing on the same ray, before any other
  // surface. Turning in place would not expose the hidden side.
  const deck = surfaces(new Float32Array(guide.landing.positions),guide.landing.indices);
  const side = new Float32Array(5*model.vertices);
  const eye = new V(), line = new V(), tip = new V();
  const ring = Array.from({length:8},(_,i)=>[5.9*Math.cos(i*Math.PI/4),5.9*Math.sin(i*Math.PI/4)]);
  for (let i=0; i<model.terrain; i++) {
    if (!active[i] || rays[7*i] > .002) continue;
    point.fromArray(positions,3*i);
    if (point.distanceTo(tip.fromArray(rays,7*i+4)) > .661) continue;
    const y = point.y;
    let best=.66;
    function cast() {
      const length=point.distanceTo(eye);
      if (length < .6) return;
      line.subVectors(point,eye).normalize();
      const end=tip.copy(point).add(line);
      const stop=drawing.range(point,end,true,best);
      if (!(stop > .001 && stop < best)) return;
      if (drawing.range(eye,point,true,length)<length-.0005 ||
          deck.range(eye,point,false,length)<length-.0005 ||
          measured.range(eye,point,false,length)<length-.0005) return;
      // Reject a probe inside the wall or behind its surface.
      const approach=center.distanceTo(eye);
      if (drawing.range(center,eye,false,approach)<approach ||
          measured.range(center,eye,false,approach)<approach) return;
      const solid=measured.range(point,end,false,stop);
      const distance=Math.min(solid,stop);
      if (distance < .003 || deck.range(point,end,false,distance+.01)<distance+.01) return;
      best=stop;
      side[5*i]=distance;
      line.toArray(side,5*i+1);
      side[5*i+4]=solid<stop ? 1 : 0;
    }
    for(const h of [0,4,-4]) {
      const level=Math.max(-21,Math.min(-.35,y+h));
      eye.set(center.x,level,center.z);cast();
      for(const [x,z] of ring) {
        eye.set(center.x+x,level,center.z+z);
        cast();
      }
    }
  }
  write('side.f32',side);
}

if (require.main===module) exportRanges(process.argv[2]).catch(error=>{
  console.error(error);
  process.exitCode=1;
});

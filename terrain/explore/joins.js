// BH-024, BH-026. One indexed basin. Only complete original triangles
// reappear as recorded rock. Every other triangle is an estimate.
(function(root) {
  'use strict';
  async function decode(bytes, model, data) {
    const ref = model.joins;
    if (!ref || bytes.byteLength !== ref.size) throw Error('Wrong join size');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('') !== ref.digest)
      throw Error('Wrong join revision');

    // BHJ2. Original vertex IDs, estimated XYZs, original face IDs,
    // section YZs, then triangles in the combined vertex space.
    const {buffer,byteOffset} = bytes;
    const [magic,n,anchors,faces,fill,steps] = new Uint32Array(buffer,byteOffset,6);
    const start = 6+anchors;
    const after = start+3*(n-anchors);
    const path = after+faces;
    const end = path+2*steps;
    if (magic!==0x324a4842 || !anchors || anchors>n || n>model.terrain ||
        !faces || faces>model.terrainFaces || !fill || faces+fill>=2*n || steps<2 ||
        4*end+6*fill!==bytes.byteLength)
      throw Error('Invalid basin counts');

    const roots = new Uint32Array(buffer,byteOffset+24,anchors);
    // Inferred points and their shared edges fit in a 16-bit index.
    // Interior points of observed patches come last, in original colors.
    const first = n-anchors;
    const positions = new Float32Array(3*n);
    positions.set(new Float32Array(buffer,byteOffset+4*start,3*first));
    const colors = new Uint8Array(4*n);
    const local = new Int32Array(model.terrain).fill(-1);
    for (let i=0; i<anchors; i++) {
      const id = roots[i];
      if (!model.observed(id) || local[id]!==-1) throw Error('Invalid basin anchor');
      const j=local[id]=first+i;
      for (let k=0; k<3; k++) {
        positions[3*j+k] = data.positions[3*id+k];
        colors[4*j+k] = data.colors[4*id+k];
      }
    }
    const source = new Uint32Array(buffer,byteOffset+4*after,faces);
    const indices = new Uint32Array(3*(faces+fill));
    for (let i=0; i<faces; i++) {
      // The originals face into the water. Wind both batches outwards.
      const j = 3*source[i];
      for (let k=0; k<3; k++) {
        const id = local[data.indices[j+2-k]];
        if (!(id>=0)) throw Error('Unattached rock face');
        indices[3*i+k] = id;
      }
    }
    indices.set(new Uint16Array(buffer,byteOffset+4*end,3*fill),3*faces);
    if (indices.some(i=>i>=n)) throw Error('Unattached fill');
    const yz = new Float32Array(buffer,byteOffset+4*path,2*steps);
    const profile = Array.from({length:steps},(_,i)=>[model.cx,yz[2*i],yz[2*i+1]]);
    return {positions,colors,indices,source,roots,profile};
  }

  if (typeof module !== 'undefined') module.exports = {decode};
  else {
    root.SpringJoins = {decode};
    root.dispatchEvent(new Event('spring-joins-ready'));
  }
})(globalThis);

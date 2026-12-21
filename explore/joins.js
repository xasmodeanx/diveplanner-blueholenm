// BH-024. An optional, separately drawn estimate. No coordinate, normal or
// face in the model, section profile or observation mask is changed here.
(function(root) {
  'use strict';
  async function decode(bytes, model, data) {
    const ref = model.joins;
    if (!ref || bytes.byteLength !== ref.size) throw Error('Wrong join size');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('') !== ref.digest)
      throw Error('Wrong join revision');

    // BHJ1, counts, 16 bytes per anchor, 12 per small bridge, 8 per
    // returning edge. The low four bits of the last word select faces.
    const u = new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength/4);
    const s = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength/2);
    const [magic, anchors, bridges, edges, count] = u;
    const start = 5 + 4*anchors;
    if (magic !== 0x314a4842 || start+3*bridges+2*edges !== u.length ||
        anchors > model.terrain || edges > model.terrain || count > bridges+4*edges)
      throw Error('Invalid join records');

    // Index the observed roots once. Adjacent edges use identical vertices
    // along the entire return. A fixed endpoint has only its original root.
    const index = new Int32Array(model.terrain).fill(-1);
    let size = 0;
    function rootIndex(id) {
      if (id >= model.terrain || !model.observed(id)) throw Error('Invalid join anchor');
      if (index[id] < 0) index[id] = size++;
      return index[id];
    }
    for (let k=5; k<start; k+=4) rootIndex(u[k]);
    if (size !== anchors) throw Error('Duplicate join anchor');
    const end = start + 3*bridges;
    for (let k=start; k<end; k++) rootIndex(u[k]);
    for (let k=end; k<u.length; k+=2) {
      rootIndex(u[k]);
      rootIndex(u[k+1] >>> 4);
    }

    const vertices = size + 2*anchors;
    const positions = new Float32Array(3*vertices);
    const colors = new Uint8Array(4*vertices);
    const indices = new Uint32Array(3*count);
    // All roots first, then two bands containing only movable anchors.
    const at = (i,level) => level && i < anchors ? size + (level-1)*anchors + i : i;
    for (let id=0; id<index.length; id++) {
      const i = index[id];
      if (i < 0) continue;
      for (let level=0; level<=(i<anchors?2:0); level++) {
        const j = at(i,level);
        for (let c=0; c<3; c++) {
          const shift = level ? s[2*(5+4*i)+2+3*(level-1)+c]/4000 : 0;
          positions[3*j+c] = data.positions[3*id+c] + shift;
          colors[4*j+c] = data.colors[4*id+c];
        }
        colors[4*j+3] = level===0 ? 255 : level===1 ? 185 : 42;
      }
    }
    let n = 0;
    for (let k=start; k<end; k++) indices[n++] = index[u[k]];
    function triangle(a,b,c) {
      if (a===b || b===c || a===c) throw Error('Invalid join triangle');
      indices[n++] = a; indices[n++] = b; indices[n++] = c;
    }
    for (let k=end; k<u.length; k+=2) {
      const a = index[u[k]], b = index[u[k+1] >>> 4], mask = u[k+1] & 15;
      for (let level=0; level<2; level++) {
        const j = at(b,level), tip = at(a,level+1);
        const pair = mask >> (level*2);
        if (pair & 1) triangle(j,at(a,level),tip);
        if (pair & 2) triangle(j,tip,at(b,level+1));
      }
    }
    if (n !== indices.length || indices.some(i=>i>=vertices)) throw Error('Incomplete joins');
    // Map local roots to the original surface only until lighting is set up.
    const roots=new Uint32Array(size);
    for(let id=0;id<index.length;id++)if(index[id]>=0)roots[index[id]]=id;
    return {positions,colors,indices,roots};
  }

  if (typeof module !== 'undefined') module.exports = {decode};
  else root.SpringJoins = {decode};
})(globalThis);

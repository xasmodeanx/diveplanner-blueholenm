'use strict';
// BH-018, BH-022. Compare vertex separation in the fixed reconstruction.
// Count each group of rubble joined by triangle edges separately. Neither
// a shared corner nor a small gap creates an edge in the rendered model.
const {underwater} = require('../explore/model.js');

function sets(n) {
  const parent=Int32Array.from({length:n},(_,i)=>i);
  function find(i) {
    while(parent[i]!==i) i=parent[i]=parent[parent[i]];
    return i;
  }
  return {find,join(a,b){parent[find(b)]=find(a);}};
}

function rubbleGroups(indices) {
  const links=sets(16062), edge=new Map(), groups=new Map();
  for(let i=0;i<16062;i++) {
    const k=3*(265861+i);
    for(let j=0;j<3;j++) {
      const a=indices[k+j], b=indices[k+(j+1)%3];
      const key=Math.min(a,b)*177797+Math.max(a,b);
      if(edge.has(key)) links.join(edge.get(key),i);
      else edge.set(key,i);
    }
  }
  for(let i=0;i<16062;i++) {
    const root=links.find(i), k=3*(265861+i);
    if(!groups.has(root)) groups.set(root,new Set());
    groups.get(root).add(indices[k]).add(indices[k+1]).add(indices[k+2]);
  }
  return Array.from(groups.values());
}

// Old floor and prior apron each form an endpoint. Find the smallest
// possible largest step between groups by admitting shorter steps first.
// Return null when no chain fits the requested threshold in metres.
function gap({positions:p,indices},limit=.15) {
  if(!Number.isFinite(limit) || limit<=0) throw RangeError('Positive limit required');
  const pieces=rubbleGroups(indices), floor=[], apron=[];
  for(let i=166577;i<166999;i++) apron.push(i);
  let top=-Infinity, bottom=Infinity;
  for(let i=166577;i<177797;i++) {
    top=Math.max(top,p[3*i+1]);
    bottom=Math.min(bottom,p[3*i+1]);
  }
  for(let i=0;i<166577;i++)
    if(underwater(i) && p[3*i+1]<=top+limit && p[3*i+1]>=bottom-limit) floor.push(i);
  const nodes=[floor,apron,...pieces], cells=new Map(), edges=[];
  for(const [k,group] of nodes.entries()) {
    const best=new Float64Array(k).fill(Infinity);
    for(const i of group) {
      const a=p[3*i], b=p[3*i+1], c=p[3*i+2];
      const x=Math.floor(a/limit), y=Math.floor(b/limit), z=Math.floor(c/limit);
      for(let u=-1;u<=1;u++) for(let v=-1;v<=1;v++) for(let w=-1;w<=1;w++) {
        const near=cells.get((x+u)+','+(y+v)+','+(z+w));
        if(!near) continue;
        for(const [j,id] of near) {
          const d=(a-p[3*j])**2+(b-p[3*j+1])**2+(c-p[3*j+2])**2;
          if(d<best[id]) best[id]=d;
        }
      }
    }
    for(let id=0;id<k;id++)
      if(best[id]<=limit**2) edges.push([Math.sqrt(best[id]),k,id]);
    for(const i of group) {
      const key=[0,1,2].map(j=>Math.floor(p[3*i+j]/limit)).join(',');
      if(!cells.has(key)) cells.set(key,[]);
      cells.get(key).push([i,k]);
    }
  }
  const paths=sets(nodes.length);
  for(const [d,a,b] of edges.sort((a,b)=>a[0]-b[0])) {
    paths.join(a,b);
    if(paths.find(0)===paths.find(1)) return {groups:pieces.length,metres:d};
  }
  return {groups:pieces.length,metres:null};
}
if(require.main===module) require('./wall-coverage.cjs').read().then(data=>console.log(gap(data)));
module.exports={gap};

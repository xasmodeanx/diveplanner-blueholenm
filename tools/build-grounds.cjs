'use strict';
// BH-025. Assemble screened numeric surfaces only. Read each pinned
// survey-frame transfer once. The three small roofs use display metres.
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {descriptor,transfer,hash}=require('./site-packet.cjs');
const {shades}=require('./shades.cjs');
const {planting}=require('./planting.cjs');
const pins={
  center:'e27f4163c37b01d425255be5b69f7213d95232c66d26e3bc44b0fc3e2a287612',
  ground:'d805f1b4578548c7499db58ae491d74b1e06378039b691fffa9da0db970025c1',
  keepclear:'93e4228404e80ee2549f8727203c3fa9c0e6728b3c124c9b0e3ba0dabb350e76',
  northwest:'f006fa1bac86c7fd85ba6cb9df41e26b94ddd9df9142d210048a228dc0b3644b',
  picnic:'aaaa660fb6728caae3864fea6fb1a7e1b2d8788f7084540e138f1263501fd5c5',
  plan:'7b12d0cb28023f64029148d779754db7ac6f4c7c0f80e8fd040fea16ca7fb7dd'
};

// The first 21 finishes are the inlaid ground groups, in file order.
// Larger numbers are surface treatments shared between structures.
function finish(name){
  if(/^(hallPane|hallDoorTint)/.test(name))return 21;
  if(/^(hallLimestone|hallCladding|bathBlock|bathScreen|bathPier|hallPier)$/.test(name))return 22;
  if(/^(picnicTop|picnicSeat|shadeTable|shadeSeat)$/.test(name))return 23;
  if(/Roof$|Sheet$|Ridge$|Rib$|RoofSeam$|hallCanopy/.test(name))return 24;
  if(/Frame|Steel|Post|Rafter|Web|Vent|Door|Rake|Edge|Sill|Coping/.test(name))return 25;
  return 26;
}
function assemble(dir) {
  const load=key=>descriptor(dir,'campus-'+key+'-v1',pins[key]);
  const plan=load('plan'),clear=load('keepclear');
  const points=[],colors=[],faces=[],ends=[];
  // Split attributes at real material boundaries only. Preserve each
  // position exactly across the 192 shared edges and the paint inlays.
  function part(p,f,groups,soil=false){
    let from=0;
    groups.forEach(({name,faces:[a,b],previewSrgb:rgb},group)=>{
      assert.equal(a,from);
      assert(b>a && b<=f.length/3);
      assert.equal(rgb.length,3);
      assert(rgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
      const ids=new Map(),kind=soil?group:finish(name);
      for(let i=3*a;i<3*b;i++){
        const j=f[i];
        assert(j>=0 && 3*j+2<p.length);
        if(!ids.has(j)){
          ids.set(j,points.length/3);
          points.push(p[3*j],p[3*j+1],p[3*j+2]);
          colors.push(...rgb,kind);
        }
        faces.push(ids.get(j));
      }
      from=b;
    });
    assert.equal(from*3,f.length);
    ends.push(faces.length/3);
  }
  let ground;
  for(const key of ['ground','center','northwest','picnic']){
    const packet=transfer(dir,'campus-'+key+'-v1',pins[key]);
    const {m,f,positions}=packet;
    assert.equal(m.parent.planSha256,pins.plan);
    assert.equal(m.parent.treeExclusionsSha256,pins.keepclear);
    if(key==='ground')ground=packet;
    else assert.equal(m.parent.groundSha256,ground.m.sha256);
    part(positions,f,m.materialGroups,key==='ground');
  }
  for(const {positions,indices,groups} of shades(plan.placement.shades))
    part(positions,indices,groups);
  const trees=planting(ground,clear);
  const n=points.length/3,m=faces.length/3,t=trees.length/5;
  assert(n<65536 && t===Math.floor(t) && points.every(Number.isFinite));
  const chunks=[new Uint32Array([0x31474842,n,m,t,...ends,0]),
    new Float32Array(points),new Uint8Array(colors),new Float32Array(trees),new Uint16Array(faces)];
  return Buffer.concat(chunks.map(a=>Buffer.from(a.buffer)));
}
if(require.main===module){
  const bytes=assemble(process.argv[2]);
  writeFileSync(process.argv[3],bytes,{flag:'wx'});
  console.log(Array.from(new Uint32Array(bytes.buffer,bytes.byteOffset,12)),bytes.length,hash(bytes));
}
module.exports={assemble};

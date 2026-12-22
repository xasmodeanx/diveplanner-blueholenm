'use strict';
// BH-018, BH-023. Prepare the soft tint for the striped drawing. Every
// filter below acts on display RGB times local support and on support.
// The three scales measure light on existing rock, never distance.
const fs=require('node:fs'), path=require('node:path');
const {createHash}=require('node:crypto');
const digest='d290f3e11804ba287b25762f1b0bc597f6191a1e4586502910224e55490b7a1d';
const plane=258, width=2*plane, height=276;
const grids=[[32,14],[20,20]];
const stride=10; // RGB numerator, support, three (contrast numerator, support) pairs
const channels=[0,1,2,3,4,5,6,7,8,9];
const kernel=[-2,-1,0,1,2].map(x=>Math.exp(-.5*(x/.53)**2));
const total=kernel.reduce((a,b)=>a+b);
const weights=kernel.map(x=>x/total);

function surface(map,level,nodes) {
  const [w,h]=grids[map].map(n=>n<<level);
  const points=new Float64Array(w*h*stride);
  for(const node of nodes) {
    if(node.length!==12||!node.every(Number.isInteger))throw Error('Invalid swatch');
    const [x,y,r,g,b,weight,c10,c29,c83,blocks]=node;
    if(x<0||x>=w||y<0||y>=h||blocks<10||weight<=0||node.slice(2,9).some(v=>v<0||v>255))
      throw Error('Out of range swatch');
    const at=(y*w+x)*stride, a=weight/255;
    if(points[at+3])throw Error('Duplicate swatch');
    points.set([r*a,g*a,b*a,a,c10*a,c10?a:0,c29*a,c29?a:0,c83*a,c83?a:0],at);
  }
  // U repeats on the wall. The bed and top/bottom have no neighbours
  // beyond their borders. Treat missing support as zero in both passes.
  function index(x,y) {
    if(!map)x=(x+w)%w;
    return x<0||x>=w||y<0||y>=h ? -1 : (y*w+x)*stride;
  }
  function filter(input,dx,dy) {
    const out=new Float64Array(input.length);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dest=index(x,y);
      for(let i=-2;i<=2;i++){
        const src=index(x+i*dx,y+i*dy);
        if(src>=0)for(const j of channels)out[dest+j]+=weights[i+2]*input[src+j];
      }
    }
    return out;
  }
  const field=filter(filter(points,1,0),0,1);
  return (u,v)=>{
    const x=u*w-.5, y=v*h-.5, ix=Math.floor(x), iy=Math.floor(y);
    const out=new Float64Array(stride);
    for(let j=iy;j<=iy+1;j++)for(let i=ix;i<=ix+1;i++) {
      const at=index(i,j);
      if(at<0)continue;
      const t=(1-Math.abs(i-x))*(1-Math.abs(j-y));
      for(const k of channels)out[k]+=field[at+k]*t;
    }
    return out;
  };
}
function mixSources(samples) {
  const sum=new Float64Array(stride);
  let peak=0;
  for(const p of samples) {
    for(const j of channels)sum[j]+=p[j];
    peak=Math.max(peak,p[3]);
  }
  const out=new Float64Array(7);
  if(!peak)return out;
  const total=sum[3];
  let diff=0;
  for(let j=0;j<3;j++) {
    out[j]=sum[j]/total;
    for(const p of samples)diff+=Math.abs(p[j]-out[j]*p[3]);
    const k=4+2*j;
    if(sum[k+1])out[4+j]=sum[k]/sum[k+1];
  }
  out[3]=peak/(1+(diff/(3*total*26))**2);
  return out;
}
function fade(lo,hi,x) {
  const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
  return t*t*(3-2*t);
}
function fieldFor(map,panels) {
  const levels=[[],[],[]];
  const found=new Set();
  for(const p of panels) {
    if(p.map!==map)continue;
    const id=p.level+':'+p.source;
    if(![0,1,2].includes(p.level)||![0,1,2].includes(p.source)||found.has(id))
      throw Error('Unexpected swatch panel');
    found.add(id);
    levels[p.level].push(surface(map,p.level,p.nodes));
  }
  return (u,v)=>{
    const value=new Float64Array(7), support=new Float64Array(7);
    let peak=0;
    for(const [level,sources] of levels.entries()) {
      const p=mixSources(sources.map(s=>s(u,v)));
      peak=Math.max(peak,p[3]);
      const alpha=fade(.034,level===2 ? .544 : .504,p[3]);
      if(!alpha)continue;
      for(let i=0;i<7;i++) {
        // Contrast 0 means unavailable. Keep this band's next coarser value.
        if(i===3||i>3&&!p[i])continue;
        value[i]+=alpha*(p[i]-value[i]);
        support[i]+=alpha*(1-support[i]);
      }
    }
    for(let i=0;i<7;i++)if(support[i])value[i]/=support[i];
    value[3]=support[0]*fade(0,.22,peak);
    return value;
  };
}

// The left half holds premultiplied color. The right half holds the
// corresponding contrast, scaled by 4 to preserve faint transitions.
// Reuse one linear sampler and keep the original fallback intact.
function atlas(panels,fallback) {
  if(fallback.length!==50*28*4||panels.some(p=>p.map!==0&&p.map!==1))
    throw Error('Unexpected wash dimensions');
  const bytes=Buffer.alloc(width*height*4);
  for(const [map,w,h,start] of [[0,256,112,0],[1,160,160,115]]) {
    const sample=fieldFor(map,panels);
    for(let y=0;y<h;y++) {
      const row=(start+y)*width*4;
      for(let x=0;x<w;x++) {
        const p=sample((x+.5)/w,(y+.5)/h);
        const alpha=Math.round(255*p[3]);
        if(!alpha)continue;
        const offset=row+4*(x+1);
        for(let k=0;k<3;k++) {
          bytes[offset+k]=Math.round(p[k]*alpha/255);
          bytes[offset+4*plane+k]=Math.round(Math.min(255,4*p[k+4])*alpha/255);
        }
        bytes[offset+3]=bytes[offset+4*plane+3]=alpha;
      }
      if(!map)for(const i of [row,row+4*plane]){
        bytes.copy(bytes,i,i+4*w,i+4*w+4);
        bytes.copy(bytes,i+4*(w+1),i+4,i+8);
      }
    }
  }
  for(let y=0;y<28;y++)fallback.copy(bytes,((116+y)*width+162)*4,y*200,y*200+200);
  return bytes;
}
function colors(folder,fallback) {
  const file=path.join(folder,'rock-tones-v2.json');
  const stat=fs.lstatSync(file);
  if(!stat.isFile()||stat.size!==316327)throw Error('Unexpected swatch transfer');
  const data=fs.readFileSync(file);
  if(createHash('sha256').update(data).digest('hex')!==digest)throw Error('Unreviewed swatches');
  const {edition,count,panels}=JSON.parse(data);
  if(edition!==1||count!==8405||panels.length!==17||panels.reduce((n,p)=>n+p.nodes.length,0)!==count)
    throw Error('Incomplete swatch transfer');
  return atlas(panels,fallback);
}
module.exports={colors,atlas,fieldFor,mixSources};

'use strict';
// BH-018, BH-023. Package only occupied 8 × 8 tiles. A 4096-column wall would
// otherwise take two full 4096 × 1400 textures per surface.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'), path=require('node:path');
const {gzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {screen,width,height,connected}=require('./wall-projection.cjs');
const {read}=require('./wall-coverage.cjs');
const {colors}=require('./wall-tones.cjs');
const model=require('../explore/model.js');
const stride=1024, chunk=8, directory=88, across=64, limit=2048;
function pack(layers) {
  if(layers.length!==2)throw Error('Expected rock and fill');
  const out=Buffer.alloc(4*stride*limit);
  let tile=0;
  for(const [layer,bytes] of layers.entries()){
    if(bytes.length!==width*height*8) throw Error('Unexpected sample grid');
    for(let y=0;y<height;y+=chunk)for(let x=0;x<width;x+=chunk) {
      const i=(y*width+x)*8;
      let occupied=false;
      for(let a=0;a<chunk&&!occupied;a++)for(let b=0;b<chunk;b++)
        if(bytes[i+8*(width*a+b)+3]){occupied=true;break;}
      if(!occupied)continue;
      const tx=tile%across, ty=Math.floor(tile/across);
      if(directory+chunk*(ty+1)>limit) throw Error('Texture over budget');
      // RG points at rock, BA at the separate illustrated wall.
      // Store two tile rows per scanline. A zero pair means no data.
      const entry=4*((y/chunk)*(width/chunk)+x/chunk)+layer*2;
      out.set([tx+1,ty+1],entry);
      for(let j=0;j<chunk;j++) {
        const p=i+8*width*j;
        const q=4*(stride*(directory+ty*chunk+j)+2*tx*chunk);
        out.set(bytes.subarray(p,p+8*chunk),q);
      }
      tile++;
    }
  }
  const h=directory+chunk*Math.ceil(tile/across);
  return {raw:out.subarray(0,h*stride*4),tiles:tile,height:h};
}
function extract(folder,kind) {
  return execFileSync(process.env.PYTHON || 'python3',['-IB',path.join(__dirname,'read-wall.py'),folder,kind],
    {maxBuffer:width*height*8+4096});
}
const hash=b=>createHash('sha256').update(b).digest('hex');
// Match low-frequency light to the existing vertex colors on recorded rock.
// Use a local mean from accepted samples on a connected surface with compatible planes. The illustrated
// wall carries just the softened color under its hatching, never crisp relief.
function tone(source,recorded,mesh,first) {
  const same=connected(mesh,recorded);
  const result=Buffer.from(source);
  const radius=o=>source[o+4]*256+source[o+5];
  for(let o=0;o<source.length;o+=8) {
    const rank=source[o+3];
    if(!rank)continue;
    const x=o/8%width, y=Math.floor(o/8/width);
    const r=radius(o), sx=source[o+6]-128, sy=source[o+7]-128;
    const rgb=[0,0,0];
    let sum=0, ws=0;
    const small=[0,0,0];
    for(let j=-7;j<=7;j++){
      if(y+j<0||y+j>=height)continue;
      for(let i=-7;i<=7;i++) {
        const weight=50-i*i-j*j;
        if(weight<=0)continue;
        const p=8*((y+j)*width+(x+i+width)%width);
        if(!source[p+3] || !same(first[o/8],first[p/8]))continue;
        const delta=radius(p)-r;
        if(Math.abs(delta-sx*i-sy*j)>46 || Math.abs(delta-(source[p+6]-128)*i-(source[p+7]-128)*j)>46)continue;
        sum+=weight;
        if(Math.abs(i)<=1 && Math.abs(j)<=1) {
          const w=(i===0?2:1)*(j===0?2:1);
          ws+=w;
          for(let k=0;k<3;k++)small[k]+=source[p+k]*w;
        }
        for(let k=0;k<3;k++)rgb[k]+=source[p+k]*weight;
      }
    }
    const trust=Math.min(1,(sum-50)/1360);
    for(let k=0;k<3;k++) {
      const average=rgb[k]/sum;
      const value=recorded?128+trust*(small[k]/ws-average):average;
      result[o+k]=Math.max(0,Math.min(255,Math.round(value)));
    }
  }
  return result;
}
// A separate, very low resolution wash for the striped illustration.
// The texture has a repeated edge at each side for circular filtering
// with clamp-to-edge, even on a device without non-power-of-two repeat.
function broad(nodes) {
  const data=Buffer.alloc(50*28*4);
  for(const [x,y,r,g,b,w] of nodes) {
    if(![x,y,r,g,b,w].every(Number.isInteger) ||
       x<0 || x>=48 || y<4 || y>22 || w<1 || w>255 || Math.min(r,g,b)<0 || Math.max(r,g,b)>255)
      throw Error('Invalid wall tone');
    const at=4*(50*y+x+1);
    if(data[at+3]) throw Error('Duplicate wall tone');
    data.set([Math.round(r*w/255),Math.round(g*w/255),Math.round(b*w/255),w],at);
  }
  for(let i=0;i<data.length;i+=200) {
    data.copy(data,i,i+192,i+196);
    data.copy(data,i+196,i+4,i+8);
  }
  return data;
}
function wash(folder) {
  const file=path.join(folder,'wall-tone-v1.json');
  const stat=fs.lstatSync(file);
  if(!stat.isFile() || stat.size>65000)throw Error('Unexpected color transfer');
  const data=fs.readFileSync(file);
  if(hash(data)!=='3a09428aca5094e397e72384f255b7e329573db7a1ed0b84f6bf5f62108bffef')
    throw Error('Unreviewed wall tones');
  return broad(JSON.parse(data).nodes);
}
// Source cells never displace the existing rock color. Tag 1 means a
// signed change in luminance, in half sRGB levels, in the first byte.
// Keep them out of the kernel that set the local RGB reference.
function addContrast(rock,changes,first) {
  if(changes.length!==rock.length || first.length*8!==rock.length)throw Error('Mismatched wall grids');
  const report={overlap:0,neutral:0,shallow:0,later:0,added:0};
  for(let i=0;i<changes.length;i+=8) {
    if(rock[i+3]===1)throw Error('Reserved rank');
    if(!changes[i+3])continue;
    if(changes[i+3]!==1 || changes[i+1]!==128 || changes[i+2]!==128)throw Error('Invalid contrast');
    if(rock[i+3])report.overlap++;
    else if(changes[i]===128)report.neutral++;
    // The shallow band favored a shifted heading. On the later rock,
    // adding contrast did not improve the shorter separation test.
    else if(i/8 < 550*width)report.shallow++;
    else if(first[i/8]>=315150)report.later++;
    else {
      rock.set(changes.subarray(i,i+8),i);
      report.added++;
    }
  }
  return report;
}
async function bake(folder) {
  const mesh=await read();
  const rock=extract(folder,'rock');
  const clear=screen(mesh,true,rock);
  const shaded=tone(rock,true,mesh,clear.first);
  const changes=extract(folder,'contrast');
  const contrast=screen(mesh,true,changes);
  const merged=addContrast(shaded,changes,contrast.first);
  const estimated=extract(folder,'estimate');
  const fill=model.guide(mesh.positions);
  const sketch=screen(fill,false,estimated,mesh);
  const {raw:detail,tiles,height:h}=pack([shaded,tone(estimated,false,fill,sketch.first)]);
  const raw=Buffer.concat([detail,colors(folder,wash(folder))]);
  const compressed=gzipSync(raw,{level:9});
  console.log({rock:clear.report,contrast:contrast.report,merged,estimate:sketch.report,tiles,height:h,decoded:raw.length,size:compressed.length,
    terrain:model.digest,rawHash:hash(raw),digest:hash(compressed)});
  return compressed;
}
if(require.main===module) {
  const [folder,file,check]=process.argv.slice(2);
  if(!folder||!file||check&&check!=='--check')throw Error('Specify transfer folder and output file, then optional --check');
  bake(folder).then(bytes=>{
    if(!check)fs.writeFileSync(file,bytes,{flag:'wx'});
    if(!bytes.equals(fs.readFileSync(file)))throw Error('Wall texture does not match');
  }).catch(e=>{console.error(e);process.exitCode=1});
}
module.exports={pack,tone,broad,addContrast};

'use strict';
// BH-025. A repeatable illustrated planting plan outside the cliff ring.
// All exclusions arrive in site XZ. Keep the explicit rim trees separate.
const {cx,cz,extent}=require('../explore/model.js');

function clearSite(x,z,h,keep){
  const gap=.19*h;
  if(Math.hypot(x-cx,z-cz)<extent+gap+.15)return false;
  const u=-z,v=x;
  function clear(points,r,closed){
    let inside=false;
    for(let i=closed?0:1;i<points.length;i++){
      const [a,b]=points[(i||points.length)-1],[c,d]=points[i];
      const dx=c-a,dz=d-b;
      const t=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz||1)));
      if((u-a-t*dx)**2+(v-b-t*dz)**2<(r+gap)**2)return false;
      if((b>v)!==(d>v) && u<a+(v-b)*dx/dz)inside=!inside;
    }
    return !(closed && inside);
  }
  return keep.discs.every(({xz:[a,b],radiusM})=>Math.hypot(a-u,b-v)>radiusM+gap) &&
    keep.outlines.every(({xz,padM})=>clear(xz,padM,true)) &&
    keep.paths.every(({centerXZ,widthM,padM})=>clear(centerXZ,padM+widthM/2,false));
}
function planting({positions:p,f,m},keep){
  const plants=[],roots=[];
  let seed=93665;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const add=(x,y,z,h,tree)=>{
    if(!clearSite(x,z,h,keep))return false;
    if(roots.some(([a,b,r])=>(x-a)**2+(z-b)**2<(.31*(r+h)+.26)**2))return false;
    roots.push([x,z,h]);
    plants.push(x,y,z,h,+tree);
    return true;
  };
  // Draw by area, so a refined edge does not acquire a row of trees.
  // The strip beside the channel and the brow carry the dense growth.
  const triangles=[];
  let total=0;
  for(const {name,faces:[start,end]} of m.materialGroups){
    const density={groundOchre:.24,upperRock:.71,dryScrub:1,channelBank:2.3}[name];
    if(!density)continue;
    for(let i=start;i<end;i++){
      const a=3*f[3*i],b=3*f[3*i+1],c=3*f[3*i+2];
      const area=(p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]);
      total+=area*density;
      triangles.push({a,b,c,total});
    }
  }
  for(const tree of [true,false]){
    const count=tree?52:290;
    let used=0;
    for(let n=0;n<3000 && used<count;n++){
      const t=random()*total;
      let lo=0,hi=triangles.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(triangles[mid].total<t)lo=mid+1;
        else hi=mid;
      }
      const {a,b,c}=triangles[lo],u=Math.sqrt(random()),w=random()*u;
      const point=k=>p[a+k]*(1-u)+p[b+k]*(u-w)+p[c+k]*w;
      const x=point(0),z=point(2);
      // Leave room at the edge of the illustrated rectangle for crowns.
      const dx=x+41.983,dz=z+9.5913;
      const north=.98811789*dx-.15369789*dz,east=.15369789*dx+.98811789*dz;
      const h=tree?2.72+random()*5.8:.45+random()**2*1.8;
      if(Math.abs(east)+.57*h>99.6 || Math.abs(north)+.57*h>81.8)continue;
      const clump=Math.sin(.245*x+.54*Math.sin(.47*z))+Math.sin(.33*z+.81*Math.cos(x*.17));
      if(clump<-.24 && random()<.84)continue;
      if(add(x,point(1),z,h,tree))used++;
    }
  }
  return plants;
}
module.exports={planting,clearSite};

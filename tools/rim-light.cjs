'use strict';
// BH-025. An offline skylight study for the dry rock. Rasterize the
// continuous surface from directions distributed over a hemisphere.
// Shared positions on the recorded ledge and on both illustrated sides
// sample the same sky. The result is a light level, never new geometry.
const assert=require('node:assert/strict');

function exposure(positions,indices,data){
  const start=93665, end=97096, n=positions.length/3;
  const ledge=data.positions.subarray(start*3,end*3);
  const p=new Float32Array(positions.length+ledge.length);
  p.set(positions);
  p.set(ledge,positions.length);
  const f=new Uint32Array(indices.length+5827*3);
  f.set(indices);
  const recorded=data.indices.subarray(150082*3,155909*3);
  for(let i=0;i<recorded.length;i++){
    assert(recorded[i]>=start && recorded[i]<end);
    f[indices.length+i]=recorded[i]-start+n;
  }
  const {cx,cz}=require('../explore/model.js');
  const size=1280, scale=size/52, count=p.length/3;
  const x=new Float64Array(count), y=x.slice(), z=x.slice(), light=x.slice();
  const depth=new Float32Array(size*size);
  const rays=80;
  for(let ray=0;ray<rays;ray++){
    const a=ray*Math.PI*(3-Math.sqrt(5));
    const c=Math.cos(a),s=Math.sin(a);
    const up=(ray+.5)/rays,h=Math.sqrt(1-up*up);
    for(let i=0,k=0;i<count;i++,k+=3){
      const dx=p[k]-cx,dy=p[k+1]-2,dz=p[k+2]-cz;
      const radial=c*dx+s*dz;
      x[i]=size/2+scale*(s*dx-c*dz);
      y[i]=size/2+scale*(h*dy-up*radial);
      z[i]=up*dy+h*radial;
      assert(x[i]>=1 && y[i]>=1 && x[i]<size-1 && y[i]<size-1);
    }
    depth.fill(-Infinity);
    for(let k=0;k<f.length;k+=3){
      const i=f[k],j=f[k+1],l=f[k+2];
      const x0=x[i],y0=y[i],z0=z[i];
      const ux=x[j]-x0,uy=y[j]-y0,uz=z[j]-z0;
      const vx=x[l]-x0,vy=y[l]-y0,vz=z[l]-z0;
      const det=ux*vy-uy*vx;
      if(Math.abs(det)<1e-8)continue;
      const minX=Math.ceil(Math.min(x0,x[j],x[l])), maxX=Math.floor(Math.max(x0,x[j],x[l]));
      const minY=Math.ceil(Math.min(y0,y[j],y[l])), maxY=Math.floor(Math.max(y0,y[j],y[l]));
      for(let row=minY;row<=maxY;row++)for(let col=minX;col<=maxX;col++){
        const u=((col-x0)*vy-(row-y0)*vx)/det;
        const v=((row-y0)*ux-(col-x0)*uy)/det;
        if(u<0 || v<0 || u+v>1)continue;
        const d=z0+u*uz+v*vz, t=row*size+col;
        if(d>depth[t])depth[t]=d;
      }
    }
    // Allow 55 mm of relief to avoid self-shadow on a steep raster
    // sample. Adjacent pixels give the shadow a small penumbra.
    for(let i=0;i<count;i++){
      const col=Math.floor(x[i]),row=Math.floor(y[i]);
      const u=x[i]-col,v=y[i]-row,z0=z[i]+.055;
      const a=row*size+col,b=a+size;
      light[i]+=(1-v)*((1-u)*(depth[a]<=z0)+u*(depth[a+1]<=z0))+
        v*((1-u)*(depth[b]<=z0)+u*(depth[b+1]<=z0));
    }
  }
  return Uint8Array.from(light,x=>Math.round(x*255/rays));
}
module.exports={exposure};

'use strict';
// BH-018. Work in site metres, with positive depth below the waterline.
// A ray is horizontal. One pixel contains a wedge, not just the ray at its center.
const model = require('../explore/model.js');
const width=4096, height=1400, step=2*Math.PI/width, dy=28/height;
const at=i=>(i+.5-width/2)*step;
const sin=Float64Array.from({length:width},(_,i)=>Math.sin(at(i)));
const cos=Float64Array.from({length:width},(_,i)=>Math.cos(at(i)));
const half=Math.tan(.54*step);

// Resolve one triangle in the frame of a pixel. The local coordinates are
// distance along the ray, sideways displacement and vertical displacement.
function local(p,x,y) {
  return [cos[x]*p.x+sin[x]*p.z,cos[x]*p.z-sin[x]*p.x,p.d-dy*(y+.5)];
}

function hit([a,b,c]) {
  const A=b[1]*c[2]-c[1]*b[2], B=c[1]*a[2]-a[1]*c[2], C=a[1]*b[2]-b[1]*a[2];
  const det=A+B+C;
  if(Math.abs(det)<1e-13 || A/det<0 || B/det<0 || C/det<0) return;
  const r=(A*a[0]+B*b[0]+C*c[0])/det;
  if(r<=0) return;
  const du=((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/det;
  const dv=((b[1]-a[1])*(c[0]-a[0])-(c[1]-a[1])*(b[0]-a[0]))/det;
  return {r,edge:Math.min(A/det,B/det,C/det)<1e-7,x:Math.round(1000*du*r*step),y:Math.round(1000*dv*dy)};
}

// Intersect a competing triangle with the whole wedge and a thin slab
// about the *decoded* plane. Allow extra room at the edges and around
// the shader's 12 mm cutoff for highp rounding and the small-angle formula.
function clips(poly,r,x,y) {
  // Estimated colors are screened against the entire column of
  // water. A sliver of mapped rock at any radius displaces the cell.
  const planes=[
    p=>dy*.54-p[2], p=>dy*.54+p[2],
    p=>half*p[0]-p[1], p=>half*p[0]+p[1]
  ];
  if(r!==undefined) {
    const gr=x/(1000*r*step), gd=y/(1000*dy);
    const residual=p=>p[0]-r-gr*p[1]-gd*p[2];
    planes.unshift(p=>.018-residual(p),p=>.018+residual(p));
  }
  for(const plane of planes) {
    const next=[];
    let u=poly.at(-1), a=plane(u);
    for(const v of poly) {
      const b=plane(v);
      if((a>=0)!==(b>=0)) {
        const t=a/(a-b);
        next.push(u.map((n,j)=>n+t*(v[j]-n)));
      }
      if(b>=0)next.push(v);
      u=v; a=b;
    }
    if(!next.length)return false;
    poly=next;
  }
  return true;
}

// Shift the seam for triangles that straddle it. If a triangle encloses
// the axis, visit all columns. A jump table skips long runs of empty pixels.
function projection({positions:p,indices:f},rock,next,visit) {
  const vertices=Array.from({length:rock?model.terrain:p.length/3},(_,i)=>{
    const x=model.cz-p[3*i+2],z=p[3*i]-model.cx;
    return {x,z,d:-p[3*i+1],u:Math.atan2(z,x)/step+width/2};
  });
  for(let j=0;j<3*(rock?model.terrainFaces:f.length/3);j+=3) {
    if(f[j]===f[j+1])continue;
    if(rock&&(!model.underwater(f[j])||!model.underwater(f[j+1])||!model.underwater(f[j+2])))continue;
    const a=vertices[f[j]],b=vertices[f[j+1]],c=vertices[f[j+2]];
    const top=Math.max(0,Math.floor(Math.min(a.d,b.d,c.d)/dy-.05));
    const end=Math.min(height,Math.ceil(Math.max(a.d,b.d,c.d)/dy+.05));
    if(top>=end)continue;
    const us=[a.u,b.u,c.u].sort((u,v)=>u-v);
    let low=us[0],high=us[2];
    if(high-low>=width/2) {
      if(us[2]-us[1]>width/2) {low=us[2];high=us[1]+width;}
      else if(us[1]-us[0]>width/2){low=us[1];high=us[0]+width;}
      else {low=0;high=width;}
    }
    const lo=Math.floor(low-.05),hi=Math.ceil(high+.05);
    function range(start,stop) {
      for(let y=top;y<end;y++) {
        const row=y*width;
        for(let x=next[row+start];x<stop;x=next[row+x+1]) {
          visit(row+x,j/3,[local(a,x,y),local(b,x,y),local(c,x,y)]);
          if(x===width-1)break;
        }
      }
    }
    if(lo<0&&hi<width)range(width+lo,width);
    if(hi>width&&lo>0)range(0,hi-width);
    range(Math.min(width-1,Math.max(0,lo)),Math.min(width,hi));
  }
}
function jumps(mask) {
  const a=new Uint16Array(width*height);
  for(let y=0;y<height;y++) {
    let col=width;
    for(let x=width-1;x>=0;x--) {
      const j=y*width+x;
      if(mask[j]) col=x;
      a[j]=col;
    }
  }
  return a;
}
function normal({positions:p,indices:f},j) {
  const i=3*f[3*j],k=3*f[3*j+1],l=3*f[3*j+2];
  const ux=p[k]-p[i],uy=p[k+1]-p[i+1],uz=p[k+2]-p[i+2];
  const vx=p[l]-p[i],vy=p[l+1]-p[i+1],vz=p[l+2]-p[i+2];
  return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
}

// Limit both the small detail kernel and the lighting estimate to one
// connected sheet of rock. Nearby but separate surfaces can be almost
// coplanar. A shared point alone does not connect two triangles.
function connected(mesh,rock) {
  const {positions,indices:f}=mesh, stride=positions.length/3;
  const count=rock?model.terrainFaces:f.length/3;
  const faces=new Int32Array(count), normals=new Float64Array(3*count);
  const edges=new Map();
  function root(i) {
    while(faces[i]!==i) {
      faces[i]=faces[faces[i]];
      i=faces[i];
    }
    return i;
  }
  for(let j=0;j<count;j++) {
    faces[j]=j;
    const a=f[3*j], b=f[3*j+1], c=f[3*j+2];
    if(a===b)continue;
    if(rock&&(!model.underwater(a)||!model.underwater(b)||!model.underwater(c)))continue;
    const n=normal(mesh,j), l=Math.hypot(...n);
    if(!l)continue;
    for(let k=0;k<3;k++) {
      normals[3*j+k]=n[k]/l;
      const x=f[3*j+k], y=f[3*j+(k+1)%3];
      const edge=Math.min(x,y)*stride+Math.max(x,y);
      const other=edges.get(edge);
      if(other===undefined)edges.set(edge,j);
      else faces[root(j)]=root(other);
    }
  }
  for(let j=0;j<count;j++)faces[j]=root(j);
  edges.clear();
  return (i,j)=>{
    if(i===j)return true;
    if(faces[i]!==faces[j])return false;
    const a=3*i,b=3*j;
    return normals[a]*normals[b]+normals[a+1]*normals[b+1]+normals[a+2]*normals[b+2]>=Math.sqrt(.75);
  };
}

// Adjacent pieces of a continuous surface can share a color at the
// common edge. Require matching vertex indices, an unfolded projection
// and normals within 20 degrees. Nearby overlapping islands never qualify.
function adjacent(mesh,a,b,column) {
  const f=mesh.indices;
  let n=0;
  for(let j=0;j<3;j++){
    const k=f[3*a+j];
    if(k===f[3*b]||k===f[3*b+1]||k===f[3*b+2])n++;
  }
  if(n!==2)return false;
  const u=normal(mesh,a),v=normal(mesh,b);
  const dot=u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const facing=n=>n[0]*sin[column]-n[2]*cos[column];
  return facing(u)*facing(v)>0 && dot>.939693*Math.hypot(...u)*Math.hypot(...v);
}
function matchesRadius(r,near,tag) {
  // Tag 1 holds contrast on the current surface. The radius is rounded
  // to a millimetre. Allow ten microns of numerical slack in this check.
  const tolerance=tag===1 ? .00051 : .0011;
  return r>=.5 && r<=25 && Math.abs(r-near)<=tolerance;
}
function screen(mesh,rock,source,other) {
  const n=width*height;
  const mask=new Uint8Array(n);
  const first=new Int32Array(n), far=new Float64Array(n), near=new Float64Array(n);
  const gx=new Int8Array(n),gy=new Int8Array(n);
  const report={input:0,miss:0,boundary:0,steep:0,close:0,edge:0,kept:0,strict:0};
  for(let i=0;i<n;i++)if(source[8*i+3]){mask[i]=1;report.input++;}
  const next=jumps(mask);
  projection(mesh,rock,next,(i,j,tri)=>{
    const v=hit(tri);
    if(!v)return;
    if(!near[i]||v.r<near[i]) {
      far[i]=near[i];near[i]=v.r;first[i]=v.edge?-1:j;
      gx[i]=Math.max(-127,Math.min(127,v.x));gy[i]=Math.max(-127,Math.min(127,v.y));
    }else if(!far[i]||v.r<far[i])far[i]=v.r;
  });
  const radius=i=>(source[8*i+4]*256+source[8*i+5])*.001;
  for(let i=0;i<n;i++)if(mask[i]) {
    const r=radius(i);
    if(!matchesRadius(r,near[i],source[8*i+3]))report.miss++;
    else if(first[i]===-1)report.boundary++;
    else if(Math.max(Math.abs(gx[i]),Math.abs(gy[i]))>120)report.steep++;
    else if(far[i]&&far[i]-r<.065)report.close++;
    else continue;
    mask[i]=0;
  }
  projection(mesh,rock,next,(i,j,tri)=>{
    if(mask[i] && j!==first[i] && clips(tri,radius(i),gx[i],gy[i]) && !adjacent(mesh,j,first[i],i%width)){
      mask[i]=0;report.edge++;
    }
  });
  if(other) {
    report.covered=0;
    projection(other,true,jumps(mask),(i,j,tri)=>{
      if(mask[i]&&clips(tri)){mask[i]=0;report.covered++;}
    });
  }
  for(let i=0;i<n;i++) {
    const o=8*i;
    if(!mask[i]) {
      if(source[o+3])source.fill(0,o,o+8);
    }else{
      source[o+6]=128+gx[i];source[o+7]=128+gy[i];
      report.kept++;if(source[o+3]>=163)report.strict++;
    }
  }
  return {report,first};
}
module.exports={width,height,dy,step,hit,clips,jumps,projection,screen,connected,matchesRadius};

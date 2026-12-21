'use strict';
// BH-025. Illustrated furniture for the three small plaza shelters only.
// The plan sets the seats and roof outlines. Heights and hardware are
// estimates in metres, following the picnic assembly in landscape.js.
const assert=require('node:assert/strict');
const palette={
  shadeRoof:[34,135,185], shadeEdge:[157,180,184], shadeRib:[60,158,198],
  shadeFrame:[50,66,69], shadeTable:[61,83,84], shadeSeat:[56,78,80]
};
const turn=2*Math.PI;
const point=(angle,r,y)=>[Math.cos(angle)*r,y,Math.sin(angle)*r];

/** Build the three pinned plan placements without mutating the input.
 * Reject missing or malformed transforms. Return one indexed mesh per ID
 * in display metres, with local half-open face ranges and 8-bit sRGB.
 */
function shades(placements){
  assert(Array.isArray(placements)&&placements.length===3);
  const vector=(p,n)=>Array.isArray(p)&&p.length===n&&[...p].every(Number.isFinite);
  return Array.from(placements,({id,centerXYZ,axisXZ,widthM},i)=>{
    assert.equal(id,'shade'+(i+1));
    assert(vector(centerXYZ,3)&&vector(axisXZ,2));
    assert(Math.abs(Math.hypot(...axisXZ)-1)<.001);
    assert(Number.isFinite(widthM)&&widthM>=3&&widthM<=5);
    return shelter(id,centerXYZ,axisXZ,widthM/2);
  });
}

function shelter(id,[cx,cy,cz],axis,r){
  const length=Math.hypot(...axis),[ax,az]=axis.map(v=>v/length);
  const positions=[],indices=[],faces=Object.fromEntries(Object.keys(palette).map(k=>[k,[]]));
  // Local square to site, then [site Z, Y, -site X] once.
  const vertex=([x,y,z])=>positions.push(cz+az*x+ax*z,cy+y,-cx-ax*x+az*z)/3-1;
  // The two triangles collapse to one at a roof corner or a turned axis.
  function quad(out,a,b,c,d){
    if(a!==b&&b!==c)out.push(a,b,c);
    if(c!==d&&d!==a)out.push(a,c,d);
  }

  // Each standing seam folds into a hip. Share the full hip, soffit and
  // eave boundaries, including the four corners and the crown.
  const roofVertices=new Map();
  const underside=vertex([0,2.97,0]);
  const stations=[];
  for(let j=0;j<5;j++){
    const x=(j+.5)*r/5;
    stations.push([x-.019,0],[x-.007,.019],[x+.007,.019],[x+.019,0]);
  }
  stations.push([r-.055,0],[r,0]);
  const span=[...stations.map(([x,h])=>[-x,h]).reverse(),[0,0],...stations];
  for(let side=0;side<4;side++){
    const rotate=(x,y,z)=>[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][side];
    const roof=(x,y,z)=>{
      const p=rotate(x,y,z),key=p.join(',');
      if(!roofVertices.has(key))roofVertices.set(key,vertex(p));
      return roofVertices.get(key);
    };
    let prev;
    for(const [x,h] of span){
      const d=Math.abs(x), end=d+.045;
      const hip=roof(x,3.04-.57*d/r+.021,d);
      const fold=d===r?hip:roof(x,3.04-.57*end/r+h,end);
      const top=d===r?hip:roof(x,2.47+h,r);
      const base=roof(x,2.4,r);
      if(prev){
        quad(h||prev.h?faces.shadeRib:faces.shadeRoof,prev.top,top,fold,prev.fold);
        quad(faces.shadeRib,prev.fold,fold,hip,prev.hip);
        quad(faces.shadeEdge,prev.top,prev.base,base,top);
        faces.shadeEdge.push(base,prev.base,underside);
      }
      prev={hip,fold,top,base,h};
    }
    // Rafters bear on the central collar with a knee under each hip.
    const run=r-.1, y=2.94-.57*run/r;
    for(const x of [0,run])beam([0,2.94,0],rotate(x,y,run),.064,.078);
    beam(rotate(-run,y,run),rotate(run,y,run),.064,.078);
    beam(rotate(.042,2.34,.042),rotate(.74,2.94-.57*.74/r,.74),.052,.056);
  }

  // A closed rectangular section along a sloping or horizontal member.
  function beam(a,b,width,depth){
    const [x,y,z]=b.map((v,i)=>v-a[i]),flat=Math.hypot(x,z),len=Math.hypot(flat,y);
    const lateral=[z/flat,0,-x/flat];
    const up=[-x*y/flat/len,flat/len,-z*y/flat/len];
    const ends=[a,b].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>
      vertex(p.map((v,i)=>v+.5*(s*width*lateral[i]+t*depth*up[i])))));
    const [lo,hi]=ends, out=faces.shadeFrame;
    quad(out,...lo.slice().reverse());
    quad(out,...hi);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(out,lo[i],lo[j],hi[j],hi[i]);
    }
  }

  // Turn a closed [radius, height] section. Partial turns have capped
  // ends so all four benches keep a solid edge when seen from underneath.
  function turnSection(out,section,n,origin=[0,0,0],start=0,sweep=turn){
    const full=sweep===turn;
    const axis=section.map(([r,y])=>r===0?vertex([origin[0],y,origin[2]]):null);
    const slices=Array.from({length:full?n:n+1},(_,i)=>section.map(([r,y],j)=>
      axis[j]??vertex(point(start+sweep*i/n,r,y).map((v,k)=>v+origin[k]))));
    for(let i=0;i<n;i++){
      const a=slices[i],b=slices[(i+1)%slices.length];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        quad(out,a[j],a[k],b[k],b[j]);
      }
    }
    if(!full)for(let j=1;j<section.length-1;j++){
      const a=slices[0],b=slices[n];
      out.push(a[0],a[j+1],a[j],b[0],b[j],b[j+1]);
    }
  }

  // Flanged mast, knee collar and table carried by the same post.
  turnSection(faces.shadeFrame,[
    [0,-.035],[.15,-.035],[.15,.021],[.09,.021],[.072,.055],
    [.072,2.285],[.093,2.30],[.093,2.38],[.072,2.395],
    [.072,2.86],[.112,2.88],[.112,2.972],[0,2.972]
  ],16);
  turnSection(faces.shadeTable,[
    [.07,.728],[.67,.728],[.69,.742],[.69,.778],[.678,.79],[.07,.79]
  ],32);
  for(let i=0;i<4;i++){
    const center=i*turn/4;
    turnSection(faces.shadeSeat,[
      [.92,.39],[1.23,.39],[1.24,.4],[1.24,.43],
      [1.23,.44],[.92,.44],[.91,.43],[.91,.4]
    ],10,[0,0,0],center-3*turn/32,3*turn/16);
    for(const angle of [center-turn/16,center+turn/16]){
      const at=(radius,y)=>point(angle,radius,y);
      turnSection(faces.shadeFrame,[
        [0,-.026],[.062,-.026],[.062,.014],[.033,.014],[.033,.383],[0,.383]
      ],8,at(1.075,0));
      beam(at(.942,.377),at(1.208,.377),.067,.04);
      beam(at(.056,.455),at(1.075,.206),.046,.045);
      beam(at(.056,.598),at(.575,.734),.044,.042);
    }
  }

  const groups=Object.entries(faces).map(([name,triangles])=>{
    const start=indices.length/3;
    indices.push(...triangles);
    return {name,faces:[start,indices.length/3],previewSrgb:[...palette[name]]};
  });
  return {id,positions,indices,groups};
}
module.exports={shades};

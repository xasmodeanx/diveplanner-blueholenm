// BH-012–014. A hand-drawn key for the dry surroundings. Project the paths,
// shade roofs and tree clumps onto the same local grid as the 2016 relief.
// Exclude all of this contextual art from the ruler and the central section.
function createSpringLandscape(T,model,scene,lighting) {
  'use strict';
  const {cx,cz} = model, heights = globalThis.SpringGround;
  const [northX,northZ]=SpringAtlas.north;
  // Drawing coordinates use a 120 m square centered on UTM (529836,3866491).
  function here(u,v) {
    const e = (u-450)/7.5-.33, n = (450-v)/7.5+8.99;
    return [n*northX-e*northZ,n*northZ+e*northX];
  }
  let seed=201627;
  function roll() {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const half=82;
  const art=document.createElement('canvas');
  art.width=art.height=1536;
  const g=art.getContext('2d'), scale=art.width/(2*half), d=scale/7.5;
  const dot=(x,y,a,b,r,ink)=>{
    g.fillStyle=ink;
    g.beginPath(); g.ellipse(x,y,a,b,r,0,Math.PI*2);
    g.fill();
  };
  function stroke(path,width,color) {
    g.strokeStyle=color; g.lineWidth=width;
    g.stroke(new Path2D(path));
  }
  // The painter's plane is parallel to display X,Z, increasing right and down.
  // Compose the map transform from the same projected north as the compass.
  const [x0,z0]=here(0,0);
  g.setTransform(-northZ*d,northX*d,-northX*d,-northZ*d,
    (x0-cx+half)*scale,(z0-cz+half)*scale);
  g.fillStyle='#b89363';g.fillRect(-600,-600,2100,2100);
  const ground=['#e9c4871f','#ffdd9e28','#905a3329','#55573426','#947a4e44','#b8894b44'];
  for(let i=0;i<5600;i++) {
    const x=roll()*1700-400,z=roll()*1700-400,r=(1+roll()**3*30);
    dot(x,z,r*1.4,r,roll()*Math.PI,ground[i%ground.length]);
  }
  const groves=[
    [238,115,142,113],[79,224,83,150],[327,282,78,40],[395,200,84,34],
    [532,194,90,95],[680,270,141,66],[723,412,164,83],[644,524,71,76],
    [403,571,31,52],[404,739,23,128],[830,36,132,78],[25,485,41,115],
    [1050,250,151,230],[-66,-19,120,104],[443,-78,253,85],[208,989,145,59]
  ];
  const bushes=[];
  for(const [x,y,rx,ry] of groves){
    for(let i=0;i<48;i++) {
      const a=roll()*Math.PI*2,t=Math.sqrt(roll());
      const u=x+t*rx*Math.cos(a), v=y+t*ry*Math.sin(a);
      const [px,pz]=here(u,v);
      if(Math.hypot(px-cx,pz-cz)<15 || apron(px,pz))continue;
      const r=8+13*roll();
      dot(u,v,r,r*.88,a,i%2?'#36614b28':'#68844841');
      if (i%2===0) bushes.push([u,v,.3+roll()*1.5]);
    }
  }
  g.lineJoin=g.lineCap='round';
  const walks=[
    ['M -14 394 Q 186 377 263 236 T 410 18 L 466 -233',21,'#d9b47e'],
    ['M 154 443 L 311 443 L 356 312',10,'#dabc84'],
    ['M 187 615 L 322 480 L 344 513 L 337 660 L 333 879',10,'#efd09d'],
    ['M 245 393 L 318 414 Q 339 314 422 316 T 552 335',13,'#f2d2a0'],
    ['M 285 412 L 319 401 L 319 457 Q 319 517 398 522 L 456 530',25,'#ead0a6'],
    ['M 441 533 Q 520 548 533 500 L 561 535 Q 549 570 463 582',28,'#e1cba6'],
    ['M 402 313 Q 463 283 516 305 T 614 355',23,'#e2bd7d'],
    ['M 465 339 L 493 326 L 526 301',17,'#e4c992'],
    ['M 510 528 Q 609 456 562 376 Q 568 342 531 321',11,'#c1925d'],
    ['M 190 257 Q 257 196 429 169 L 893 140',6,'#cdac73'],
    ['M 539 351 L 646 320 L 732 267 Q 785 266 864 222',6,'#d3b685'],
    ['M 585 431 Q 730 470 943 568',8,'#d9b47e'],
    ['M 358 616 L 382 994',16,'#785933'],
    ['M 385 545 L 384 589',11,'#dfbc80']
  ];
  for(const [p,w,c] of walks){
    stroke(p,w+6,'#72422228');stroke(p,w+2,'#986e4766');stroke(p,w,c);
  }
  for(let i=0;i<24000;i++) {
    const x=roll()*1320-210,y=roll()*1320-210,r=.3+roll()*3;
    dot(x,y,r,r*.72,roll()*2,i%3?'#ffffc825':'#46362338');
  }
  const trees=[
    [208,395,6],[245,383,5.7],[394,594,6.7],[419,573,7.4],[403,705,5],
    [407,756,6],[615,420,4.3],[646,411,3.3],[591,404,3.9],
    [608,288,4.6],[337,270,5.5],[282,317,4.8],[472,245,4.6],
    [736,318,4.2],[722,408,4.4],[145,80,6],[327,115,6.7],[510,110,6.6]
  ];
  const blocks=[
    [260,363,10.1,8,.64,3.1,0xe9dbc3],
    [569,732,23,9,.025,3.4,0x4c92ac],
    [73,741,21,30,.048,4.1,0x538d93],
    [217,736,18,26,.06,4.2,0x498990],
    [215,833,24,17,.047,4.3,0x468a98],
    [817,710,9,7,.62,3.1,0x458ca3],
    [483,575,4,4,-.06,2.8,0x208fc0],
    [516,598,4,4,-.2,2.8,0x348faa],
    [501,639,4,4,.10,2.8,0x1b85b0]
  ];
  for(const [x,y,w,h,a] of blocks){
    g.save();g.translate(x+11,y-4);g.rotate(a);g.fillStyle='#3023155c';
    if(w>5)g.fillRect(-w*3.75,-h*3.75,w*7.5,h*7.5);
    else dot(-5,2,w*3.75,w*3.45,0,'#211e2770');
    g.restore();
  }
  for(const [x,y,h] of bushes.concat(trees)){
    if(apron(...here(x,y)))continue;
    dot(x+3*h,y-.7*h,h*4,h*2.6,-.25,'#3f362797');
    dot(x+1.5*h,y,h*3.4,h*2.8,0,'#36362268');
  }
  const paint = new T.CanvasTexture(art);
  paint.flipY=false;
  paint.anisotropy=2;
  const group=new T.Group();
  group.name='Illustrated surroundings';
  scene.add(group);
  // Bilinear interpolation of valid grid cells only. A missing block over a
  // roof or beyond sampled land continues the previous illustrated ring.
  function height(x,z,prior=.35) {
    if(!heights) return prior;
    const u=(x-cx)*.5+40, v=(z-cz)*.5+40;
    const i=Math.floor(u), j=Math.floor(v);
    let sum=0, w=0;
    for(let a=i;a<=i+1;a++) for(let b=j;b<=j+1;b++){
      const h=heights[b]?.[a];
      if(h==null) continue;
      const weight=(1-Math.abs(a-u))*(1-Math.abs(b-v));
      sum+=weight*h;w+=weight;
    }
    return w?sum/(10*w):prior;
  }
  // Merge the tiny faceted shapes into a single draw call.
  const pts=[],colors=[], faces=[];
  const light=new T.Vector3(-.18,.93,.36).normalize();
  function put(a,b,c,color,gain=1) {
    const tint=new T.Color(color);
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
    tint.multiplyScalar(gain*(.73+.3*Math.abs(n.dot(light))));
    for(const v of [a,b,c]){
      faces.push(pts.length/3);
      pts.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);
    }
  }
  // The spring is ringed by low scrub and small trees with irregular,
  // fairly open crowns. Keep the actual flight and staging area clear.
  function apron(x,z){return x>-13 && x<.5 && z>-4.3 && z<12;}
  function beam(a,b,r,t,wood,sides=5) {
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
    const ring=[];
    for(let i=0;i<sides;i++){
      const angle=i*2*Math.PI/sides;
      const n=new T.Vector3(Math.cos(angle),0,Math.sin(angle)).applyQuaternion(q);
      ring.push([a.clone().addScaledVector(n,r),b.clone().addScaledVector(n,t)]);
    }
    for(let i=0;i<sides;i++){
      const [s,u]=ring[i], [p,v]=ring[(i+1)%sides];
      put(s,p,u,wood);put(u,p,v,wood);
    }
  }
  function crown(center,s,leaf,gain=1) {
    const cap=center.clone(), bottom=center.clone();
    cap.y+=s*.77; bottom.y-=s*.62;
    const vertices=[];
    for(let i=0;i<7;i++) {
      const a=i*2*Math.PI/7,r=s*(.68+.48*roll());
      vertices.push(new T.Vector3(center.x+Math.cos(a)*r,center.y+s*(roll()-.4)*.69,
        center.z+Math.sin(a)*r));
    }
    for(let i=0;i<7;i++) {
      const a=vertices[i],b=vertices[(i+1)%7];
      const shade=gain*(.87+roll()*.4);
      put(a,b,cap,leaf,shade*1.24);
      put(b,a,bottom,leaf,shade*.71);
    }
  }
  function bush(u,v,h,tree) {
    const [x,z]=here(u,v);
    if(Math.hypot(x-cx,z-cz)>78 || apron(x,z))return;
    const y=height(x,z);
    const at=(dx,dy,dz)=>new T.Vector3(x+dx,y+dy,z+dz);
    const palette=tree ? [0x37654a,0x496d46,0x425f36,0x3a6348] : [0x64733e,0x77814d,0x717236,0x838248];
    const leaf=palette[Math.floor(roll()*palette.length)];
    if(!tree){
      const tall=h*.73;
      for(let j=0;j<3;j++){
        const a=2.31*j,s=tall*(j?.45:.65);
        crown(at(Math.cos(a)*s*.64,s*.58,Math.sin(a)*s*.64),s,leaf);
      }
      return;
    }
    const wood=0x665041;
    const fork=at(h*.046,h*.37,-.06);
    beam(at(0,-.9,0),fork,.037*h,.024*h,wood,7);
    for(let j=0;j<8;j++){
      const a=2.4*j, r=h*(.14+.23*roll())*(j===7?.24:1);
      const l=at(Math.cos(a)*r*.68,h*(.49+.14*roll()),Math.sin(a)*r*.67);
      const t=at(Math.cos(a)*r,h*(j===7?.88:.62+.19*roll()),Math.sin(a)*r);
      beam(fork,l,.013*h,.009*h,wood);
      beam(l,t,.009*h,.003*h,wood);
      for(let i=0;i<5;i++){
        const angle=2.399*i+j;
        const v=t.clone();
        v.x+=Math.cos(angle)*h*.107;v.z+=Math.sin(angle)*h*.107;
        v.y+=h*(roll()-.42)*.15;
        beam(t,v,.0035*h,.001*h,wood,3);
        const size=(.077+.066*roll())*h;
        crown(v,size,leaf);
        // Small sunlit tufts break the silhouette and leave sky gaps.
        v.x+=size*.59;v.y+=size*.48;
        crown(v,.56*size,leaf,1.18);
      }
    }
  }
  // Open blue metal shades in the entry plaza, each on a single
  // support with a round table and curved benches underneath.
  function picnic(x,z,r,base,roof) {
    const point=(i,d,h)=>new T.Vector3(x+d*Math.cos(i*Math.PI/8),base+h,z+d*Math.sin(i*Math.PI/8));
    const pole=0x3c5055, edge=0x23566e;
    beam(point(0,0,-.66),point(0,0,3.03),.073,.064,pole,8);
    for(let i=0;i<16;i++){
      const a=point(i,r,2.47), b=point(i+1,r,2.47);
      const c=point(i,r,2.4), d=point(i+1,r,2.4);
      const hub=point(0,0,3.04);
      put(a,hub,b,roof,.98+.15*(i%2));
      put(c,a,b,edge);put(c,b,d,edge);
      beam(hub,c,.023,.021,edge,3);
      const u=point(i,.69,.79), v=point(i+1,.69,.79);
      put(point(0,0,.79),u,v,pole);
      put(point(i,.69,.72),u,v,edge);
      put(point(i,.69,.72),v,point(i+1,.69,.72),edge);
      if(i%4===3)continue;
      const l=point(i,.91,.44), j=point(i+1,.91,.44);
      const m=point(i,1.24,.44), k=point(i+1,1.24,.44);
      put(l,j,k,pole);put(l,k,m,pole);
      if(i%4===0 || i%4===2){
        beam(point(i+.5,1.08,-.49),point(i+.5,1.08,.44),.045,.045,pole);
        beam(point(i+.5,1.08,.23),point(i+.5,.058,.47),.029,.029,pole);
      }
    }
  }
  for(const item of bushes) bush(...item,false);
  for(const item of trees) bush(...item,true);
  for(const [u,v,w,b,a,h,roof] of blocks) {
    const [x,z]=here(u,v);
    const base=height(x,z);
    if(w<=5){picnic(x,z,w*.5,base,roof);continue;}
    const p=(dx,dz,y)=>{
      const [x,z]=here(u+7.5*(dx*Math.cos(a)-dz*Math.sin(a)),v+7.5*(dx*Math.sin(a)+dz*Math.cos(a)));
      return new T.Vector3(x,base+y,z);
    };
    const corners=[[-w/2,-b/2],[w/2,-b/2],[w/2,b/2],[-w/2,b/2]];
    for(let i=0;i<4;i++){
      const [l,r]=[corners[i],corners[(i+1)%4]];
      const t=p(...l,h),s=p(...r,h);
      const wall=i===2?0xb79875:0xdec4a1;
      put(p(...l,-1.8),t,s,wall); put(p(...l,-1.8),s,p(...r,-1.8),wall);
      put(t,s,p(0,0,h+.84),roof,[.91,1.08,1.14,.84][i]);
    }
  }
  const props = new T.BufferGeometry();
  props.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  props.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  props.setIndex(faces);
  const propsMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const furniture=new T.Mesh(props,propsMaterial);
  group.add(furniture);
  function extend(edge,geometry,material){
    const positions=[], indices=[], count=edge.length;
    const rows=31;
    for(let i=0;i<count;i++){
      const [x,y,z]=edge[i];
      let level=y;
      for(let j=0;j<=rows;j++){
        const t=1+(79/model.extent-1)*j/rows;
        const u=cx+t*(x-cx), v=cz+t*(z-cz);
        if(j)level=height(u,v,level);
        positions.push(u,level,v);
        if(j===rows)continue;
        const a=i*(rows+1)+j,b=(i+1)%count*(rows+1)+j;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
    const collar=new T.Mesh(geometry({positions,indices}),material);
    collar.name='Surrounding relief';
    group.add(collar);
  }
  function show(active){
    group.visible=active;
    propsMaterial.color.setHex([0xffffff,0xffece4,0xffab87,0x39537a][lighting.light.value]||0xffffff);
  }
  return {paint,extend,show,furniture};
}

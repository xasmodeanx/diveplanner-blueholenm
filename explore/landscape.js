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
  // A cutout of many tiny sprays, turned in space around actual forks.
  // Generate it locally once. Distant leaves merge in the mip levels.
  function leaves(){
    const art=document.createElement('canvas');
    art.width=art.height=512;
    const g=art.getContext('2d');
    const paint=(x,y,r,green,brighter)=>{
      const lum=Math.max(45,Math.min(255,Math.round(green)));
      g.fillStyle='rgb('+Math.floor(lum*(brighter?.98:.86))+','+lum+','+Math.floor(lum*.84)+')';
      g.beginPath();
      g.ellipse(x,y,r,r*(.32+.44*roll()),3.14*roll(),0,2*Math.PI);
      g.fill();
    };
    for(let i=0;i<43;i++){
      const a=i*2.4,length=80+131*roll(),x=256+length*Math.cos(a),y=256+length*Math.sin(a);
      const shade=141+(.5-y/512)*99+roll()*76;
      g.beginPath();
      g.moveTo(256,256);
      g.quadraticCurveTo(247+(x-256)*.55,231+(y-256)*.45,x,y);
      g.lineWidth=2.9;
      g.strokeStyle='#7b6852';
      g.stroke();
      for(let j=0;j<7;j++){
        const u=(j+1)/7,phi=a+1.7*(j%2?1:-1);
        const t=roll()*35;
        const xx=256+(x-256)*u+Math.cos(phi)*t, yy=256+(y-256)*u+Math.sin(phi)*t;
        const light=shade*(.59+.45*u);
        for(let k=0;k<21;k++){
          const angle=2.4*k, r=33*Math.sqrt(roll());
          const px=xx+r*Math.cos(angle),py=yy+r*.78*Math.sin(angle);
          paint(px,py,5+roll()*9,light+roll()*76-(py-yy)*1.86,k%3===0);
        }
      }
    }
    const texture=new T.CanvasTexture(art);
    texture.anisotropy=2;
    return texture;
  }
  const leafArt=leaves();
  function bundle(){
    return {wood:[],inks:[],faces:[],sprays:[],colors:[],indices:[],uv:[]};
  }
  let scatter=bundle();
  const paintMaterials=[];
  function tint(materials) {
    const ink=[0xffffff,0xffece4,0xffab87,0x39537a][lighting.light.value]||0xffffff;
    for(const material of materials)material.color.setHex(ink);
  }
  function draw(batch,name){
    const parts=new T.Group();
    parts.name=name;
    const bark=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const thicket=new T.MeshBasicMaterial({
      vertexColors:true,side:T.DoubleSide,map:leafArt,alphaTest:.61
    });
    const mesh=(p,c,f,material,uv)=>{
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute(p,3));
      shape.setAttribute('color',new T.Float32BufferAttribute(c,3));
      if(uv)shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      shape.setIndex(f);
      const part=new T.Mesh(shape,material);
      part.layers.enable(1);
      parts.add(part);
    };
    mesh(batch.wood,batch.inks,batch.faces,bark);
    mesh(batch.sprays,batch.colors,batch.indices,thicket,batch.uv);
    // The visitor may have selected sunset or night before arrival.
    tint([bark,thicket]);
    paintMaterials.push(bark,thicket);
    return parts;
  }
  const light=new T.Vector3(-.18,.93,.36).normalize();
  function put(a,b,c,color,gain=1) {
    const tint=new T.Color(color);
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
    tint.multiplyScalar(gain*(.73+.3*Math.abs(n.dot(light))));
    for(const v of [a,b,c]){
      scatter.faces.push(scatter.wood.length/3);
      scatter.wood.push(v.x,v.y,v.z);scatter.inks.push(tint.r,tint.g,tint.b);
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
    const {sprays,colors,indices,uv}=scatter;
    const start=roll()*Math.PI;
    for(let ring=0;ring<3;ring++){
      const angle=start+ring*2.07,lean=(ring===2?1.32:.24)+.46*(roll()-.5);
      const r=s*(1.12+.35*roll()), lift=r*Math.cos(lean),off=r*Math.sin(lean);
      const a=new T.Vector3(r*Math.cos(angle),0,r*Math.sin(angle));
      const b=new T.Vector3(-off*Math.sin(angle),lift,off*Math.cos(angle));
      const first=sprays.length/3;
      const tone=new T.Color(leaf);
      const bright=gain*(.85+.38*roll());
      for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const p=center.clone().addScaledVector(a,x).addScaledVector(b,y);
        sprays.push(p.x,p.y,p.z);
        uv.push(.5+.5*x,.5+.5*y);
        const t=bright*(ring===2?1.03:1+.22*y);
        colors.push(tone.r*t,tone.g*t,tone.b*t);
      }
      indices.push(first,first+1,first+2,first,first+2,first+3);
    }
  }
  function bush(u,v,h,tree) {
    const [x,z]=here(u,v);
    if(Math.hypot(x-cx,z-cz)>78 || apron(x,z))return;
    shrub(x,height(x,z),z,h,tree);
  }
  function shrub(x,y,z,h,tree) {
    const at=(dx,dy,dz)=>new T.Vector3(x+dx,y+dy,z+dz);
    const palette=tree ? [0x475b4d,0x546044,0x676849,0x3e584e] : [0x616a50,0x6a785e,0x888755,0x717c55];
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
    const fork=at(h*.046,h*.265,-.06);
    beam(at(0,-.9,0),fork,.037*h,.024*h,wood,7);
    for(let j=0;j<8;j++){
      const a=2.4*j, r=h*(.14+.23*roll())*(j===7?.24:1);
      const l=at(Math.cos(a)*r*.68,h*(.49+.14*roll()),Math.sin(a)*r*.67);
      const t=at(Math.cos(a)*r,h*(j===7?.86:.55+.22*roll()),Math.sin(a)*r);
      beam(fork,l,.013*h,.009*h,wood);
      beam(l,t,.009*h,.003*h,wood);
      for(let i=0;i<5;i++){
        const angle=2.399*i+j;
        const v=t.clone();
        v.x+=Math.cos(angle)*h*.107;v.z+=Math.sin(angle)*h*.107;
        v.y+=h*(roll()-.42)*.15;
        beam(t,v,.0035*h,.001*h,wood,3);
        const size=(.066+.074*roll())*h;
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
  const furniture=new T.Group();
  const original=draw(scatter,'Illustrated trees and shelters');
  furniture.add(original);
  group.add(furniture);
  scatter=null;
  let ridge,grove,collar;
  // On the brow, plant explicitly on a surface in the replacement
  // mesh. Omit anything that would land on a wall, stair or walkway.
  function plant(mesh){
    if(ridge)return;
    const {positions:p,indices:f,colors}=mesh;
    function ground(x,z){
      let top=-Infinity,kind;
      for(let i=0;i<f.length;i+=3){
        const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
        const u=x-p[a],v=z-p[a+2],ax=p[b]-p[a],az=p[b+2]-p[a+2];
        const bx=p[c]-p[a],bz=p[c+2]-p[a+2],det=ax*bz-bx*az;
        const s=(u*bz-v*bx)/det,t=(v*ax-u*az)/det;
        if(!(s>=0 && t>=0 && s+t<=1))continue;
        const y=p[a+1]+s*(p[b+1]-p[a+1])+t*(p[c+1]-p[a+1]);
        if(y>top){ top=y; kind=colors[4*f[i]+3]; }
      }
      return kind<7?top:null;
    }
    scatter=bundle();
    const brush=[
      [22.3,-17.5,1.82],[24,-16.7,2.18],[24.6,-15,.8],[25.6,-15.3,1.24],
      [26,-14,1.12],[27.5,-13,2.05],[28.2,-11,1.55],[28.35,-9.9,1.04],
      [28.4,-9,1.29],[28.5,-8.2,.81],[28.2,-7,1.14],[28.1,-6.4,.72],
      [28.3,-5,.93],[28,-3,1.04],[27.4,-1.7,.58],[27.6,.4,.97],
      [26.8,2,1.26],[26.4,3.3,.79],[26.5,4.6,1.28],[26.2,5.8,.96],
      [24.9,6,1.33],[24.2,7.3,1.52],[24,8.9,.91],[23,10,1.28],
      [22.8,11.2,1.72],[20.7,11.5,1.85],[18.2,11.3,2.03],[16.5,11.6,1.26],
      [23.7,-5.3,.79],[24.4,-5.51,.86],[24.5,-6.25,.51],[22.6,4.1,.45],
      [20.6,5.88,.54],[19.7,6.89,.69],[18.7,7.8,.85],[17.3,8.24,.85],
      [14.7,-16,.52],[14,-16.15,.69],[15.5,-16.1,.81]
    ];
    const timber=[[27.3,-13.8,4.5],[28.35,-10.3,5.3],[28.8,-7.4,2.88],
      [28.25,-1.36,3.6],[27.5,3.66,2.29],[26.2,5.7,3.3],[24.35,9.4,4.1],[20.5,12,4.34]];
    for(const list of [brush,timber])for(const [x,z,h] of list){
      const y=ground(x,z);
      if(y!=null)shrub(x,y,z,h,list===timber);
    }
    // Crevices by the west return and above the water on the east.
    // Start on two exposed triangles of this pinned mesh.
    for(const [face,s] of [[22043,.57],[14522,.93]]){
      const root=new T.Vector3();
      for(let j=0;j<3;j++)root.add(new T.Vector3().fromArray(p,3*f[3*face+j]));
      root.multiplyScalar(1/3);
      for(let i=0;i<12;i++){
        const tip=root.clone();
        tip.x-=s*(.3+roll()*.79);tip.z+=s*(roll()-.5)*1.38;tip.y+=s*(roll()-.68)*1.78;
        beam(root,tip,.028,.011,0x514738,4);
        crown(tip,s*(.29+.31*roll()),i%3?0x747d5e:0x566749);
      }
    }
    ridge=draw(scatter,'Vegetation on the cliff');
    ridge.visible=false;
    furniture.add(ridge);
    scatter=null;
  }
  function showRim(active){if(ridge)ridge.visible=active;}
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
    collar=new T.Mesh(geometry({positions,indices}),material);
    collar.name='Surrounding relief';
    group.add(collar);
  }
  function show(active){
    group.visible=active;
    tint(paintMaterials);
  }
  // The old trees and the new planting plan occupy different grades.
  // Attach only after both the replacement bank and the grounds arrive.
  // The recognizable tree line on the entry bank is separate from
  // the open-country scatter. Bend the trunks over the grass and fork
  // them at different heights. Root each on an actual ground triangle.
  const entryRoots=[];
  function entryTrees(rim){
    const {attributes:{position:p,pigment:k},index}=rim.geometry;
    const roots=[
      [-2.66,-4.93,7.8,.17,-.20],[-1.88,-9.32,8.64,.12,.09],
      [2.93,-14.87,6.72,.04,.24],[9.72,-15.78,8.15,.085,.28],
      [-1.71,5.64,5.68,-.16,.25],[2.65,9.12,6.67,.18,-.12],
      [8.42,11.5,4.94,.13,-.25],[-4.79,7.14,4.2,-.05,.16]
    ];
    const leaf=[0x53743e,0x55613d,0x687448,0x425e40,0x506d4c];
    const down=new T.Vector3(0,-1,0),hit=new T.Vector3();
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
    const cast=new T.Ray(new T.Vector3(),down);
    const point=(v,i)=>v.fromBufferAttribute(p,index.getX(i));
    function bed(x,z,accept){
      cast.origin.set(x,9,z);
      let y=-100,kind;
      for(let i=0;i<index.count;i+=3){
        point(a,i);
        if(Math.abs(a.x-x)>6 || Math.abs(a.z-z)>6)continue;
        if(!cast.intersectTriangle(a,point(b,i+1),point(c,i+2),false,hit) || hit.y<=y)continue;
        y=hit.y;kind=k.array[index.getX(i)*4+3];
      }
      return y>.04 && accept.includes(kind)?new T.Vector3(x,y,z):null;
    }
    entryRoots.length=0;
    for(const [x,z,h,lean,sway] of roots){
      const origin=bed(x,z,[0,14,28]);
      if(!origin)continue;
      entryRoots.push([x,z]);
      const bark=roll()<.5?0x63594a:0x544e42;
      const base=origin.clone().addScaledVector(down,.32);
      const hip=origin.clone().add(new T.Vector3(lean,.19,sway).multiplyScalar(h*.48));
      const fork=origin.clone().add(new T.Vector3(lean,.49,sway).multiplyScalar(h*.71));
      const trunk=(a,b,r,t,sides=7)=>{
        const v=b.clone().sub(a);
        beam(a.clone().addScaledVector(v,-.054),b.clone().addScaledVector(v,.047),h*r,h*t,bark,sides);
      };
      trunk(base,hip,.037,.026,10);
      trunk(hip,fork,.027,.021,9);
      for(let j=0;j<7;j++){
        const a=2.38*j+roll()*.56;
        const b=origin.clone().add(new T.Vector3(Math.cos(a)*.51,-.12,Math.sin(a)*.51));
        trunk(origin.clone().lerp(hip,.46),b,.017,.005,5);
      }
      for(let j=0;j<6;j++){
        const a=j*2.399+.57*roll(),r=h*(j===0?.051:.14+.128*roll());
        const shoulder=fork.clone().add(new T.Vector3(Math.cos(a)*r*.68,h*(.104+roll()*.24),Math.sin(a)*r*.68));
        const limb=shoulder.clone().add(new T.Vector3(Math.cos(a+.37)*r*.59,h*(.12+roll()*.15),Math.sin(a+.37)*r*.59));
        trunk(fork,shoulder,.016,.009);
        trunk(shoulder,limb,.010,.006);
        for(let u=0;u<6;u++){
          const az=u*2.4+j,r=h*(.041+roll()*.129);
          const start=shoulder.clone().lerp(limb,.21+.79*roll());
          const tip=start.clone().add(new T.Vector3(r*Math.cos(az),h*(.03+.17*roll()),r*Math.sin(az)));
          trunk(start,tip,.005,.0017,5);
          const tone=leaf[Math.floor(roll()*leaf.length)];
          const s=(.049+roll()*.074)*h;
          crown(tip,s,tone,.95);
          const edge=tip.clone().add(new T.Vector3(.64*s*Math.cos(az),.43*s,.71*s*Math.sin(az)));
          // A secondary twig connects the outer spray even in silhouette.
          beam(tip,edge,.009,.004,bark,3);
          crown(edge,.71*s,tone,1.17);
        }
      }
    }
    // Silver foliage beside the raised step, low scrub at the two
    // returns. Keep the stair flight, masonry and east lip open.
    const clumps=[
      [7.38,6.67,.83],[8.17,6.83,1.55],[8.57,7.1,1.66],[9.12,6.83,1.12],
      [9.51,6.75,.78],[10.23,6.75,.48],[11.26,7.27,.61],[12.01,7.14,.79],
      [12.12,13.3,.76],[12.55,13.21,1.34],[11.31,12.7,.66],[13.3,14.5,.54],
      [4.13,-14.96,.44],[5.42,-15.42,.61],[6.5,-15.91,.58],[6.81,-15.82,.37],
      [8.71,-16.4,.7],[10.4,-16.54,.52],[12.26,-17.6,.66],[13.06,-17.51,.88]
    ];
    for(const [x,z,h] of clumps){
      const root=bed(x,z,[0,1,14]);
      if(!root)continue;
      const leaf=roll()<.62?0x657847:0x748951;
      for(let j=0;j<11;j++){
        const ang=2.39*j,r=h*(.13+.18*roll());
        const tip=root.clone();
        tip.x+=r*Math.cos(ang);tip.z+=r*Math.sin(ang);tip.y+=h*(.23+.58*roll());
        beam(root,tip,.017,.006,0x615342,3);
        crown(tip,h*(.15+.17*roll()),leaf,1.18);
      }
    }
    // Short bunchgrass grows only on the grass faces themselves.
    // Scatter by horizontal area to avoid strips along the mesh edges.
    const tuft=new T.Vector3(),left=new T.Vector3(),right=new T.Vector3(),tip=new T.Vector3();
    for(let i=0;i<index.count;i+=3){
      const kind=k.array[index.getX(i)*4+3];
      if(kind!==14 && kind!==0 && kind!==1)continue;
      point(a,i);point(b,i+1);point(c,i+2);
      if(kind===1 && Math.min(a.z,b.z,c.z)<11.8)continue;
      if(kind===0 && Math.min(a.y,b.y,c.y)<1.4)continue;
      const area=.5*Math.abs((a.x-c.x)*(b.z-c.z)-(b.x-c.x)*(a.z-c.z));
      const count=Math.floor(roll()+area*(kind===14?6.7:1.35));
      for(let j=0;j<count;j++){
        const u=Math.sqrt(roll()),v=u*roll();
        tuft.copy(a).multiplyScalar(1-u).addScaledVector(b,u-v).addScaledVector(c,v);
        if(tuft.y<.014)continue;
        const green=tuft.y<.38 || (tuft.x>6 && tuft.z>5 && tuft.z<8);
        const ink=green?[0x607d2e,0x81962f,0x556e32]:[0x928440,0x968d53,0x6a7533];
        const h=(green?.075:.054)+roll()**2*(green?.205:.153);
        for(let l=0;l<9;l++){
          const angle=l*2.399+roll(),x=Math.cos(angle),z=Math.sin(angle);
          const w=.065*h,r=h*(.22+.65*roll()),s=r*.31;
          left.set(tuft.x+x*s-z*w,tuft.y-.022,tuft.z+z*s+x*w);
          right.set(tuft.x+x*s+z*w,tuft.y-.022,tuft.z+z*s-x*w);
          tip.set(tuft.x+x*r,tuft.y+h*(.33+.67*roll()),tuft.z+z*r);
          put(left,right,tip,ink[l%3],.79+.52*roll());
        }
      }
    }
  }
  function plantGrounds(trees,rim){
    if(grove)return grove;
    const start=seed;
    seed=8935;
    scatter=bundle();
    try{
      for(let i=0;i<trees.length;i+=5)
        shrub(trees[i],trees[i+1],trees[i+2],trees[i+3],trees[i+4]===1);
      entryTrees(rim);
      grove=draw(scatter,'Trees on the grounds');
      grove.visible=false;
      furniture.add(grove);
      return grove;
    }finally{scatter=null;seed=start;}
  }
  function detailed(visible){
    if(grove)grove.visible=visible;
    original.visible=collar.visible=!visible;
  }
  function forgetGrounds(){
    detailed(false);
    if(!grove)return;
    furniture.remove(grove);
    for(const o of grove.children){
      o.geometry.dispose();
      o.material.dispose();
      paintMaterials.splice(paintMaterials.indexOf(o.material),1);
    }
    grove=null;
  }
  return {paint,extend,show,furniture,plant,showRim,entryRoots,plantGrounds,detailed,forgetGrounds,
    get brow(){return ridge;}};
}

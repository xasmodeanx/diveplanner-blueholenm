// BH-008, BH-025. Screened, illustrated site in the same display metres
// as the spring. The camera and the historical rock stay independent.
(function(root){
  'use strict';
  const ref={size:891402,digest:'30ae38c3aefb2895c49199f6b0f3ddd8e2f0fef6ddd2659c85923aad40798386'};
  const rim='155bca15496488522d5b93a4213caf4f842ce547d728350f0a141211ed301bc8';
  async function decode(bytes){
    if(bytes.byteLength!==ref.size)throw Error('Incompatible grounds');
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==ref.digest)
      throw Error('Wrong grounds revision');
    const {buffer,byteOffset:start}=bytes;
    const [magic,n,m,t,...ends]=new Uint32Array(buffer,start,12);
    if(magic!==0x31474842 || n!==36342 || m!==50507 || t!==342 ||
       ends.join()!=='19493,27329,28165,39611,43243,46875,50507,0' ||
       48+16*n+20*t+6*m!==bytes.length)throw Error('Invalid grounds header');
    const positions=new Float32Array(buffer,start+48,3*n);
    const colors=new Uint8Array(buffer,start+48+12*n,4*n);
    const trees=new Float32Array(buffer,start+48+16*n,5*t);
    const indices=new Uint16Array(buffer,start+48+16*n+20*t,3*m);
    const local=v=>Number.isFinite(v) && Math.abs(v)<150;
    if(!positions.every(local) || !trees.every(local) || indices.some(i=>i>=n))
      throw Error('Invalid site geometry');
    return {positions,colors,trees,indices,ends:ends.slice(0,-1)};
  }

  // Blend soft contact at the feet of tables, screen walls and trunks.
  // This separate vertical pass can see under a roof. Reuse the alpha
  // channel of the sun atlas once the supporting heights are known.
  function contact(pixels,n,grounds,trees,roots){
    const top=new Uint8Array(n*n);
    function brush(x,z,r,strength){
      const u=(165+x)*n/256-.5,v=(136+z)*n/256-.5,s=r*n/256;
      for(let j=Math.max(0,Math.ceil(v-s));j<=Math.min(n-1,v+s);j++){
        for(let i=Math.max(0,Math.ceil(u-s));i<=Math.min(n-1,u+s);i++){
          const w=1.-((i-u)**2+(j-v)**2)/(s*s);
          if(w<=0)continue;
          const k=i+n*j;
          top[k]=Math.max(top[k],Math.round(255*strength*w*w));
        }
      }
    }
    function sample(x,z){
      const u=Math.floor((165+x)*n/256),v=Math.floor((136+z)*n/256);
      return pixels[4*(u+n*v)+3]*.1-3.;
    }
    const {attributes:{position:p,pigment:t}}=grounds.geometry;
    for(let i=0;i<p.count;i++){
      if(t.array[4*i+3]<21)continue;
      const x=p.getX(i),z=p.getZ(i);
      const h=p.getY(i)-sample(x,z);
      if(h>1.05||h<-.51)continue;
      brush(x,z,.25+Math.max(0,h)*.67,.88/(1+2*Math.max(h,0)));
    }
    for(let i=0;i<trees.length;i+=5)
      brush(trees[i],trees[i+2],Math.min(trees[i+3]*.56,1.83),.87);
    // Planted wells on the rim use these same root coordinates.
    for(const [x,z] of roots)brush(x,z,.943,1);
    for(let i=0;i<top.length;i++)pixels[4*i+3]=top[i];
  }
  // The grit is local, deterministic and mipmapped. Shifting and turning
  // a second sample in world space breaks up seams on broad dirt areas.
  function aggregate(T){
    const n=512,art=document.createElement('canvas');
    art.width=art.height=n;
    const g=art.getContext('2d');
    let seed=22;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
    const noise=g.createImageData(n,n);
    for(let i=0;i<noise.data.length;i+=4){
      const value=Math.floor(68+128*random());
      noise.data[i]=noise.data[i+1]=noise.data[i+2]=value;
      noise.data[i+3]=255;
    }
    g.putImageData(noise,0,0);
    for(let i=0;i<9200;i++){
      const x=n*random(),y=n*random(),r=.48+2.7*random()**3;
      const a=6.28*random(),strength=35+random()*159;
      for(let dx=x<5?0:x>n-5?-n:0;dx<=(x<5?n:0);dx+=n){
        for(let dy=y<5?0:y>n-5?-n:0;dy<=(y<5?n:0);dy+=n){
          const stone=(d,s)=>{
            const h=Math.round(Math.min(255,s));
            g.fillStyle='rgb('+h+','+h+','+h+')';
            g.beginPath();g.ellipse(x+dx+d,y+dy+d,r,r*.62,a,0,Math.PI*2);g.fill();
          };
          stone(-.38*r,Math.max(16,strength-93));
          stone(0,strength+48);
        }
      }
    }
    const texture=new T.CanvasTexture(art);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=4;
    return texture;
  }

  // Rasterize the three sun angles and supporting ground in one
  // texture. A texel holds the highest occluder in each light's projected
  // column. This is independent of the camera, the water and frame rate.
  function shadeMap(T,grounds,bank,rock,grove,brow,trees,roots){
    const n=1536,s=n/256;
    const pixels=new Uint8Array(n*n*4);
    const directions=[[.31/.87,.42/.87],[-.77/.36,.38/.36],[.67/.25,-.64/.25],[0,0]];
    function draw(mesh,kind){
      const {attributes,index}=mesh.geometry,p=attributes.position.array,f=index.array;
      const foliage=attributes.uv?.array;
      const xy=new Float32Array(attributes.position.count*2);
      directions.forEach(([dx,dz],k)=>{
        if(k===3 && mesh!==grounds)return;
        for(let i=0,j=0;i<p.length;i+=3){
          xy[j++]=(p[i]+165-dx*p[i+1])*s-.5;
          xy[j++]=(p[i+2]+136-dz*p[i+1])*s-.5;
        }
        for(let i=0;i<f.length;i+=3){
          const a=f[i],b=f[i+1],c=f[i+2];
          if(k===3 && attributes.pigment.array[4*a+3]>20)break;
          // The GLB also contains a superseded historical ground. Only
          // its standing masonry and dry nose complete this bank.
          if(kind==='rock' && (a<93665 || a>=97096))continue;
          const x=xy[2*a],y=xy[2*a+1],u=xy[2*b],v=xy[2*b+1],w=xy[2*c],q=xy[2*c+1];
          const x0=Math.max(0,Math.ceil(Math.min(x,u,w))),x1=Math.min(n-1,Math.floor(Math.max(x,u,w)));
          const y0=Math.max(0,Math.ceil(Math.min(y,v,q))),y1=Math.min(n-1,Math.floor(Math.max(y,v,q)));
          if(x1<x0 || y1<y0)continue;
          const ex=u-x,ey=v-y,fx=w-x,fy=q-y,area=ex*fy-ey*fx;
          if(Math.abs(area)<1e-6)continue;
          const h=p[3*a+1],dh=p[3*b+1]-h,fh=p[3*c+1]-h;
          for(let r=y0;r<=y1;r++)for(let col=x0;col<=x1;col++){
            const j=((col-x)*fy-(r-y)*fx)/area;
            const l=((r-y)*ex-(col-x)*ey)/area;
            if(j<0 || l<0 || j+l>1)continue;
            if(foliage){
              // Leave light between the sprays. A full opaque square
              // would stamp the outline of the leaf card on the path.
              const tx=foliage[2*a]*(1-j-l)+foliage[2*b]*j+foliage[2*c]*l-.5;
              const ty=foliage[2*a+1]*(1-j-l)+foliage[2*b+1]*j+foliage[2*c+1]*l-.5;
              const f=(Math.imul(73856093,col)^Math.imul(19349663,r)^Math.imul(a,83492791))>>>0;
              if(tx*tx+ty*ty>.07+.14*(f%557)/557 || f%7===0)continue;
            }
            const value=Math.min(255,Math.round(10*(h+dh*j+fh*l+3)));
            const at=(n*r+col)*4+k;
            if(value>pixels[at])pixels[at]=value;
          }
        }
      });
    }
    draw(grounds);
    draw(bank);
    draw(rock,'rock');
    for(const plants of [grove,brow])plants?.traverse(o=>{if(o.isMesh)draw(o);});
    contact(pixels,n,grounds,trees,roots);
    const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
    map.minFilter=map.magFilter=T.LinearFilter;
    map.needsUpdate=true;
    return map;
  }

  // The soil, paint and paving are adjoining faces in the same terrain.
  // Interpolate the rock grain, never the finish number, across boundaries.
  const fragment=`
    uniform sampler2D aggregate;
    varying vec3 vColor;
    varying float strength;
    void main(){
      vec3 n=normalize(cross(dFdx(vPoint),dFdy(vPoint)));
      float kind=floor(strength*255.+.5);
      vec3 eye=normalize(cameraPosition-vPoint),sun=bankSun();
      vec3 base=vColor;
      vec2 p=vPoint.xz;
      vec2 f=abs(n.y)>.69?p:vec2(dot(vPoint.xz,vec2(.71,.87)),vPoint.y);
      // Keep the aggregate fixed in metres. Attenuate fine variations
      // in the wide shot and as a path turns edge-on.
      float span=max(length(dFdx(f)),length(dFdy(f)));
      vec4 weight=1.-smoothstep(vec4(.32),vec4(1.2),span*vec4(.65,4.,16.,80.));
      vec2 s=p*mat2(.803,-.596,.596,.803);
      float drift=.69*mottled(.149*s)+.31*mottled(.328*p)-.5;
      float wash=(.65*mottled(f*.65+drift)+.35*mottled(s*.96+.33*drift)-.5)*weight.x;
      float rough=(mottled(4.*f+.21*wash)-.5)*weight.y;
      float grit=(mottled(16.*f+.15*rough)-.5)*weight.z;
      float chip=(grain(floor(80.*f))-.5)*weight.w;
      float tooth=.071*rough+.108*grit+.086*chip;
      float gritBed=.68*texture2D(aggregate,.53*p).r+.32*texture2D(aggregate,.491*s).r-.52;
      vec3 sunward=normalize(sun+eye);
      float direct=max(.0,dot(n,sun)),high=clamp(n.y,0.,1.);
      float rim=pow(1.-abs(dot(eye,n)),3.);
      float spec=pow(max(0.,dot(n,sunward)),28.);
      float bright=.46+.17*high+.46*direct;
      vec3 color;
      if(kind<20.5){
        // Continuous alluvium and short scrub at the edge of the mesa.
        if(kind<4.5){
          float belt=mottled(p*.056+vec2(drift*.87,wash*.63));
          float growth=smoothstep(.34,.81,belt+.32*wash+.14*rough+.15*grit);
          float stone=smoothstep(.81,.96,mottled(f*2.)+.21*grit)*weight.y;
          vec3 sage=mix(vec3(.53,.485,.264),vec3(.271,.343,.168),belt);
          if(kind==1.)sage=mix(sage,vec3(.63,.53,.39),.34);
          if(kind==3.)sage*=vec3(.67,.77,.75);
          base=mix(base,sage,growth*(kind==2.?.86:.58));
          base+=.177*drift+.16*wash+tooth+.093*stone;
          if(kind==4.)base*=vec3(.68,.82,.85);
        }else if(kind<7.5 || kind==11.){
          // Dirt under the open-sided pavilion. No painted bays in
          // the gravel area east of the channel.
          float stones=weight.z*smoothstep(.27,.51,grit+.27*chip);
          base+=.063*drift+.093*wash+1.22*tooth+.126*stones;
          base-=vec3(.039,.042,.047);
          if(kind==5.)base+=vec3(.018,-.008,-.03)+.036*chip;
          if(kind==7.)base*=vec3(1.,.973,.937);
        }else if(kind==9. || kind==10. || kind==12. || kind==13.){
          // Weathering on paved areas and a darker wheel track across
          // the street. The geometry carries the actual paint pattern.
          float tar=.09*drift+.12*wash+.63*tooth;
          base+=tar;
          if(kind==13.){
            float along=dot(p,vec2(.98811789,-.15369789));
            base*=.92+.08*smoothstep(.15,.38,abs(fract(.31*along+.04*drift)-.5));
          }
          base*=vec3(.89,.917,.965);
        }else{
          float wear=step(13.5,kind)*step(kind,15.5)+step(18.5,kind)*step(kind,19.5);
          base+=.069*drift+.083*wash+.65*tooth-wear*.17*smoothstep(.02,.27,grit);
          if(kind==16.){
            vec2 uv=p*mat2(.98811789,-.15369789,.15369789,.98811789);
            vec2 cell=uv/vec2(2.44,1.82);
            vec2 seam=abs(fract(cell+.5)-.5);
            float gap=1.-smoothstep(.001,.004+span*.4,min(seam.x,seam.y));
            base+=.05*(grain(floor(cell))-.5)-.085*gap*weight.y;
          }
        }
        float stoneWeight=kind<4.5?.38:kind<7.5?.94:kind==11.?.69:kind>=15.5?.16:.32;
        base+=gritBed*stoneWeight;
        color=base*(.65+.40*direct);
        if(kind==17.)color=plaza(direct);
        float seam=smoothstep(extent,extent+2.1,length(vPoint.xz-center)+.23*rough+.27*wash);
        if(seam<1.)color=mix(apron(direct),color,seam);
        // Occlusion from feet, posts and nearby roots belongs only
        // on their support. Never project it onto walls or rooftops.
        color*=1.-.43*texture2D(shadeMap,(p+vec2(165.,136.))/256.).a;
      }else if(kind==21.){
        // A row of tinted windows faces the pool. A shared horizon and
        // moving highlights carry across the panes between the mullions.
        vec3 r=reflect(-eye,n);
        float skyline=.045+.107*mottled(vec2(14.*r.x+7.*r.z,4.3*r.z));
        float air=smoothstep(skyline-.016,skyline+.018,r.y);
        vec3 sky=mix(vec3(.76,.85,.875),vec3(.11,.48,.715),smoothstep(.03,.79,r.y));
        vec3 land=mix(vec3(.082,.189,.188),vec3(.34,.325,.219),(1.-smoothstep(-.34,-.06,r.y)));
        color=mix(base*vec3(.66,.86,.91),mix(land,sky,air),.51+.40*rim);
        color+=vec3(.06,.126,.15)*(.72+.24*wash);
        color+=.021*wash+.028*rough+.38*spec;
      }else{
        if(kind==22. && abs(n.y)<.71){
          vec2 c=vec2(dot(vPoint.xz,vec2(n.z,-n.x)),vPoint.y)*vec2(1.81,3.56);
          c.x+=.5*mod(floor(c.y),2.);
          vec2 uv=abs(fract(c+.5)-.5);
          float joint=1.-smoothstep(.009,.04+span,min(uv.x,uv.y));
          base+=.069*(grain(floor(c))-.5)-.093*joint*weight.y+.04*wash+.55*tooth;
        }else if(kind==23.){
          base+=.035*rough+.052*grit+.084*spec;
        }else if(kind==24.){
          base+=.048*wash+.05*drift+.19*spec+.147*rim+.016*grit;
          base*=vec3(.86,.996,1.048);
        }else if(kind==25.)base+=.08*rim+.21*spec+.035*grit;
        else base+=.04*wash+.032*rough+.037*grit;
        color=base*bright+vec3(.041,.047,.057)*(1.-direct);
      }
      float hatch=smoothstep(.84,.965,cos(.48*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      color+=.025*(hatch-.35)*(1.-.93*immersive)*(1.-mirrorPass);
      gl_FragColor=vec4(expose(color),1.);
    }`;
  // BH-025. One camera. Only the viewing station and its orbit limits
  // change. All vectors here are already in display metres.
  const center=[-41.983,1,-9.5913];
  const views={
    site:['Grounds · North up'],
    lots:['Street and parking',[-180,69,-23],[-68,1,-20],61],
    hall:['Blue Hole Convention Center',[-7.3,6.24,-4.1],[-25.7,3.31,-29.3],56],
    bath:['Bathrooms',[-1.2,4.2,-18.9],[16.6,2.76,-28],53],
    shades:['Three blue shades',[-31.3,17,21],[-19.1,.6,12],73],
    shelter:['Under the pavilion',[-24.09,2.15,8.42],[-26.64,1.32,29.7],63],
    steps:['From the stairs',[-3.81,2.08,-.92],[5.5,-.88,-1.43],72],
    rim:['From the cliff',[22.19,4.93,-5.82],[3.22,-.54,-1.27],62]
  };
  function guide(T,camera,orbit,north,get,preview,go){
    const picker=get('grounds-view'),tags=get('grounds-labels');
    const tools=get('grounds-tools'),buttons=[];
    const entries=[get('grounds-guide'),get('grounds-map')].filter(Boolean);
    const [nx,nz]=north;
    const between=T.MathUtils.clamp;
    // Only a north-up view carries location pins. In a raking view a
    // building may be behind another, or a wall may hide the roofs.
    if(picker && tags && tools){
      for(const [key,[label]] of Object.entries(views))picker.add(new Option(label,key));
      for(const [key,title,point,dir] of [
        ['bath','Bathrooms',[17.15,4.6,-28.02],-1],
        ['hall','Convention Center',[-36,8,-44],-1],
        ['shelter','Pavilion',[-25.4,4,19.14],1],
        ['rim','Cliff',[23.1,4,-4.2],1],
        ['lots','Parking',[-80,.2,23],1],
        ['shades','Blue shades',[-9.7,3.29,16.9],1]
      ]){
        const el=document.createElement('button');
        el.type='button';
        el.textContent=title;
        el.setAttribute('aria-label','See '+title);
        el.className=dir>0?'east':'west';
        el.dataset.view=key;
        el.onclick=()=>{go(key);get('map').querySelector('canvas')?.focus({preventScroll:true});};
        tags.append(el);
        buttons.push({el,dir,at:new T.Vector3(...point)});
      }
      // A cached host may predate the navigation handlers.
      for(const el of entries)el.hidden=typeof el.onclick!=='function';
    }
    function release(){
      if(picker)picker.options.length=1;
      if(tags){tags.replaceChildren();tags.hidden=true;}
      if(tools)tools.hidden=true;
      for(const el of entries)el.hidden=true;
      get('map').classList.remove('grounds');
      if(preview)get('depth-tools')?.removeAttribute('hidden');
    }
    function space(w,h){
      const across=matchMedia('(max-height:580px) and (orientation:landscape)').matches;
      if(preview)return {head:6,foot:across?6:68,margin:across?105:7};
      const low=matchMedia('(max-height:560px)').matches;
      const head=low && w>=786?5:low && w>=540?58:92;
      const foot=low?w<540?109:61:159;
      return {head,foot,margin:8};
    }
    function arrange(key,preset,w,h,project){
      if(!picker || !tags || !tools)return;
      tools.hidden=!key;
      get('map').classList.toggle('grounds',!!key);
      if(preview && get('depth-tools'))get('depth-tools').hidden=!!key;
      const choice=preset?key:'free';
      if(picker.value!==choice)picker.value=choice;
      const labels=get('labels');
      tags.hidden=!(key==='site' && preset &&
        (preview?labels.getAttribute('aria-pressed')==='true':labels.checked));
      if(tags.hidden)return;
      // Use the actual controls as exclusion boxes. A narrow screen
      // can put two adjacent roofs within one line of type.
      const box=get('map').getBoundingClientRect();
      const controls=preview?'.bar button,.zoom button':'#stage .controls > button,#scene-notes span,#ocean';
      const placed=[];
      for(const node of document.querySelectorAll(controls)){
        const r=node.getBoundingClientRect();
        if(r.width)placed.push({l:r.left-box.left,r:r.right-box.left,y:r.top-box.top,end:r.bottom-box.top});
      }
      for(const {el,at,dir} of buttons){
        const p=project(at);
        el.hidden=false;
        const width=el.offsetWidth,height=el.offsetHeight;
        const x=dir<0?p.x-16-width:p.x+16;
        const l=Math.min(p.x-4,x),r=Math.max(p.x+4,x+width);
        el.hidden=true;
        if(!p.visible || l<4 || r>w-4)continue;
        for(const dy of [0,-10,10,-20,20,-32,32]){
          const y=p.y-height*.5+dy,end=y+height;
          if(y<4 || end>h-4 ||
            placed.some(q=>q.l<r+3 && q.r>l-3 && q.y<end+3 && q.end>y-3))continue;
          placed.push({l,r,y,end});
          el.style.left=x+'px';el.style.top=y+'px';
          el.style.setProperty('--dot-y',-dy+'px');
          el.style.setProperty('--line',Math.hypot(16,dy)+'px');
          el.style.setProperty('--tilt',Math.atan2(dir*dy,16)+'rad');
          el.hidden=false;
          break;
        }
      }
    }
    function align(key,w,h){
      const {head,foot}=space(w,h);
      const shift=key==='site'?(foot-head)*.5:preview?(foot-head)*.36:Math.min(26,(foot-head)*.29);
      camera.setViewOffset(w,h,0,shift,w,h);
    }
    function frame(key,w,h){
      const [,eye,aim,angle]=views[key],top=key==='site';
      const {head,foot,margin}=space(w,h);
      const available=Math.max(h*.32,h-head-foot);
      const ratio=Math.max(.36,(w-2*margin)/w);
      const sizes=top?Math.max(211/(camera.aspect*ratio),180*h/available):0;
      const dist=sizes/(2*Math.tan(39*Math.PI/360));
      // A smaller near/far ratio at the height of a whole-site view
      // keeps the sloping paths and roof ribs distinct when zooming.
      orbit.maxDistance=Math.max(900,dist*1.6);
      orbit.maxPolarAngle=Math.PI/2-.008;
      const narrow=between((.94-camera.aspect)/.43,0,1);
      const wider={shelter:17,bath:11,steps:6,rim:12,hall:16};
      camera.fov=top?39:angle+(wider[key]||0)*narrow;
      camera.far=orbit.maxDistance+210;
      align(key,w,h);
      if(top)return [new T.Vector3(...center),new T.Vector3(-nx*.006,1,-nz*.006),dist];
      const focus=new T.Vector3(...aim),offset=new T.Vector3(...eye).sub(focus);
      // For a gaze into the water, orbit around the sightline's
      // waterline intersection, leaving the pool depth control alone.
      if(focus.y<0)focus.addScaledVector(offset,-focus.y/offset.y);
      const distance=focus.distanceTo(new T.Vector3(...eye));
      const room={shades:1.07,lots:.45,hall:.32,bath:.16};
      return [focus,offset,distance*(1+narrow*(room[key]||0))];
    }
    function constrain(shift){
      const t=orbit.target,x=t.x-center[0],z=t.z-center[2];
      const n=between(x*nx+z*nz,-81.8,81.8),e=between(z*nx-x*nz,-99.6,99.6);
      shift.set(center[0]+nx*n-nz*e,between(t.y,0,10),center[2]+nz*n+nx*e).sub(t);
      const near=Math.max(.045,camera.position.distanceTo(t)*.001);
      if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix();}
    }
    return {arrange,align,frame,constrain,release,views};
  }
  const api={ref,rim,decode,shadeMap,aggregate,fragment,guide};
  if(typeof module!=='undefined')module.exports=api;
  else {
    root.SpringGrounds=api;
    root.dispatchEvent(new Event('spring-grounds-ready'));
  }
})(globalThis);

// BH-004, BH-011, BH-022. The cut hides part of the existing scene without moving the camera.
(function (root) {
  'use strict';
  const vertex = `
    varying vec3 vPoint, vNormal, vColor;
    attribute vec4 pigment;
    attribute float daylight;
    varying float vDay;
    varying float strength;
    varying float equipment;
    void main(){
      vPoint = position;
      vNormal = normal;
      vColor = pigment.rgb;
      vDay = daylight;
      strength = pigment.a;
      equipment = pigment.w < .1 ? 0. : (pigment.w < .4 ? -2. : (pigment.w < .75 ? -1. : 1.));
      if(pigment.w>=.75 && pigment.w<.95)
        equipment = pigment.w>.88 ? (pigment.w>.935 ? 2.3 : 2.) : (pigment.w>.82 ? 3. : 4.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`;
  // BH-022. One texture space for the bent strips, the raised piece and
  // the lined floor around them. No image, displacement or collision data.
  const patina = `
    vec3 metalFrame() {
      vec3 d=vPoint-vec3(3.45914,-27.37828,12.17081);
      return vec3(dot(d,vec3(.169,.15277,-.97370)),dot(d,vec3(-.96737,-.16349,-.19355)),
        dot(d,vec3(-.18880,.97461,.12040)));
    }
    vec2 chip(vec2 p) {
      vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
      h+=dot(h,h.yzx+19.19);
      return fract((h.xx+h.yz)*h.zy);
    }
    // Angular patches of ink across the estimated surface. The irregular
    // boundary is illustrative, never an inferred edge of the opening.
    vec3 shale(vec2 p) {
      vec2 q=p*vec2(3.8,5.7);
      q.x+=q.y*.31;
      vec2 cell=floor(q), f=q-cell;
      float d=4., other=4., shade=.5;
      for(int row=-1;row<=1;row++) for(int col=-1;col<=1;col++) {
        vec2 k=vec2(float(row),float(col));
        vec2 h=chip(cell+k);
        vec2 r=k+.08+.84*h-f;
        float dist=dot(r,r);
        if(dist<d) { other=d; d=dist; shade=h.x; }
        else other=min(other,dist);
      }
      float join=smoothstep(.006,.13,other-d);
      float chips=.59*mottled(p*14.)+.41*mottled(p*52.);
      float crumb=grain(floor(p*143.));
      vec3 wash=mix(vec3(.024,.105,.127),vec3(.123,.408,.51),.68*shade+.32*chips);
      wash*=.56+.44*join;
      wash+=vec3(.105,.145,.095)*(chips-.5)+.054*(crumb-.5);
      return wash+.22*smoothstep(.86,.948,crumb)*smoothstep(.63,.82,chips);
    }
  `;
  // One continuous light field for the recorded surface, the estimated
  // outline and the short pieces between them. Interpolate light, never
  // positions or hit tests. A shared 40 cm lattice avoids a new hard
  // lighting boundary at every change of winding or triangle source.
  function daylight(T,model,rock,shell) {
    const nx=84, ny=76, nz=92, layer=nx*ny;
    const light=new Float32Array(layer*nz), weight=new Float32Array(light.length);
    function sample(p,k,sun) {
      const x=(p[k]+3)*2.5,y=(p[k+1]+28.8)*2.5,z=(p[k+2]+18)*2.5;
      if(x<0 || y<0 || z<0 || x>=nx-1 || y>=ny-1 || z>=nz-1)return .5;
      const i=Math.floor(x), j=Math.floor(y), l=Math.floor(z);
      const u=x-i, v=y-j, w=z-l;
      const start=i+nx*j+layer*l;
      let sum=0,total=0;
      for(let corner=0;corner<8;corner++){
        const a=corner&1, b=(corner>>1)&1, c=corner>>2;
        const t=(a?u:1-u)*(b?v:1-v)*(c?w:1-w);
        const index=start+a+nx*b+layer*c;
        if(sun!==undefined){
          light[index]+=t*sun;
          weight[index]+=t;
        }else if(weight[index]>.002) {
          sum+=t*light[index]/weight[index];
          total+=t;
        }
      }
      return total ? sum/total : .5;
    }
    for(const g of [rock,shell]){
      const p=g.attributes.position.array, n=g.attributes.normal.array;
      for(let k=0;k<p.length;k+=3) {
        if(g===rock && !model.observed(k/3))continue;
        const dx=model.cx-p[k], dy=1.2-p[k+1], dz=model.cz-p[k+2];
        const face=(dx*n[k]+dy*n[k+1]+dz*n[k+2])/Math.sqrt(dx*dx+dy*dy+dz*dz);
        const side=g===shell ? -1 : Math.max(-1,Math.min(1,face*3.2));
        const sun=.46+side*(.19*n[k]+.46*n[k+1]+.16*n[k+2]);
        sample(p,k,Math.max(0,Math.min(1,sun)));
      }
    }
    function illuminate(g){
      const p=g.attributes.position.array;
      const sun=new Uint8Array(p.length/3);
      for(let i=0;i<sun.length;i++)sun[i]=Math.round(255*sample(p,3*i));
      g.setAttribute('daylight',new T.BufferAttribute(sun,1,true));
    }
    if(!rock.attributes.daylight)illuminate(rock);
    illuminate(shell);
    return illuminate;
  }

  const stone = `
    varying float vDay;
    // Tie the color and diffuse light of adjacent fragments to the same
    // point in space, including the intermediate drafting surface.
    vec3 strataColor(vec3 base,vec3 faced,float surveyed) {
      vec3 pos=vPoint;
      vec3 toward=normalize(vec3(center.x,1.6,center.y)-pos);
      vec3 norm=normalize(faced);
      norm*=2.*smoothstep(-.32,.32,dot(norm,toward))-1.;
      vec2 uv=mix(vec2(.66*pos.x+.78*pos.z,pos.y*.94),pos.xz,.12);
      float coarse=mottled(uv*.54);
      vec2 f=vec2(pos.x*.73+pos.z*.49+.31*pos.y,
                  pos.y+pos.z*.17-pos.x*.12);
      float layer=f.y+.28*coarse+.047*mottled(3.*uv);
      float slate=mottled(vec2(f.x*1.6,layer*6.4));
      float dust=mottled(32.*f);
      float grainLight=mottled(vec2(9.*pos.x+8.*pos.z,20.*pos.y-7.7*pos.z));
      float dent=abs(slate-.44);
      float pits=1.-smoothstep(.0,.034+.25*fwidth(slate),dent);
      float detail=.11*(coarse-.5)+.115*(slate-.5)+.09*(grainLight-.5)+.052*(dust-.5)-.027*pits;
      float surface=1.-smoothstep(1.,23.,-pos.y);
      // Soft light from the opening crosses the edges of the two
      // meshes. Keep local relief on individual chips at low contrast.
      float sun=mix(vDay,clamp(.47+.42*dot(norm,normalize(vec3(.45,.92,.34))),0.,1.),.13);
      float speck=grain(floor(f*126.))-.5;
      vec3 warm=vec3(.466,.696,.602);
      vec3 dark=vec3(.088,.24,.339);
      vec3 chalk=mix(dark,warm,surface);
      vec3 channel=mix(vec3(.56,.78,.93),vec3(.94,1.,.91),surface);
      chalk+=channel*(1.15*detail+.046*speck);
      vec3 wash=clamp(base,vec3(.0),vec3(.78,.89,.88));
      float gray=dot(wash,vec3(.26,.58,.16));
      float value=clamp(gray-.34-.19*surface,-.23,.24);
      vec3 pigment=(wash-gray)*vec3(.10,.083,.10)+value*vec3(.18,.16,.16);
      chalk+=pigment*surveyed;
      float underside=1.-smoothstep(.24,.58,sun);
      vec3 tone=chalk*(.64+.52*sun);
      // Refracted daylight on the shallows. Both the broad net and
      // broken filaments stay fixed to the same metre grid through a cut.
      vec2 pool=pos.xz+vec2(.26,.32)*pos.y;
      pool+=vec2(.37*coarse+.08*slate,.38*mottled(pool*1.8)+.014*grainLight);
      float a=sin(4.1*pool.x+1.84*cos(4.45*pool.y));
      float b=sin(4.9*pool.y+1.28*sin(4.3*pool.x+.61*pool.y));
      float filaments=pow(max(0.,1.-abs(a+b*.91)),7.);
      float daylight=filaments*smoothstep(.3,.79,sun)*exp(.18*min(pos.y,0.));
      tone+=vec3(.19,.252,.223)*daylight;
      tone+=vec3(.041,.073,.064)*surface*sun*(.54+.36*a+.26*b);
      // Low ribs and sunlit chips across the limestone below the steps.
      vec3 bank=vec3(pos.x-3.,pos.y+4.,pos.z+.52);
      float nearStair=(1.-smoothstep(3.2,5.,abs(bank.x)))*(1.-smoothstep(3.,5.4,abs(bank.z)))*(1.-smoothstep(1.65,3.1,abs(bank.y)));
      float lip=.29*pos.z+.83*pos.x+.31*coarse+.04*dust;
      float ridge=pos.y+.17*pos.x-.08*pos.z+.072*mottled(vec2(lip,2.4*pos.y))+.02*slate;
      float band=mottled(vec2(lip*2.,ridge*16.));
      float flecks=mottled(vec2(pos.z+pos.x*.71,pos.y+pos.x*.44)*57.);
      float seam=1.-smoothstep(.07,.42,abs(fract(3.2*ridge)-.43));
      tone*=1.-.16*underside*nearStair;
      tone+=nearStair*vec3(.94,.84,.58)*(.18*(band-.43)+.127*(flecks-.5)-.093*seam+.092*sun);
      vec2 marl=vec2(.83*pos.x+.64*pos.z,1.38*pos.y+.24*pos.x+.38*pos.z);
      float sediment=mottled(marl*vec2(4.45,7.57)+2.*vec2(slate,coarse));
      float fissure=1.-smoothstep(.013,.045+.116*fwidth(layer),abs(fract(3.5*layer+.33*sediment)-.5));
      tone+=vec3(.061,.093,.084)*(sediment-.5)-vec3(.018,.03,.03)*fissure;
      return max(tone,vec3(.006,.068,.14));
    }
  `;
  const recorded = patina + stone + `
    uniform vec3 lineRock, lidRock;
    uniform float measuring;
    // Keep the same visual target on both sides of the fill switch.
    // Apply it after the water color, only with the ruler active.
    vec3 rulerTarget(vec3 color) {
      return mix(color,vec3(1.,.84,.32),.78*measuring);
    }
    vec3 recorded(vec3 color,vec3 n,vec3 wallSide) {
      // Blue cast in the low-contrast recording at the foot of the
      // line otherwise clips to luminous cyan beside the pale slab.
      // Compress only that cast in the deep band. No change to shape.
      float blueCast=smoothstep(.34,.68,color.b-color.r)*smoothstep(.045,.19,color.b-color.g);
      float deepBand=smoothstep(14.,19.,-vPoint.y)*(1.-smoothstep(23.,25.,-vPoint.y));
      vec3 stone=vec3(.12+.32*color.r+.07*color.g,.52*color.g+.045,.52*color.b+.02);
      float byLine=1.-smoothstep(2.,4.,distance(vPoint,lineRock));
      float byLid=1.-smoothstep(1.,2.,distance(vPoint,lidRock));
      color=mix(color,stone,max(byLine,byLid)*deepBand*blueCast);
      vec3 contrast=wallColor(color,0.,wallSide)-color;
      color=strataColor(color,n,.95)+contrast*.9;
      if(vPoint.y< -22.){
        vec3 frame=metalFrame();
        float local=1.-smoothstep(1.2,3.45,length(frame));
        float nearView=1.-smoothstep(8.,17.,length(cameraPosition-vPoint));
        color=mix(color,shale(frame.xy+frame.z*vec2(.17,-.12)),.20*local*nearView);
      }
      return color;
    }
  `;
  const contours = `
    float depthLine() {
      float h=abs(fract(-vPoint.y*.5+.5)-.5);
      float width=min(.05,max(.004,fwidth(vPoint.y)*.58));
      return contours*detailed*(1.-immersive)*(1.-smoothstep(0.,width,h));
    }
  `;
  // The retained observations and the hatched infill meet at identical
  // edges. Shade both sides of each seam with the same normals and light.
  const joins = recorded + contours + `
    varying vec3 vColor;
    void main(){
      vec3 wallSide=cross(dFdx(vPoint),dFdy(vPoint));
      clipSite();
      vec3 color=recorded(sqrt(vColor),normalize(vNormal),wallSide);
      color=expose(color+vec3(.09,.18,.19)*depthLine());
      gl_FragColor=vec4(rulerTarget(color),1.);
    }`;
  const rock = recorded + `
    varying float strength;
    varying vec3 vColor;
    varying float equipment;
    void main(){
      vec3 wallSide=cross(dFdx(vPoint),dFdy(vPoint));
      clipSite();
      if(vPoint.y>0. && length(vPoint.xz-center) > extent) discard;
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(cameraPosition - vPoint);
      if(dot(n,eye)<0.) n = -n;
      float light = max(0.,dot(n,normalize(vec3(.32,.84,.43))));
      float sky = clamp(.5+.5*n.y,.0,1.);
      vec3 color = sqrt(vColor);
      if(equipment > 1.5) {
        // Exterior grate. The dark illustration is opaque in every layer
        // combination. A fine hatch identifies the estimated overlap.
        vec3 flatNormal=normalize(cross(dFdx(vPoint),dFdy(vPoint)));
        float sun=abs(dot(flatNormal,normalize(vec3(.32,.84,.43))));
        vec3 frame=metalFrame();
        vec2 uv=frame.xy;
        float stain=mottled(uv*vec2(11.,43.));
        float crust=mottled(uv*51.);
        float grit=grain(floor(uv*185.))-.5;
        float stripe=smoothstep(.76,.97,cos(.57*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
        if(equipment<2.5){
          float pale=smoothstep(.24,.68,.58*stain+.24*crust+.18*mottled(uv*4.));
          vec3 green=mix(vec3(.092,.29,.21),vec3(.18,.48,.385),crust);
          vec3 ice=mix(vec3(.24,.65,.72),vec3(.69,.93,.99),stain);
          color=mix(green,ice,pale);
          if(equipment>2.2) color=mix(vec3(.08,.15,.12),green,.58*stain+.24*crust);
          color=(color+.096*grit)*(.36+.8*sun);
        }else if(equipment<3.5) {
          // Opaque in all layer combinations, even with Estimated fill off.
          float edge=max(abs(uv.x)*1.02,abs(uv.y+.015)*1.53);
          float ring=smoothstep(.46,.99,edge+.24*(mottled(uv*5.)-.5));
          vec3 recess=vec3(.041,.062,.074)+vec3(.05,.052,.025)*(crust-.5)+.021*grit;
          color=mix(recess,shale(uv),ring);
          color+=mix(vec3(.029,.051,.041),vec3(.08,.102,.085),ring)*stripe;
        }else{
          vec2 p=uv+vec2(-.07,.17)*frame.z;
          float broken=mottled(floor(p*24.)*.76);
          color=mix(vec3(.053,.162,.129),vec3(.285,.451,.255),.5*stain+.5*broken);
          color*=.61+.57*sun;
          color+=.19*(crust-.5)+.12*grit+.065*stripe;
        }
      }else if(equipment > .5){
        // The estimated frames and floats are scale cues. Keep them out of the land contours.
        float edge = smoothstep(.04,.45,abs(dot(eye,n)));
        vec3 body = vColor * (.93+.31*light);
        color = mix(vec3(.025,.16,.21),body,edge);
        if(vPoint.y>-.285 && vColor.r>.74){
          // A weathered float picks up the sky and the blue reflected
          // from below. Preserve the red and white group colors.
          vec3 sky=reflect(-eye,n);
          float high=smoothstep(-.6,.98,sky.y);
          float rim=pow(1.-max(.0,dot(eye,n)),2.);
          float spec=pow(max(0.,dot(sky,normalize(vec3(.31,.87,.42)))),38.);
          vec3 plastic=mix(vColor,vec3(.8,.88,1.),.035+.075*high);
          plastic*=.56+.44*light+.12*n.y;
          plastic+=vec3(.22,.26,.34)*rim+.52*spec;
          plastic+=vec3(.018,.056,.069)*(1.-high);
          color=mix(color,plastic,edge);
        }
        // Round cover and separate return. Give the exposed rim a worn
        // edge without painting the surrounding bed onto the hardware.
        vec3 off=vPoint-lidRock;
        float axle=dot(off,vec3(-.208162,.938928,-.274012));
        float rim=length(off-axle*vec3(-.208162,.938928,-.274012));
        if(axle<.0005 && axle>-.315 && rim<.258){
          vec2 brushed=off.xz+off.y*vec2(.36,.53);
          float metal=mottled(27.*brushed)*.55+.45*mottled(83.*brushed);
          float grit=grain(floor(brushed*578.))-.5;
          float scuff=1.-smoothstep(.001,.013,abs(rim-.252)+.0015*grit);
          float flank=smoothstep(-.29,-.016,axle);
          vec3 moss=mix(vec3(.105,.224,.217),vec3(.405,.598,.536),metal);
          vec3 face=mix(moss,vec3(.68,.7,.58),.35*scuff);
          vec3 barrel=vec3(.04,.097,.105)*(.91+.4*flank+.6*light)+.10*(metal-.48);
          barrel+=vec3(.042,.052,.046)*smoothstep(-.021,-.007,axle);
          color=mix(barrel,face,step(-.0002,axle))+.055*grit;
        }
      }else if(equipment < -1.5){
        // Fitted concrete treads and risers have sharp corners.
        float up=abs(normalize(wallSide).y);
        color=mix(vec3(.125,.286,.312),vec3(.81,.84,.74),up);
        color*=.96+.10*grain(floor(vPoint.xz*64.));
        float glint=.5+.5*sin(11.*vPoint.x+2.*vPoint.z+sin(8.*vPoint.z));
        color+=vec3(.12,.19,.15)*pow(glint,4.)*up;
        color*=.85+.15*smoothstep(-1.18,-.18,vPoint.y);
      }else if(vPoint.y > -.065){
        // Dated land relief and rim observations. Contours follow real triangles.
        color *= vec3(1.27,1.13,.96) * (.49 + .24*sky + .47*light);
        color += .09*(grain(vPoint.xz*40.)-.5);
        float contour = abs(fract(vPoint.y+.5)-.5);
        float width = max(.006,fwidth(vPoint.y));
        color *= 1.-contours*.34*(1.-smoothstep(.0,width,contour));
      }else{
        color=recorded(color,n,wallSide);
      }
      if (detailed>.5 && vPoint.y>=-.065 && equipment<.5) {
        if(drawn>.5) {
          // Preserve the rim and steps. Continue the pen-and-ink ground over
          // the dated lidar beyond them. Encoded separately from equipment.
          color = mix(color,drawGround(light),step(.5,-equipment));
          if (equipment>-.5) color *= vec3(1.24,1.04,.87);
        }
      }
      // Temper the warm dry footage against the same lighting as
      // the estimate. The photographed color remains in the source.
      if(strength>.015 && strength<.085) {
        if(strength<.045) {
          vec3 joint=vec3(.66,.60,.52)*(.71+.32*sky+.18*light);
          float detail=clamp(dot(color,vec3(.32,.56,.12))-.42,-.25,.28);
          color=rimLight>.5?stoneWall(vDay,detail):mix(color,joint+detail*.68,.84);
        }else{
          // Only borrow luminance variation from the sunlit material.
          float stain=clamp(dot(sqrt(vColor),vec3(.31,.59,.10))-.48,-.31,.31);
          color=bankStone(n,vDay)*(1.+stain*.21);
        }
      }
      color=expose(color);
      gl_FragColor=vec4(strength<.015 ? rulerTarget(color) : color,1.);
    }`;
  // BH-019, BH-020. Keep both estimates hatched. Warm irregular masonry
  // above the water, pale concrete and reflected light below.
  const east = `
    varying float equipment;
    void main() {
      clipSite();
      vec3 n=normalize(vNormal);
      float line=smoothstep(.75,.96,cos(.57*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      float up=step(.5,n.y);
      vec2 p=abs(n.y)>.65?vPoint.xz:vec2(abs(n.z)>abs(n.x)?vPoint.x:vPoint.z,vPoint.y);
      float rough=mottled(9.*p)-.5;
      float grit=mottled(p*30.)-.5;
      float speckle=grain(floor(p*85.))-.5;
      vec3 color=mix(vec3(.61,.64,.63),vec3(.87,.87,.80),up);
      if(equipment>.5) {
        vec2 joint=p+vec2(.033*rough+.013*grit,.033*rough+.012*grit);
        float row=floor((joint.y+.016)/.269);
        joint.x+=.31*grain(vec2(row,.87));
        vec2 cell=vec2(joint.x/(.36+.27*grain(vec2(row,1.38))),(joint.y+.016)/.269);
        vec2 uv=fract(cell);
        float soft=max(.012,min(.20,fwidth(cell.x)+fwidth(cell.y)));
        vec2 distance=min(uv,1.-uv);
        float edge=1.-smoothstep(.016,.058+soft,min(1.5*distance.x,distance.y)-.028*abs(uv.x-uv.y));
        float bevel=.13*(1.-smoothstep(.027,.096+soft,1.-uv.y));
        float tone=grain(floor(cell));
        color=mix(vec3(.60,.56,.46),vec3(.82,.76,.65),tone);
        color+=vec3(.10,.076,.062)*rough+.076*grit+bevel;
        color=mix(color,vec3(.43,.395,.345)+.08*grit,edge);
        color*=.64+.36*smoothstep(.03,.53,vPoint.y);
      }
      // Smooth plinth at the water and a continuous limestone coping.
      if(equipment>.5 && up<.5){
        float edge=vPoint.y+.027*grit+.018*rough;
        color=mix(vec3(.365,.363,.326)+.08*rough+.08*grit,color,smoothstep(.19,.208,edge));
        color=mix(color,vec3(.73,.685,.596)+.095*grit,smoothstep(.76,.782,edge));
      }
      float sun=max(0.,dot(n,normalize(vec3(.22,.85,-.46))));
      color*=.73+.28*sun+.08*up;
      if(equipment>-.5 && equipment<.5 && vPoint.x<0.) color*=.87+.035*up;
      color+=.071*rough+.088*grit+.127*speckle;
      if(equipment<-.5){
        float edge=1.-abs(dot(n,normalize(cameraPosition-vPoint)));
        color=mix(vec3(.26,.33,.32),vec3(.82,.91,.88),.42*sun+.56*edge);
        color+=.19*pow(edge,4.)+.06*grit;
      }
      color+=vec3(.068,.097,.087)*line*(1.-.89*immersive);
      gl_FragColor=vec4(expose(color),1.);
    }`;
  const landing = `
    uniform vec2 front;
    varying float strength;
    void main() {
      clipSite();
      vec3 n=normalize(vNormal);
      float line=smoothstep(.84,.965,cos(.48*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      float edge = abs(vPoint.x-front.x-front.y*vPoint.z);
      float up=abs(n.y);
      vec2 uv=mix(vec2(vPoint.z+.13*vPoint.x,vPoint.y),vPoint.xz,up);
      float p=mottled(uv*3.4);
      float grit=.6*mottled(uv*24.)+.4*grain(floor(uv*134.));
      float stain=mottled(vec2(4.*vPoint.z,1.42*vPoint.y)+.14*grit);
      float tide=-vPoint.y-1.323+.0133*vPoint.z;
      float rim=1.-smoothstep(.04,.084,abs(tide));
      float turf=smoothstep(.31,.77,.65*p+.35*stain);
      float damp=smoothstep(.08,.34,max(0.,tide)+.021*grit);
      vec3 concrete=mix(vec3(.309,.489,.5),vec3(.133,.307,.278),turf*damp);
      vec3 color=mix(concrete,vec3(.715,.76,.659),up);
      color*=.88+.22*p+.18*(grit-.47);
      // Inside the recess the retaining wall darkens at the waterline.
      if(strength>.5){
        float fade=smoothstep(.01,.65,-vPoint.y);
        vec3 dampWall=mix(vec3(.21,.27,.19),vec3(.285,.472,.421),fade);
        color=dampWall+.18*(grit-.5)+.12*(stain-.5)+.067*(p-.5);
      }
      // Damp, irregular streaks on the face stay fixed as the view turns.
      float mark=abs(vPoint.z-.72-.018*stain-.012*grit);
      float streak=(1.-smoothstep(.006,.057,mark))*(1.-smoothstep(.16,.38,abs(vPoint.y+2.05)));
      float fleck=length((vPoint.zy-vec2(-1.44,-2.3))*vec2(.92,1.35))+.058*(p+grit);
      color+=vec3(.18,.17,.11)*(streak+.43*rim)*(1.-up);
      color-=vec3(.106,.16,.16)*(1.-smoothstep(.084,.164,fleck));
      color+=vec3(.17,.17,.086)*smoothstep(.12,.148,fleck)*(1.-smoothstep(.158,.193,fleck))*max(0.,.25-3.8*(vPoint.y+2.3));
      float glint=.5+.5*sin(10.*vPoint.x+2.*vPoint.z+sin(8.*vPoint.z)+2.*p);
      color += vec3(.11,.19,.156)*pow(glint,5.)*mix(up,.38,strength);
      float shallow=smoothstep(-2.93,-1.42,vPoint.y);
      float foot=1.-smoothstep(-2.96,-2.21,vPoint.y+.106*grit-.093*stain);
      vec3 limestone=vec3(.38,.56,.50)+.094*stain+.075*grit;
      color=mix(color,limestone,foot*(1.-up)*.64);
      color+=vec3(.066,.176,.12)*(1.-up)*shallow;
      color += vec3(.16,.128,.07)*(1.-smoothstep(.014,.064,edge))*up;
      color += vec3(.095,.115,.103)*line*(1.-.5*immersive);
      gl_FragColor=vec4(expose(color),1.);
    }`;
  const guide = patina + stone + contours + `
    uniform vec3 shelfCenter;
    uniform float measuring;
    void main(){
      vec3 wallSide=cross(dFdx(vPoint),dFdy(vPoint));
      clipSite();
      vec3 n = normalize(vNormal);
      vec3 ray = normalize(cameraPosition-vPoint);
      float shine = 1.-abs(dot(n,ray));
      float line = smoothstep(.84,.965,cos(.48*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      float t = max(0.,1.+vPoint.y/26.);
      // Hatching identifies all interpolated rock in either presentation.
      // The neutral backing separates gaps in a rock face from open water.
      vec2 pos=vec2(vPoint.z+.43*vPoint.x, vPoint.y*1.3-.16*vPoint.x);
      float mottling=.5*mottled(pos*.85)+.32*mottled(pos*3.4)+.18*mottled(pos*15.);
      float light=max(0.,dot(-n,normalize(vec3(.3,.86,.42))));
      float shade=.56+.32*light+.14*max(0.,-n.y);
      float waterLight=.5+.5*cos(3.*vPoint.x+2.*vPoint.y+vPoint.z+sin(5.*vPoint.z));
      vec3 rock=mix(vec3(.075,.31,.41),vec3(.65,.80,.71),t*t);
      rock *= shade*(.68+.57*mottling);
      rock += vec3(.06,.13,.14)*shine + vec3(.03,.09,.07)*waterLight*t;
      rock += vec3(.21,.28,.18)*pow(waterLight,5.)*t*light;
      // The upper shelf is pale stone when seen from above. The stripe
      // remains visible throughout the fitted connection to the wall.
      float shelf=(1.-smoothstep(.60,2.1,length(vPoint-shelfCenter)));
      vec3 sand=mix(vec3(.19,.37,.38),vec3(.86,.89,.69),mottling);
      rock=mix(rock,sand*(.73+.43*light)+vec3(.04,.13,.13)*waterLight,.74*shelf);
      rock=strataColor(wallColor(rock,1.,wallSide),n,.64);
      float ink=1.;
      if(vPoint.y< -22.) {
        vec3 frame=metalFrame();
        float local=1.-smoothstep(1.1,3.4,length(frame));
        if(local>.001) {
          float nearView=1.-smoothstep(8.,17.,length(cameraPosition-vPoint));
          vec3 strata=shale(frame.xy+frame.z*vec2(.17,-.12));
          rock=mix(rock,strata,.62*local*nearView);
          ink-=.28*local*nearView;
        }
      }
      rock *= 1.-.24*measuring;
      rock += ink*vec3(.046,.064,.057)*line*(1.-.72*immersive);
      rock += vec3(.09,.18,.19)*depthLine();
      gl_FragColor = vec4(expose(rock),1.);
    }`;
  // Diagram textures. Hatching changes with the projected face rather than
  // depicting a geological layer or a photographic rock surface.
  const landGuide = `
    void main(){
      clipSite();
      vec3 n=normalize(vNormal);
      float light = abs(dot(n,normalize(vec3(.32,.84,.43))));
      float ticks = smoothstep(.73,.96,cos(.72*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      vec3 color = mix(vec3(.48,.35,.21),vec3(.84,.70,.46),light);
      color = color*(.84+.18*ticks)+.07*(grain(vPoint.xz*40.)-.5);
      if(drawn>.5) {
        color=drawGround(light);
        float nearRim=1.-smoothstep(14.,20.,length(vPoint.xz-center));
        color += nearRim*.068*(ticks-.55)*(1.-.93*immersive);
      }
      vec2 radial=vPoint.xz-center;
      float bearing=atan(radial.y,radial.x);
      float outcrop=smoothstep(.065,.135,bearing)*(1.-smoothstep(.50,.67,bearing));
      outcrop*=smoothstep(11.,11.55,length(radial))*(1.-smoothstep(14.6,16.6,length(radial)));
      outcrop*=1.-smoothstep(3.52,4.45,vPoint.y);
      // Pale shelves, recessed bedding and a darker wet line continue
      // around steep parts of the bank, including the west cutout.
      float bluff=(1.-smoothstep(.57,.96,abs(n.y)))*
        (1.-smoothstep(2.8,4.5,vPoint.y))*smoothstep(7.,9.,length(radial));
      outcrop=max(outcrop,bluff);
      // bankStone filters the beds with screen-space derivatives.
      // Evaluate it on both sides of the slope blend, including flat
      // neighbours in the same pixel quad.
      color=mix(color,bankStone(n,clamp(.53+.32*n.y,.1,.93))+.044*(ticks-.55)*(1.-.93*immersive),outcrop);
      gl_FragColor = vec4(expose(color),1.);
    }`;
  const plate = `
    void main(){
      vec2 p = vPoint.zy;
      float down = clamp(-p.y/29.,0.,1.);
      float hatch = smoothstep(.8,.99,cos((gl_FragCoord.x+gl_FragCoord.y)/pixelRatio*.67));
      float fleck = grain(floor(30.*p))-.5;
      vec3 color = mix(vec3(.66,.44,.29),vec3(.23,.15,.137),down);
      color += (.075*fleck+.061*hatch);
      if(detailed > .5) {
        // An engraved cut face. Flowing ink and pencil strokes, not strata.
        vec2 uv=vec2(p.x,p.y*1.75);
        float d = .57*mottled(uv*.82)+.30*mottled(uv*2.7)+.13*mottled(uv*10.);
        vec3 ink = mix(vec3(.84,.57,.35),vec3(.42,.225,.178),down);
        ink = mix(ink,vec3(.075,.156,.194),pow(down,2.)*.77);
        color = ink*(.81+.38*d)+.065*fleck+.045*hatch;
        color *= .76+.24*smoothstep(-28.,-24.,p.y);
      }
      float shade = smoothstep(0.,4.,extent-abs(p.x-center.y));
      color *= .82+.18*shade;
      gl_FragColor = vec4(color,1.);
    }`;
  const water = `
    void main(){
      clipSite();
      vec2 p = vPoint.xz;
      float ripple = sin(p.y*5.7+sin(p.x*3.)+.5*sin(p.x*7.+p.y)) + sin(p.x*2.35+p.y*3.4);
      float crest = smoothstep(1.61,2.,ripple);
      float side = 1.-abs(normalize(cameraPosition-vPoint).y);
      vec3 color = mix(vec3(.07,.85,.86),vec3(.88,1.,.95),crest);
      float alpha = .13+.22*side+.20*crest;
      if(detailed>.5) {
        color = mix(vec3(.17,.87,.94),vec3(.92,1.,.96),crest);
        if(cameraPosition.y<0.) {
          color = mix(vec3(.32,.78,.95),vec3(.97,1.,.93),.45+.54*sin(p.y*3.4+sin(p.x*5.)));
          alpha = mix(.35,.62,immersive)+.22*crest;
        } else alpha = .075+.26*side+.31*crest;
      }
      gl_FragColor = vec4(expose(color),alpha);
    }`;

  function build(T, model, data, scene, pixelRatio, display) {
    if(!(model.dryStart>0 && model.dryStart<model.dryEnd && model.dryEnd<model.terrainFaces))
      throw Error('Incompatible basin model');
    const {cx,cz} = model;
    const cut = {value:1}, mirrorPass = {value:0};
    const density = section.density = {value:pixelRatio};
    const lighting = display || {light:{value:0},haze:{value:0},contours:{value:1},immersive:{value:0},torch:{value:0}};
    const meadow = display && root.SpringAtlas && root.createSpringLandscape?.(T,model,scene,lighting);
    const withoutWall=[];
    const grounds={value:0},shadeMap={value:null},measuring={value:0};
    function shader(body, transparent) {
      const colors=body===rock || body===guide || body===joins;
      const wall=colors && lighting.wall;
      const plain=colors ? 'vec3 wallColor(vec3 c,float layer,vec3 face){return c;}' : '';
      const paint=wall?.shader || plain;
      const material=new T.ShaderMaterial({
        uniforms:{grounds,shadeMap,measuring,rimLight:{value:0},lineRock:{value:new T.Vector3(...model.slabPoint(data.positions))},
          lidRock:{value:new T.Vector3(...model.fixture().top)},...wall?.uniforms,cut,mirrorPass,drawn:{value:meadow?1:0},soil:{value:meadow?.paint || null},sunLevel:lighting.light,haze:lighting.haze,contours:lighting.contours,
          immersive:lighting.immersive,torch:lighting.torch,detailed:{value:display?1:0},
          pixelRatio:density,center:{value:new T.Vector2(cx,cz)},extent:{value:model.extent}},
        side:T.DoubleSide, transparent, depthWrite:!transparent,
        extensions:{derivatives:true}, vertexShader:vertex,
        fragmentShader:`
          uniform float cut, pixelRatio, extent, mirrorPass;
          uniform vec2 center;
          #define SPRING_GROUNDS
          uniform sampler2D soil,shadeMap;
          uniform float grounds;
          uniform float drawn, contours, rimLight;
          varying vec3 vPoint, vNormal;
          float grain(vec2 p){
            if(grounds>.5 && (vPoint.y>-.053 || length(vPoint.xz-center)>extent)){
              vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
              q+=dot(q,q.yzx+31.32);
              return fract((q.x+q.y)*q.z);
            }
            return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
          }
          float mottled(vec2 p) {
            vec2 h=floor(p);
            vec2 a=fract(p);
            a=a*a*(3.-2.*a);
            return mix(mix(grain(h),grain(h+vec2(1.,0.)),a.x),mix(grain(h+vec2(0.,1.)),grain(h+1.),a.x),a.y);
          }
          // A single world-space limestone field crosses both shoulders
          // and the recorded central ledge. Do not unwrap each triangle.
          vec3 bankStone(vec3 n,float sky){
            if(dot(n,cameraPosition-vPoint)<0.)n=-n;
            vec2 q=vPoint.xz;
            vec2 p=vec2(q.y+.34*q.x,vPoint.y+.026*q.x-.038*q.y);
            float drift=mottled(q*.59)+mottled(p*vec2(.52,.66))-.94;
            vec2 face=vec2(p.x+.28*drift,p.y+.16*drift);
            float wash=mottled(face*vec2(1.73,3.9));
            float drips=mottled(face*vec2(7.4,.71));
            float bed=face.y+.074*wash+.048*mottled(q*3.6);
            vec2 plane=q+vPoint.y*vec2(.69,.22);
            float rough=.58*mottled(vec2(face.x*6.9,bed*24.)+wash)+.42*mottled(plane*15.);
            float grit=grain(floor((plane+face)*65.));
            float seam=abs(fract(1.93*bed+.041*rough+.5)-.5);
            float notch=(1.-smoothstep(.007,.089+fwidth(bed),seam))*(.6+.4*wash);
            float strata=.29*drift+.35*wash+.42*rough+.15*drips;
            vec3 tone=mix(vec3(.55,.418,.314),vec3(1.,.9,.733),clamp(strata,0.,1.));
            float sun=max(0.,dot(n,normalize(vec3(-.38,.91,.13))));
            float wet=1.-smoothstep(.04,.57,vPoint.y+.19*wash-.068+.1*drift);
            float moss=wet*smoothstep(.27,.52,.46*wash+.30*rough+.24*grit);
            tone=mix(tone,vec3(.34,.441,.155),moss);
            tone+=.11*(grit-.48)+.115*(rough-.5)-.15*notch;
            float light=.285+.74*smoothstep(.0,.89,sky)+.15*sun+.053*n.y;
            return tone*light*vec3(1.-.31*wet,1.-.26*wet,1.-.30*wet)+vec3(.0,.013,.023)*(1.-sky);
          }
          // Use the same coursing on the filmed masonry and its
          // illustrated returns. Vary the blocks around the opening.
          vec3 stoneWall(float sky,float detail){
            vec2 p=vPoint.xz+vec2(.24,.85)*vPoint.y;
            float rough=mottled(13.*p)-.5;
            float fleck=grain(floor(102.*p))-.5;
            vec2 d=vPoint.xz-center;
            vec2 wall=vec2(10.6*atan(d.y,-d.x),vPoint.y);
            float drift=mottled(wall*vec2(1.1,3.2))-.5;
            wall+=vec2(.058*drift+.026*rough,.018*drift+.017*rough)+.007*fleck;
            float row=floor(wall.y*4.76);
            vec2 cell=vec2(wall.x*(1.77+.68*grain(vec2(row,7.)))+.45*row,wall.y*4.76);
            vec2 edge=abs(fract(cell)-.5);
            float joint=smoothstep(.422,.513,max(edge.x,edge.y));
            float tile=grain(floor(cell));
            float clay=grain(floor(cell)+vec2(.5,83.));
            vec3 lime=mix(vec3(.623,.621,.612),vec3(.83,.675,.52),clay);
            vec3 dry=lime+.188*(tile-.5)-.123*joint+.176*drift;
            vec3 base=mix(vec3(.54,.535,.49)+.106*drift,dry,smoothstep(.321,.347,wall.y));
            float wet=1.-smoothstep(.03,.236,vPoint.y+.089*rough);
            float light=.53+.66*smoothstep(.05,.91,sky);
            return (base+.128*rough+.101*fleck+.122*detail)*light*(1.-wet*vec3(.42,.34,.48));
          }
          vec3 drawGround(float lightAmount) {
            vec2 p=vPoint.xz;
            vec2 uv=(p-center)/164.+.5;
            float h=abs(fract(vPoint.y+.5)-.5);
            float w=min(.084,max(.006,fwidth(vPoint.y)));
            vec3 base=texture2D(soil,uv).rgb;
            if(grounds>.5){
              float brush=mottled(.25*p+.147*mottled(1.5*p));
              base=mix(vec3(.745,.626,.46),vec3(.466,.455,.279),smoothstep(.27,.73,brush));
              base+=.074*(mottled(.61*p)-.5);
            }
            base *= (.78+.29*lightAmount);
            // Fade grains smaller than a pixel at distant and grazing
            // angles. Keep the broad wash and the filtered atlas.
            float span=max(length(dFdx(p)),length(dFdy(p)));
            vec4 detail=1.-smoothstep(vec4(.32),vec4(1.1),span*vec4(1.,3.8,17.,30.));
            base+=dot(detail,vec4(.10*(mottled(p)-.5),.11*(mottled(p*3.8)-.5),
              .08*(mottled(p*17.)-.5),.085*(grain(floor(p*30.))-.5)));
            return base * (1.-contours*.42*(1.-smoothstep(0.,w,h)));
          }
          uniform float sunLevel, haze, immersive, torch, detailed;
          vec3 bankSun(){
            return normalize(sunLevel < .5 ? vec3(.31,.87,.42) :
              sunLevel < 1.5 ? vec3(-.77,.36,.38) : vec3(.67,.25,-.64));
          }
          // Plaza and rim share the same slab grid and exposed grit.
          // Across the 192 common edges match the wedges carrying the
          // approach to the small roofs. Feather the two grass shoulders.
          vec3 plaza(float sun){
            vec2 p=vPoint.xz;
            vec2 cell=p*mat2(.98811789,-.15369789,.15369789,.98811789)/vec2(2.44,1.82);
            float rough=mottled(13.*p)-.5;
            vec2 gap=abs(fract(cell+.5+.0021*rough)-.5);
            vec2 span=fwidth(cell);
            float d=min(gap.x/max(.002,span.x),gap.y/max(.002,span.y));
            float large=max(span.x,span.y);
            float joint=(1.-smoothstep(.0,1.1,d))*(1.-smoothstep(.04,.28,large));
            float bed=mottled(.71*p)-.5;
            float grit=(grain(floor(p*106.))-.5)*(1.-smoothstep(.004,.017,large));
            vec3 color=vec3(.825,.787,.718)+.038*(grain(floor(cell))-.5)+.073*bed;
            return (color-.099*joint+.087*rough+.12*grit)*(.697+.341*sun);
          }
          vec3 apron(float sun){
            vec2 p=vPoint.xz-center;
            float edge=min(-p.x-.429*p.y,p.y-.02*p.x);
            float concrete=smoothstep(-.35,.36,edge+.23*(mottled(4.*p)-.5));
            return mix(drawGround(sun),plaza(sun),concrete);
          }
          vec3 bankLight(vec3 p,vec3 sun){
            vec3 band=sunLevel<.5?vec3(1.,0.,0.):sunLevel<1.5?vec3(0.,1.,0.):vec3(0.,0.,1.);
            vec2 base=(p.xz+vec2(165.,136.))/256.;
            vec2 uv=base-p.y*sun.xz/(sun.y*256.);
            vec3 n=normalize(cross(dFdx(p),dFdy(p)));
            float lit=dot(n,sun);
            float tilt=sun.y/max(.17,lit);
            // Filter visibility rather than interpolating two unrelated
            // heights. A quadratic tent keeps the penumbra continuous.
            vec2 px=uv*1536.,mid=floor(px)+.5,f=px-mid;
            float shadow=0.;
            for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
              vec2 offset=vec2(float(i),float(j)),d=abs(f-offset);
              vec2 weight=mix(.75-d*d,.5*(1.5-d)*(1.5-d),step(vec2(.5),d));
              vec3 tap=texture2D(shadeMap,(mid+offset)/1536.).rgb;
              // Compare on the receiver plane, including vertical
              // window bays. A level bias alone stripes sloping walls.
              float fall=clamp(dot(offset-f,n.xz)*tilt/6.,-.8,.8);
              float gap=dot(tap,band)*25.5-3.-p.y+fall;
              shadow+=weight.x*weight.y*smoothstep(.114,.282,gap);
            }
            // The unlit side already receives only sky and reflected light.
            shadow*=smoothstep(.04,.39,lit);
            return 1.-vec3(.42,.374,.295)*shadow*(1.-step(2.5,sunLevel));
          }
          vec3 expose(vec3 color) {
            if (detailed < .5) return color;
            vec3 eye = cameraPosition-vPoint;
            vec3 lightDir=bankSun();
            if(grounds>.5 && (vPoint.y>=0. || length(vPoint.xz-center)>extent))
              color*=bankLight(vPoint,lightDir);
            float slope = .64+.44*abs(dot(normalize(vNormal),lightDir));
            if (sunLevel > 2.5) color *= vec3(.21,.34,.53)*(.75+.37*slope);
            else if (sunLevel > 1.5) color *= vec3(1.29,.78,.6)*slope;
            else if (sunLevel > .5) color *= vec3(1.02,.94,1.)*slope;
            if (mirrorPass<.5 && (vPoint.y < -.1 || cameraPosition.y < 0.) && length(vPoint.xz-center)<extent) {
              vec3 deep = sunLevel > 2.5 ? vec3(.005,.04,.096) : vec3(.008,.25,.42);
              float fog = haze*min(length(eye),max(.1,-vPoint.y)*2.+5.);
              if (immersive > .5) fog = (.013+haze)*length(eye);
              float beam = dot(normalize(eye),vec3(viewMatrix[0][2], viewMatrix[1][2],viewMatrix[2][2]));
              color += torch*vec3(1.,.94,.76)*smoothstep(.88,.995,beam)*(.13+.76/(1.+.07*dot(eye,eye)));
              color = mix(color,deep,1.-exp(-fog));
            }
            if(cut<.5 && mirrorPass<.5 && sunLevel<2.5 && vPoint.y<0. && cameraPosition.y>0. &&
                length(vPoint.xz-center)<extent){
              // Only the length of sightline in the water cools the
              // near wall and landing. Preserve contrast down to the
              // floor by limiting the illustrative tint at depth.
              float distanceWet=min(15.,length(eye)*(-vPoint.y)/max(.001,eye.y));
              float power=smoothstep(0.,.68,cameraPosition.y)*(1.-.57*min(1.,haze*20.));
              vec3 trans=exp(-vec3(.123,.039,.015)*distanceWet*power);
              vec3 water=vec3(.004,.112,.473);
              color=mix(water,color,trans);
              // The middle reads as open cobalt water over the distant
              // floor. Retain contrast through a direct look down.
              float reach=smoothstep(3.9,11.7,distanceWet);
              color*=1.-vec3(.26,.38,.17)*reach*(1.-.38*smoothstep(.47,.86,normalize(eye).y));
              color.b+=.056*(1.-trans.r);
            }
            return color;
          }
          void clipSite(){if((vPoint.x-center.x)*cut > .0001) discard;}
        ` + paint + body
      });
      if(wall)withoutWall.push(()=>{
        // Release every reference to the failed program, including the
        // material shared in source by the descent gear and solid rock.
        // Keep clipping, color, shelf, polygon offsets and geometry.
        material.dispose();
        material.fragmentShader=material.fragmentShader.replace(paint,plain);
        for(const name of Object.keys(wall.uniforms))delete material.uniforms[name];
        material.needsUpdate=true;
      });
      return material;
    }
    function geometry({positions,indices},normals) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(
        positions instanceof Float32Array ? positions : new Float32Array(positions),3));
      geo.setIndex(Array.isArray(indices) ? indices : new T.BufferAttribute(indices,1));
      if(normals)geo.setAttribute('normal',new T.BufferAttribute(normals,3));
      else geo.computeVertexNormals();
      return geo;
    }
    const geo = geometry(data);
    // A display-only fourth channel marks equipment without modifying the source colors.
    const pigment = data.colors.slice();
    for (let i=0; i<model.terrain; i++) pigment[i*4+3] = 0;
    for(let i=93665;i<95147;i++) pigment[i*4+3]=8;  // stair masonry
    for(let i=95147;i<97096;i++) pigment[i*4+3]=16; // dry overhang
    for(let i=model.land-22;i<model.land;i++) pigment[i*4+3]=64; // last 22 fitted stair vertices
    if (meadow) for(let i=model.land;i<model.original;i++) pigment[i*4+3]=128;
    // The two earlier sets of floats stay untouched. Never feed the
    // 80 strip, 8 backing or 11 cover vertices into the terrain.
    for(let i=0;i<99;i++)
      pigment[(model.grateStart+i)*4+3] = i<64 ? 233 : i<80 ? 241 : i<88 ? 219 : 199;
    geo.setAttribute('pigment',new T.BufferAttribute(pigment,4,true));
    const surface = new T.Mesh(geo,shader(rock,false));
    surface.material.polygonOffset = true;
    surface.material.polygonOffsetFactor = surface.material.polygonOffsetUnits = 1;
    surface.name = 'Blue Hole';
    surface.userData.groundCrop={x:cx,z:cz,radius:model.extent};
    scene.add(surface);

    function lines(points, color, opacity, kind=T.Line, extra={}) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      const obj = new kind(geo,new T.LineBasicMaterial({color,transparent:true,opacity,...extra}));
      obj.renderOrder = 4;
      scene.add(obj);
      return obj;
    }
    const guideData = model.guide(data.positions,true);
    const deck = new T.Mesh(geometry(guideData.landing),shader(landing,false));
    const sideMask=new Uint8Array(deck.geometry.attributes.position.count*4);
    if(Number.isInteger(guideData.landing.jambStart))
      sideMask.fill(255,12*guideData.landing.jambStart);
    deck.geometry.setAttribute('pigment',new T.BufferAttribute(sideMask,4,true));
    deck.material.uniforms.front={value:new T.Vector2(...model.entryEdge)};
    deck.name = 'Entry platform';
    scene.add(deck);
    const block=model.eastEntry(true);
    const entryGeo=geometry(block);
    entryGeo.setAttribute('pigment',new T.Float32BufferAttribute(block.stone.flatMap(s=>[0,0,0,s]),4));
    const entry=new T.Mesh(entryGeo,shader(east,false));
    entry.name='East entry';
    scene.add(entry);
    const land = model.surround(data.positions,guideData.profile);
    const fill = new T.Mesh(geometry(land),shader(landGuide,false));
    fill.name = 'Lined ground estimate';
    scene.add(fill);
    meadow?.extend(land.edge,geometry,fill.material);
    const cap=border=>geometry({
      positions:border.flat(),
      indices:T.ShapeUtils.triangulateShape(border.map(([,y,z]) => new T.Vector2(z,y)),[]).flat()
    });
    const face = new T.Mesh(cap(land.border),shader(plate,false));
    // Draw behind all real observations, even those projecting beyond the estimate.
    face.renderOrder = -5;
    face.material.depthWrite = false;
    const sketch = new T.Mesh(geometry(guideData),shader(guide,false));
    sketch.material.uniforms.shelfCenter={value:new T.Vector3(...model.vPoint(data.positions))};
    sketch.name = 'Estimated outline';
    sketch.material.side=T.BackSide;
    sketch.renderOrder = 1;
    scene.add(sketch);
    // The two scratch arrays are useful only until the optional mesh
    // has been shaded, or the request is abandoned.
    let illuminate=daylight(T,model,geo,sketch.geometry);
    section.finishLight=()=>{illuminate=null;};
    const outline = model.waterline.map(([x,z]) => new T.Vector2(x,z));
    const polygon = {
      positions:model.waterline.flatMap(([x,z]) => [x,0,z]),
      indices:T.ShapeUtils.triangulateShape(outline,[]).flat()
    };
    const pool = new T.Mesh(geometry(polygon),shader(water,true));
    pool.renderOrder = 2;
    scene.add(pool);
    const edge = lines(polygon.positions,0xbafff1,.92,T.LineLoop);
    edge.onBeforeRender=()=>{
      edge.material.opacity=lighting.immersive.value ? .09 :.92;
    };
    // One small screen-space stroke around each GLB frame axis. Depth-test the
    // stroke against the scene and clip at the same plane, including at high zoom.
    // One screen pixel still shows a frame whose pipe is narrower than a pixel.
    const hardware = model.equipment(data.positions);
    const ties = lines(hardware.ties,0xd4fffb,.6,T.LineSegments);
    ties.name = 'Estimated float connections';
    // The single descent buoy, three suspended bars and their triangular
    // bridles are estimated equipment, separate from the two square frames.
    // Merge the small parts into one batch. Their positions are in site
    // display coordinates so the same plane clips every part of the drawing.
    const descent = model.descent();
    const segments=descent.cords.concat(descent.tail);
    const wires=lines(segments.flat(2),0xfff1b5,.83,T.LineSegments);
    wires.name='Descent cords';
    const bars=lines(descent.bars.flatMap(b=>b.tips.flat()),0xffde51,1,T.LineSegments);
    bars.name='Descent bars';
    function hardwareBatch(name,build) {
      const positions=[], indices=[], pigment=[];
      function add(part,rgb) {
        const first=positions.length/3, p=part.attributes.position;
        positions.push(...p.array);
        for(const i of part.index.array) indices.push(first+i);
        for(let i=0;i<p.count;i++) pigment.push(...rgb,1);
        part.dispose();
      }
      function tube([a,b],r,color) {
        const p=new T.Vector3(...a), q=new T.Vector3(...b);
        const midpoint=p.clone().lerp(q,.5);
        const part=new T.CylinderGeometry(r,r,p.distanceTo(q),10);
        const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());
        add(part.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(rot)).translate(...midpoint.toArray()),color);
      }
      build(add,tube);
      const g=geometry({positions,indices});
      g.setAttribute('pigment',new T.Float32BufferAttribute(pigment,4));
      g.setAttribute('daylight',new T.BufferAttribute(new Uint8Array(positions.length/3),1,true));
      const gear=new T.Mesh(g,shader(rock,false));
      gear.name=name;
      scene.add(gear);
    }
    hardwareBatch('Descent line',(add,tube)=>{
      add(new T.SphereGeometry(.225,20,12).translate(...descent.buoy),[1,.09,.055]);
      for(const bar of descent.bars) tube(bar.tips,.0225,[1,.84,.23]);
      for(const segment of segments) tube(segment,.007,[.91,.86,.66]);
    });
    hardwareBatch('Round fixture',(add,tube)=>{
      const {top,up,radius,height,strand,loop}=model.fixture();
      const tilt=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...up));
      const matrix=new T.Matrix4().makeRotationFromQuaternion(tilt);
      const place=part=>part.applyMatrix4(matrix).translate(...top);
      // Same rim samples, separate normals. Only the top and exposed side
      // were visible. Use the local equipment shader, with no wall projection.
      const lid=new T.CircleGeometry(radius,48).rotateX(-Math.PI/2);
      const side=new T.CylinderGeometry(radius,radius,height,48,1,true).translate(0,-height/2,0);
      add(place(lid),[70/255,108/255,104/255]);
      add(place(side),[29/255,32/255,31/255]);
      for(let i=1;i<strand.length;i++) tube([strand[i-1],strand[i]],.009,[.12,.16,.15]);
      const bend=new T.CubicBezierCurve3(...loop.map(p=>new T.Vector3(...p)));
      add(new T.TubeGeometry(bend,24,.005,8,false),[.08,.10,.09]);
    });
    function outlineFrames(points,rod=false) {
      const p=[], tangent=[], side=[], faces=[];
      for(let i=0;i<points.length;i+=6) {
        const a=points.slice(i,i+3), b=points.slice(i+3,i+6);
        const d=b.map((v,k)=>v-a[k]), j=side.length;
        p.push(...a,...a,...b,...b);
        tangent.push(...d,...d,...d,...d);
        side.push(-1,1,-1,1);
        faces.push(j,j+1,j+2,j+2,j+1,j+3);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('direction',new T.Float32BufferAttribute(tangent,3));
      g.setAttribute('offset',new T.Float32BufferAttribute(side,1));
      g.setIndex(faces);
      const viewport=new T.Vector2();
      const material=new T.ShaderMaterial({
        side:T.DoubleSide, transparent:true, depthWrite:false, uniforms:{cut,plane:{value:cx},viewport:{value:viewport},bar:{value:rod?1:0}},
        vertexShader:`
          attribute vec3 direction;
          attribute float offset;
          uniform vec2 viewport;
          varying float across, coordinate;
          void main(){
            vec4 a = projectionMatrix*modelViewMatrix*vec4(position,1.);
            vec4 d = projectionMatrix*modelViewMatrix*vec4(direction,0.);
            vec2 t = (d.xy*a.w-a.xy*d.w)*viewport;
            vec2 n = vec2(-t.y,t.x)/max(.001,length(t));
            a.xy += 2.6*n*offset*a.w/viewport;
            gl_Position=a;
            across=offset;
            coordinate=position.x;
          }`,
        fragmentShader:`
          uniform float plane,cut,bar;
          varying float across,coordinate;
          void main(){
            if((coordinate-plane)*cut>.0001) discard;
            float w=abs(across);
            vec3 paint=mix(vec3(.92,1.,.99),vec3(1.,.85,.20),bar);
            vec3 ink=mix(paint,vec3(.015,.17,.23),smoothstep(.32,.59,w));
            gl_FragColor=vec4(ink,1.-smoothstep(.63,1.,w));
          }`
      });
      const obj=new T.Mesh(g,material);
      obj.name=rod?'Bar outlines':'Training frame outlines';
      obj.renderOrder=4;
      obj.onBeforeRender=renderer=>viewport.set(renderer.domElement.clientWidth,renderer.domElement.clientHeight);
      scene.add(obj);
    }
    outlineFrames(hardware.rims);
    outlineFrames(descent.bars.flatMap(b=>b.tips.flat()),true);
    const plane = new T.Plane(new T.Vector3(-1,0,0),cx);
    const marks = new T.Group();
    const highlight = lines(model.section(data,model.extent),0xffc763,1,T.LineSegments,{depthTest:true});
    highlight.renderOrder = 6;
    let path = guideData.profile;
    const key = lines([cx,0,path[0][2],cx,0,path[path.length-1][2]],0xaafff6,1);
    const trace = new T.Line(new T.BufferGeometry().setFromPoints(path.map(p => new T.Vector3(...p))),
      new T.LineDashedMaterial({color:0xb9fff9,transparent:true,opacity:.88,dashSize:.34,gapSize:.26}));
    trace.computeLineDistances();
    trace.renderOrder = 5;
    marks.add(face,highlight,trace,key);
    scene.add(marks);

    let lastCut,rimMask,bankFace,bankTrace,bankDigest,bankBorder;
    function showRim(active) {
      if(!section.rim)return;
      section.rim.visible=active;
      entry.visible=face.visible=!active && sketch.visible;
      highlight.visible=!active;
      bankFace.visible=bankTrace.visible=active;
      rimMask.showLayer(active);
      meadow?.showRim?.(active);
    }
    // The section follows the true profile through both illustrated
    // banks. Gold remains reserved for the displayed original terrain.
    section.installRim=(api,mesh)=>{
      if(section.rim || !api.sectionBorder || (section.water && !section.water.refreshBank))
        throw Error('Incompatible rim layer');
      const edge=api.sectionBorder(model,mesh,path);
      const mask=api.overlay(mesh,fill,surface,data);
      const profile=cap(edge);
      if(profile.index.count!==(edge.length-2)*3)throw Error('Incomplete rim section');
      const trace=gold(mask.masked);
      const g=geometry(mesh);
      g.setAttribute('pigment',new T.BufferAttribute(mesh.colors,4,true));
      g.setAttribute('daylight',new T.BufferAttribute(mesh.light,1,true));
      const part=new T.Mesh(g,shader(api.fragment,false));
      part.name='Illustrated cliffs';
      part.layers.enable(1);
      meadow?.plant?.(mesh);
      bankFace=new T.Mesh(profile,face.material);
      bankFace.name='Rim section';
      bankFace.renderOrder=face.renderOrder;
      bankTrace=new T.LineSegments(trace,highlight.material);
      bankTrace.name='Terrain at the rim section';
      bankTrace.renderOrder=highlight.renderOrder;
      marks.add(bankFace,bankTrace);
      rimMask=mask;
      bankDigest=api.ref.digest;
      section.rim=part;
      bankBorder=profile=>api.sectionBorder(model,mesh,profile);
      scene.add(part);
      showInterior(sketch.visible);
      showRim(sketch.visible);
    };
    // BH-025. The outer mesh, its shadow map and vegetation install as
    // one optional object. Keep the historical fallback for older caches.
    function showGrounds(){
      if(!section.grounds)return;
      const active=section.rim.visible && !cut.value && !measuring.value;
      if(grounds.value!==+active)section.water?.invalidate?.();
      grounds.value=+active;
      section.grounds.visible=active;
      meadow.detailed(active);
    }
    section.measureGrounds=active=>{
      measuring.value=+active;
      showGrounds();
    };
    section.installGrounds=(api,mesh)=>{
      if(!section.rim || bankDigest!==api.rim || section.grounds || !meadow?.plantGrounds)
        throw Error('Missing matching bank');
      const g=geometry(mesh);
      g.setAttribute('pigment',new T.BufferAttribute(mesh.colors,4,true));
      const part=new T.Mesh(g,shader(api.fragment,false));
      part.material.uniforms.aggregate={value:api.aggregate(T)};
      part.name='Illustrated grounds';
      part.layers.enable(1);
      part.visible=false;
      section.grounds=part;
      scene.add(part);
      try{
        const grove=meadow.plantGrounds(mesh.trees,section.rim);
        shadeMap.value=api.shadeMap(T,part,section.rim,surface,grove,meadow.brow,mesh.trees,meadow.entryRoots);
        showGrounds();
      }catch(e){
        section.dropGrounds();
        throw e;
      }
    };
    section.dropGrounds=()=>{
      const part=section.grounds;
      if(!part)return;
      grounds.value=0;
      shadeMap.value?.dispose();
      shadeMap.value=null;
      section.water?.invalidate?.();
      meadow.forgetGrounds();
      part.material.uniforms.aggregate.value.dispose();
      scene.remove(part);
      part.geometry.dispose();
      part.material.dispose();
      section.grounds=null;
    };
    section.dropRim=()=>{
      section.dropGrounds();
      const part=section.rim;
      if(!part)return;
      showRim(false);
      scene.remove(part);
      marks.remove(bankFace,bankTrace);
      bankBorder=null;
      for(const o of [bankFace,bankTrace,part])o.geometry.dispose();
      part.material.dispose();
      section.rim=rimMask=bankFace=bankTrace=bankDigest=null;
      showInterior(sketch.visible);
    };
    function section(active,illustrate = true) {
      meadow?.show(!active && illustrate);
      showInterior(illustrate);
      for (const part of [sketch,fill,face,trace,deck,entry]) part.visible = illustrate;
      showRim(illustrate);
      cut.value = active ? 1 : 0;
      showGrounds();
      if (lastCut === active) return;
      lastCut = active;
      for (const line of [edge,ties,wires,bars]) {
        line.material.clippingPlanes = active ? [plane] : [];
        line.material.needsUpdate = true;
      }
      marks.visible = active;
    }
    // BH-026. Keep the full, unchanged index for evidence mode and the
    // cliff overlay. Filled views submit just its dry range and equipment,
    // plus the two disjoint sets of faces on the connected wet surface.
    const fallback=sketch.geometry;
    const rawTrace=highlight.geometry;
    let combined,wetTrace;
    const gear=new T.Mesh(batch(geo,data.indices.subarray(3*model.terrainFaces)),surface.material);
    gear.name='Frames and grate';
    section.gear=gear;
    scene.add(gear);
    function observations(index) {
      const dry=index.subarray(3*model.dryStart,3*model.dryEnd);
      const points=model.section({positions:data.positions,indices:dry},model.extent);
      if(!combined)return points;
      const wet=section.joins.geometry;
      return points.concat(model.section({positions:wet.attributes.position.array,indices:wet.index.array}));
    }
    function gold(index) {
      return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(observations(index),3));
    }
    wetTrace=gold(data.indices);
    showInterior(sketch.visible);
    function replace(obj,g) {
      obj.geometry.dispose();
      obj.geometry=g;
    }
    function profileOn(profile) {
      const bank=bankBorder?.(profile);
      const top=land.border.slice(guideData.profile.length);
      const next=cap(profile.concat(top));
      const raised=bank && cap(bank);
      if(raised && raised.index.count!==(bank.length-2)*3)throw Error('Incomplete fitted section');
      path=profile;
      replace(face,next);
      replace(trace,new T.BufferGeometry().setFromPoints(path.map(p=>new T.Vector3(...p))));
      trace.computeLineDistances();
      wetTrace.dispose();
      wetTrace=gold(data.indices);
      if(raised) {
        replace(bankFace,raised);
        replace(bankTrace,gold(rimMask.masked));
      }
    }
    function showInterior(on) {
      if(section.joins)section.joins.visible=on;
      gear.visible=on;
      if(on) geo.setDrawRange(3*model.dryStart,3*(model.dryEnd-model.dryStart));
      else geo.setDrawRange(0,Infinity);
      highlight.geometry=on ? wetTrace : rawTrace;
    }
    // All measured hits identify their original face, including the grate.
    // Keep estimates as separate occluders that can never supply an endpoint.
    surface.raycast=function(ray,hits) {
      T.Mesh.prototype.raycast.call(this,ray,hits);
      if(!gear.visible)return;
      for(const part of [section.joins,gear]){
        if(!part)continue;
        const start=hits.length;
        part.raycast(ray,hits);
        for(let i=start;i<hits.length;i++){
          const h=hits[i];
          const f=part===section.gear ? model.terrainFaces+h.faceIndex : combined.source[h.faceIndex];
          h.object=this;
          h.faceIndex=f;
          [h.face.a,h.face.b,h.face.c]=data.indices.subarray(3*f,3*f+3);
          if(part===section.joins) h.face.normal.negate();
        }
      }
    };
    function batch(g,indices) {
      const b=new T.BufferGeometry();
      for(const [key,value] of Object.entries(g.attributes))b.setAttribute(key,value);
      return b.setIndex(new T.BufferAttribute(indices,1));
    }
    section.connect=mesh=>{
      if(combined)throw Error('Interior already installed');
      const g=geometry(mesh);
      if(!illuminate)illuminate=daylight(T,model,geo,fallback);
      illuminate(g);
      section.finishLight();
      g.setAttribute('pigment',new T.BufferAttribute(mesh.colors,4,true));
      const k=3*mesh.source.length;
      const part=new T.Mesh(batch(g,mesh.indices.subarray(0,k)),shader(joins,false));
      part.name='Recorded rock';
      part.material.side=T.BackSide;
      for(const key of ['lineRock','lidRock'])part.material.uniforms[key]=surface.material.uniforms[key];
      g.setIndex(new T.BufferAttribute(mesh.indices.subarray(k),1));
      section.joins=part;
      combined=mesh;
      sketch.geometry=g;
      scene.add(part);
      try {
        profileOn(mesh.profile);
        showInterior(sketch.visible);
      } catch(error) {
        section.disconnect();
        throw error;
      }
    };
    section.disconnect=()=>{
      const part=section.joins;
      if(!part)return;
      scene.remove(part);
      part.material.dispose();
      part.geometry.dispose();
      sketch.geometry.dispose();
      sketch.geometry=fallback;
      section.joins=combined=null;
      profileOn(guideData.profile);
      showInterior(sketch.visible);
      showRim(sketch.visible);
    };
    section.releaseInterior=()=>{
      if(sketch.geometry!==fallback)fallback.dispose();
      if(highlight.geometry!==wetTrace)wetTrace.dispose();
      if(highlight.geometry!==rawTrace)rawTrace.dispose();
    };
    section.withoutWall=()=>{for(const fallback of withoutWall.splice(0))fallback();};
    section.furniture=meadow?.furniture;
    section.addWater=()=>{
      if(!display || !root.createSpringWater || section.water)return;
      if(section.rim && !root.createSpringWater.refreshBank)return;
      const bank=[deck,entry,fill,scene.getObjectByName('Descent line'),
        scene.getObjectByName('Illustrated surroundings')];
      section.water=root.createSpringWater(T,scene,pool,surface,bank,mirrorPass,data.indices);
    };
    section.addWater();
    return section;
  }
  root.buildBasin = build;
})(globalThis);

// BH-001, BH-003, BH-008, BH-013. Reflection and sky adapted from
// Juniper Breaks Shore 1 (src/lake.js). Metres, surface Y=0. The only
// navigable view, pick targets and surface height live in the main scene.
(function(root){
  'use strict';

  // Filter noise at oblique angles and share it between clouds and waves.
  function texture(T) {
    const data=new Uint8Array(128*128*4);
    let seed=17485;
    for(let i=0;i<data.length;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      data[i]=seed>>>24;
    }
    const noise=new T.DataTexture(data,128,128,T.RGBAFormat);
    noise.wrapS=noise.wrapT=T.RepeatWrapping;
    noise.generateMipmaps=true;
    noise.minFilter=T.LinearMipmapLinearFilter;
    noise.magFilter=T.LinearFilter;
    noise.needsUpdate=true;
    return noise;
  }

  const common=`
    uniform sampler2D weather;
    uniform float sunLevel;
    vec3 sunward(){
      return normalize(sunLevel<.5?vec3(.31,.87,.42):
        sunLevel<1.5?vec3(-.77,.36,.38):vec3(.67,.25,-.64));
    }
    vec3 firmament(vec3 d) {
      float h=clamp(d.y,.0,1.);
      vec2 p=d.xz/(.22+h);
      vec2 q=mat2(.83,-.56,.56,.83)*p*vec2(2.8,7.4);
      vec2 gust=texture2D(weather,(p*2.6+13.)/128.).rg;
      q+=1.07*gust;
      float m=.49*texture2D(weather,q/128.).r+
        .27*texture2D(weather,q*2.14/128.).g+
        .16*texture2D(weather,(q*4.65+gust)/128.).b+
        .08*texture2D(weather,q*10.75/128.).r;
      float cloud=smoothstep(.475,.81,m)*smoothstep(.01,.28,h);
      float high=smoothstep(0.,.78,h);
      vec3 dome=mix(vec3(.76,.899,1.),vec3(.074,.438,.84),pow(high,.59));
      vec3 white=vec3(.99,.988,.954);
      if(sunLevel>2.5){
        dome=mix(vec3(.094,.193,.34),vec3(.012,.032,.095),high);
        white=vec3(.17,.27,.39);
      }else if(sunLevel>1.5) {
        dome=mix(vec3(1.,.63,.38),vec3(.21,.32,.61),high);
        white=vec3(1.,.79,.61);
      }else if(sunLevel>.5) dome=mix(dome,vec3(.89,.87,.99),.26);
      float a=clamp(dot(sunward(),d),0.,1.);
      return mix(dome,white,cloud*.94)+white*(.19*pow(a,9.)+
        .52*pow(a,85.)+1.3*pow(a,760.));
    }
  `;
  const water=common+`
    uniform mat4 mirrorClip;
    uniform sampler2D bank,shadeMap;
    uniform float grounds;
    uniform vec2 center;
    uniform float cut, clock, mirrorWeight, haze, immersive, measure;
    varying vec3 point;
    void main(){
      if((point.x-center.x)*cut>.0001)discard;
      vec3 path=point-cameraPosition;
      float dist=length(path);
      vec3 ray=path/max(.0001,dist);
      vec2 q=mat2(.81,.59,-.59,.81)*point.xz;
      vec2 broad=texture2D(weather,(q*vec2(1.34,2.4)+clock*vec2(.19,-.42))/128.).gb-.5;
      vec2 at=q+.121*broad+vec2(.057,.045)*sin(3.6*q.yx+.48*clock);
      vec2 fine=texture2D(weather,(at*vec2(8.,20.)+clock*vec2(.54,-1.8))/128.).rg-.5;
      vec4 phase=vec4(dot(at,vec2(3.,8.8)),dot(at,vec2(-5.9,18.4)),
                      dot(at,vec2(13.,32.2)),dot(at,vec2(-18.4,45.6)));
      vec4 waves=cos(phase-clock*vec4(2.4,3.7,4.8,6.1))*
        (1.-smoothstep(vec4(.7),vec4(3.),fwidth(phase)));
      vec2 tilt=broad*.194+fine*.231+vec2(dot(waves,vec4(.038,-.043,.029,-.028)),
                                         dot(waves,vec4(.075,.094,.051,.056)));
      float ripple=tilt.y-.36*tilt.x;
      vec3 normal=normalize(vec3(.29*tilt.x,1.,.29*tilt.y));
      float night=step(2.5,sunLevel);
      if(cameraPosition.y<0.) {
        // Snell's window, with a reflective margin outside the cone.
        float c=clamp(dot(ray,normal),.0,1.);
        float eta=1.333;
        float k=1.-eta*eta*(1.-c*c);
        float blend=clamp(fwidth(k)*.67,.008,.18);
        float through=smoothstep(-blend,blend,k);
        float air=sqrt(max(k,0.));
        vec3 airRay=normalize(eta*ray+(air-eta*c)*normal);
        vec3 sky=firmament(airRay);
        vec3 blue=mix(vec3(.026,.265,.50),vec3(.008,.041,.102),night);
        vec3 rim=vec3(.065,.49,.635)*(.74+1.46*ripple+.42*broad.y);
        rim=mix(rim,blue,.21+.70*night);
        float fresnel=.02+.98*pow(1.-air,5.);
        vec3 color=mix(rim,sky,through*(1.-fresnel));
        vec3 trans=exp(-dist*(vec3(.078,.026,.017)+.85*haze));
        float alpha=cut>.5?.23:.72+.23*immersive;
        gl_FragColor=vec4(mix(blue,color,trans),measure>.5?.08:alpha);
        return;
      }
      float y=clamp(-ray.y,0.,1.);
      float face=clamp(-dot(ray,normal),.0,1.);
      float grazing=pow(1.-face,2.84);
      vec3 specular=reflect(ray,normal);
      vec3 sky=firmament(specular);
      vec4 clip=mirrorClip*vec4(point,1.);
      vec2 uv=.5+.5*clip.xy/max(.001,clip.w);
      uv+=vec2(.057*tilt.x,.158*ripple)*smoothstep(.0,.12,y);
      vec4 sampleBank=texture2D(bank,clamp(uv,.002,.998));
      vec3 reflected=mix(sky,sampleBank.rgb,mirrorWeight*sampleBank.a);
      vec3 deep=mix(vec3(.003,.116,.524),vec3(.02,.38,.50),min(1.,haze*19.));
      deep=mix(deep,vec3(.009,.048,.13),night);
      vec3 body=deep*(1.+.65*ripple-.17*broad.y);
      float cover=0.,shoal=0.;
      if(grounds>.5 && night<.5){
        vec2 bankUv=(point.xz+vec2(165.,136.)+.15*tilt)/256.;
        vec3 cap=texture2D(shadeMap,bankUv).rgb*25.5-3.;
        float height=sunLevel<.5?cap.r:(sunLevel<1.5?cap.g:cap.b);
        cover=smoothstep(.04,.65,height);
        shoal=smoothstep(5.5,10.9,length(point.xz-center)+.62*broad.y+.14*fine.y);
        body=mix(body,vec3(.002,.647,.69)*(1.+.67*ripple-.28*broad.x),.98*shoal);
        body=mix(body,vec3(.021,.128,.178)*(1.+.34*ripple),cover*.94);
      }
      float glint=pow(clamp(dot(specular,sunward()),0.,1.),210.);
      float bright=smoothstep(.142,.32,ripple);
      float margin=smoothstep(.44,.96,y);
      float shimmer=bright*(.48-.32*margin)+glint;
      float fresnel=.044+.956*pow(1.-face,3.36);
      fresnel+=.17*mirrorWeight*sampleBank.a*(1.-fresnel);
      vec3 color=mix(body,reflected*vec3(.755,.91,.99),fresnel);
      color+=vec3(.42,.79,1.)*shimmer*(1.-.75*night)*(1.-.84*cover);
      // Across the pool we see the rocky bank. Looking straight down,
      // leave clear sight of the frames, the two divers and the floor.
      float across=1.-smoothstep(.09,.55,y);
      float alpha=.068+.061*(1.-y)+.64*across+.19*grazing+.31*shimmer;
      alpha+=cover*.21+(.24*shoal+.089*grounds)*(1.-smoothstep(.46,.89,y));
      if(cut>.5)alpha*=.46;
      gl_FragColor=vec4(color,min(alpha,measure>.5?.08:.98));
    }
  `;

  // Share just the dry faces with the reflection pass. This uses the
  // very same coordinates, attributes and materials as the visible view.
  function bankFaces(T,source,original) {
    const p=source.geometry.attributes.position.array;
    const f=original || source.geometry.index.array;
    const dry=[], slots=[];
    for(let i=0;i<f.length;i+=3){
      if(p[3*f[i]+1]>0 || p[3*f[i+1]+1]>0 || p[3*f[i+2]+1]>0){
        slots.push(i);
        dry.push(f[i],f[i+1],f[i+2]);
      }
    }
    const g=new T.BufferGeometry();
    for(const [name,attr] of Object.entries(source.geometry.attributes))g.setAttribute(name,attr);
    g.setIndex(dry);
    const bank=new T.Mesh(g,source.material);
    bank.name='Bank reflection';
    bank.layers.set(1);
    let last=-1;
    // Keep the smaller index synchronized even if the cliffs arrived
    // first. The primary geometry owns the positions and dry-face IDs.
    bank.refresh=()=>{
      const {version,array}=source.geometry.index;
      if(last===version)return false;
      last=version;
      for(let i=0;i<slots.length;i++){
        const j=slots[i];
        g.index.array[3*i+1]=array[j+1];
        g.index.array[3*i+2]=array[j+2];
      }
      g.index.needsUpdate=true;
      return true;
    };
    return bank;
  }

  function createSpringWater(T,scene,pool,rock,rim,mirrorPass,original) {
    const fallback=pool.material;
    const {cut,center,immersive,sunLevel,haze,shadeMap={value:null},grounds={value:0}}=fallback.uniforms;
    const noise=texture(T);
    const bank={value:null}, mirrorWeight={value:0}, mirrorClip={value:new T.Matrix4()};
    const shared={weather:{value:noise},sunLevel};
    const clock={value:0}, measure={value:0};
    const ripples=new T.ShaderMaterial({
      uniforms:{...shared,bank,shadeMap,grounds,mirrorWeight,mirrorClip,cut,center,immersive,haze,clock,measure},
      vertexShader:`varying vec3 point;
        void main(){point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:water,side:T.DoubleSide,transparent:true,depthWrite:false,
      extensions:{derivatives:true}
    });
    const sky=new T.Mesh(new T.SphereGeometry(1,24,12),new T.ShaderMaterial({
      uniforms:shared,side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 direction;
        void main(){
          direction=position;
          vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
          gl_Position=clip.xyww;
        }`,
      fragmentShader:common+`
        varying vec3 direction;
        void main(){
          vec3 d=normalize(direction);
          if(d.y<-.36)discard;
          vec3 haze=firmament(d);
          vec2 land=d.xz;
          float ridge=.007*sin(11.*land.x+4.*land.y)+.005*cos(32.*land.y-13.*land.x);
          ridge+=.003*sin(41.*land.x+89.*land.y)+.009*texture2D(weather,.11*land).r;
          float mesa=1.-smoothstep(ridge-.002,ridge+.003,d.y);
          float plains=1.-smoothstep(-.024+.46*ridge,-.015+.46*ridge,d.y);
          vec3 horizon=mix(haze,haze*vec3(.64,.63,.62),mesa);
          horizon=mix(horizon,vec3(.616,.526,.386)*(.86+.18*texture2D(weather,.11*land).g),plains*(1.-step(2.5,sunLevel)));
          gl_FragColor=vec4(horizon,1.);
        }`
    }));
    sky.frustumCulled=false;
    sky.renderOrder=-10;
    sky.name='Spring sky';
    const dry=bankFaces(T,rock,original);
    scene.add(sky,dry);
    pool.material=ripples;
    pool.name='Spring water';
    const reflected=new T.PerspectiveCamera();
    reflected.layers.set(1);
    for(const part of rim)part?.traverse(item=>item.layers.enable(1));
    let target, previous, disabled=false, failed=false;
    const discardTarget=()=>{
      target?.dispose();
      bank.value=target=previous=null;
      mirrorWeight.value=0;
    };
    // Cache the view-dependent part alone. Ripples can move over that
    // image without another geometry pass while the camera stays still.
    function reflect(renderer,eye,show,measuring,time) {
      if(disabled)return;
      const height=eye.position.y;
      clock.value=time;
      // Both evidence views need to see the rock through the surface.
      measure.value=measuring || !show ? 1 : 0;
      sky.visible=!cut.value && height>-.02 && height<20;
      mirrorWeight.value=0;
      if(failed || !show || measuring || cut.value || height<=.05 ||
         height>=7 || sunLevel.value>2.5)return;
      mirrorWeight.value=1-T.MathUtils.smoothstep(height,2.1,7);
      if(dry.refresh())previous=null;
      const pose=[...eye.position.toArray(),...eye.quaternion.toArray(),
        ...eye.projectionMatrix.elements,sunLevel.value,fallback.uniforms.contours.value];
      if(previous && pose.every((n,i)=>n===previous[i]))return;
      const saved=renderer.getRenderTarget();
      try {
        if(!target){
          target=new T.WebGLRenderTarget(384,320,{stencilBuffer:false});
          bank.value=target.texture;
        }
        reflected.copy(eye,false);
        reflected.layers.set(1);
        reflected.position.y=-height;
        const aim=eye.getWorldDirection(new T.Vector3());
        aim.y*=-1;
        reflected.lookAt(aim.add(reflected.position));
        reflected.zoom*=.76;
        reflected.updateProjectionMatrix();
        reflected.updateMatrixWorld();
        // Replace the reflected near plane with this spring's waterline.
        const plane=new T.Plane(new T.Vector3(0,1,0),0).applyMatrix4(reflected.matrixWorldInverse);
        const clip=new T.Vector4(...plane.normal.toArray(),plane.constant);
        const q=new T.Vector4(Math.sign(clip.x),Math.sign(clip.y),1,1);
        q.applyMatrix4(reflected.projectionMatrixInverse);
        const divisor=clip.dot(q);
        if(divisor<=.00001){mirrorWeight.value=0;return;}
        clip.multiplyScalar(2/divisor);
        const m=reflected.projectionMatrix.elements;
        m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
        reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert();
        mirrorClip.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
        mirrorPass.value=1;
        renderer.setRenderTarget(target);
        if(!previous) {
          const gl=renderer.getContext();
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
            throw Error('No reflection target');
        }
        renderer.render(scene,reflected);
        previous=pose;
      } catch {
        failed=true;
        discardTarget();
      } finally {
        mirrorPass.value=0;
        renderer.setRenderTarget(saved);
      }
    }
    function release(){
      if(disabled)return;
      disabled=true;
      discardTarget();
      scene.remove(sky,dry);
      sky.geometry.dispose();
      sky.material.dispose();
      // The bank owns its index. The primary mesh still owns the attributes.
      for(const key of Object.keys(dry.geometry.attributes))dry.geometry.deleteAttribute(key);
      dry.geometry.dispose();
      noise.dispose();
      ripples.dispose();
      pool.material=fallback;
      for(const part of rim)part?.traverse(item=>item.layers.disable(1));
    }
    function recover(renderer) {
      const broken=m=>renderer.properties.get(m).currentProgram?.diagnostics?.runnable===false;
      if(disabled || (!broken(ripples) && !broken(sky.material)))return false;
      release();
      return true;
    }
    return {reflect,recover,release,refreshBank:true,invalidate(){previous=null;}};
  }
  createSpringWater.refreshBank=true;
  root.createSpringWater=createSpringWater;
  root.dispatchEvent?.(new Event('spring-surface-ready'));
})(globalThis);

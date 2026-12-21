// BH-008, BH-018, BH-023. Optional screened video colors. Geometry and picking
// have no dependency on this file. The wash affects estimates only.
globalThis.SpringWall=(()=>{
  'use strict';
  const geometry='7661ab5ab80c032119406929320b5e5d2163c56ec35e0307093f693a03b5fd4a';
  const ref={size:1307740,digest:'a820f7bce1c6aac3b0bc271a918fe19a0d622b88b4885cab8f038d13b0f5c2a4'};
  const width=1024, height=920;
  const raw='94092f81c2fb2ce4395ce6fc40e4ce948d31f011ec39471afcd4e4819245a51b';
  const shader=`
    // The draw uses (Z,Y,-X). The original turn begins at site -X.
    vec3 metalFrame();
    uniform sampler2D wallTiles;
    uniform sampler2D wallWash;
    uniform vec2 wallStep;
    // Each sampler point below stays within one rectangle, even on
    // hardware that cannot repeat a non-power-of-two texture.
    const vec2 washSize=vec2(516.,276.);
    // Use the variation in nearby rock to modulate the drawing. All
    // marks stay fixed in site space as the camera and lighting move.
    vec3 tint(vec3 base,vec2 cell,float amount,vec3 balance) {
      vec4 ink=texture2D(wallWash,cell/washSize);
      amount*=smoothstep(.018,.925,ink.a);
      if(amount<=0.)return base;
      vec3 bands=texture2D(wallWash,(cell+vec2(258.,0.))/washSize).rgb;
      vec2 p=vec2(vPoint.z+.61*vPoint.x,vPoint.y*1.18-.6*vPoint.x);
      vec3 brush=vec3(mottled(10.*p),mottled(3.5*p),mottled(1.2*p))-.5;
      // The contrasts are cumulative. Use an average and limit the
      // amplitude so even large lighting changes leave the hatch legible.
      float textureMark=clamp(dot(brush*bands,vec3(.45,.35,.2))*1.18,-.061*ink.a,.061*ink.a);
      vec3 water=(ink.rgb+textureMark)/max(.04,ink.a)*balance;
      return mix(base,water,amount);
    }
    vec3 wallColor(vec3 base,float sketch,vec3 face) {
      if(wallStep.x==0. || vPoint.y>0. || vPoint.y<=-28.)return base;
      float depth=-vPoint.y;
      vec2 d=vPoint.xz-center;
      float r=length(d);
      // On a two-sided mesh the back of a ledge can face the orbit
      // camera. Show the wall only on the side seen from this axis.
      bool radial=r>=.5 && r<=25. && dot(face.xz,d)<0.;
      vec2 at=vec2(0.,depth*50.);
      if(radial)at.x=fract(atan(d.x,-d.y)*.15915494309189535+.5)*4096.;
      if(sketch>.5 && depth>4.5 && depth<25.1){
        float u=at.x/4096.;
        float edge=0.;
        if(radial && depth<22.5){
          // Keep the former 50 by 28 wash beneath both new fields.
          vec4 wash=texture2D(wallWash,vec2(163.+48.*u,116.+depth)/washSize);
          edge=smoothstep(0.,.8,min(depth-4.5,22.5-depth));
          float amount=.76*edge*smoothstep(.1,.54,wash.a);
          vec3 water=wash.rgb/max(.1,wash.a)*vec3(.98,1.15,1.55);
          base=mix(base,water,amount);
        }
        float away=smoothstep(3.4,4.,length(metalFrame()));
        float floorBlend=0.;
        vec3 bedColor=base;
        // Plan view for upward-facing rubble, including the axis.
        // Crossfade by site slope, independently of camera angle.
        if(depth>18.5 && face.y>0. && away>0.){
          vec2 bed=vec2(16.-vPoint.z,vPoint.x+8.)/40.;
          if(all(greaterThanEqual(bed,vec2(0.))) && all(lessThanEqual(bed,vec2(1.)))){
            float up=abs(vNormal.y)/max(.0001,length(vNormal));
            floorBlend=smoothstep(.32,.86,up)*smoothstep(0.,.72,min(depth-18.5,25.1-depth));
            vec2 cell=vec2(1.,115.)+clamp(160.*bed,vec2(.5),vec2(159.5));
            bedColor=tint(base,cell,.78*away,vec3(1.35,1.2,1.22));
          }
        }
        if(edge>0. && away>0.)base=tint(base,vec2(1.+256.*u,4.*depth),.80*edge*away,vec3(1.16,1.035,1.01));
        base=mix(base,bedColor,floorBlend);
      }
      if(!radial)return base;
      vec2 page=floor(at/8.);
      vec2 slot=vec2(page.x+512.*mod(page.y,2.),floor(page.y*.5));
      vec4 lookup=texture2D(wallTiles,(slot+.5)*wallStep);
      vec2 tile=floor(mix(lookup.rg,lookup.ba,sketch)*255.+.5)-1.;
      if(tile.x<0.)return base;
      vec2 cell=tile*8.+mod(floor(at),8.);
      vec2 uv=(cell*vec2(2.,1.)+vec2(.5,88.5))*wallStep;
      vec4 ink=texture2D(wallTiles,uv);
      if(ink.a==0.)return base;
      vec4 support=floor(texture2D(wallTiles,uv+vec2(wallStep.x,0.))*255.+.5);
      float radius=dot(support.rg,vec2(256.,1.));
      if(radius<500.)return base;
      // Predict the distance on this triangle at the fragment, in mm.
      // Never interpolate across a depth break, tile or invalid mask.
      vec2 delta=(fract(at)-.5)*vec2(r*1000./radius,1.);
      float error=abs(r*1000.-radius-dot(support.ba-128.,delta));
      float keep=1.-smoothstep(5.,12.,error);
      float confidence=smoothstep(.23,.62,ink.a);
      float fine=step(162.5/255.,ink.a);
      vec3 detail=clamp((ink.rgb-128./255.)*1.76,vec3(-.16),vec3(.16));
      vec3 soft=ink.rgb*vec3(.84,1.13,1.31);
      vec3 finish=mix(base+detail,soft,sketch);
      float strength=mix(.62+.3*fine,.16+.08*fine,sketch);
      return mix(base,finish,keep*confidence*strength);
    }`;

  async function verify(bytes,expected) {
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==expected)
      throw Error('Unrecognized wall layer');
  }
  function create(T,renderer,model) {
    const caps=renderer.capabilities;
    if(geometry!==model.digest || caps.precision!=='highp' ||
       caps.maxTextures<3 || caps.maxTextureSize<Math.max(width,height) || typeof DecompressionStream!=='function')
      return null;
    const wallTiles={value:null}, wallWash={value:null}, wallStep={value:new T.Vector2()};
    const controller=new AbortController();
    const {signal}=controller;
    async function load(asset,receive,redraw) {
      const timer=setTimeout(()=>controller.abort(),30000);
      try {
        const data=await asset('wall.bin',ref,signal);
        await verify(data,ref.digest);
        if(signal.aborted)return;
        const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'),{signal});
        const end=width*height*4;
        const pixels=await receive(stream,end+516*276*4);
        await verify(pixels,raw);
        if(signal.aborted)return;
        function texture(bytes,w,h,filter) {
          const t=new T.DataTexture(bytes,w,h,T.RGBAFormat,T.UnsignedByteType);
          t.minFilter=t.magFilter=filter;
          t.generateMipmaps=t.flipY=t.premultiplyAlpha=false;
          t.needsUpdate=true;
          return t;
        }
        const detail=texture(pixels.subarray(0,end),width,height,T.NearestFilter);
        const wash=texture(pixels.subarray(end),516,276,T.LinearFilter);
        wallWash.value=wash;
        wallTiles.value=detail;
        wallStep.value.set(1/width,1/height);
      } catch {
        // Late, unsupported or incomplete detail leaves the original rock colors.
        return;
      } finally {clearTimeout(timer);}
      redraw();
    }
    function dispose() {
      controller.abort();
      wallStep.value.set(0,0);
      wallTiles.value?.dispose();
      wallWash.value?.dispose();
      wallTiles.value=wallWash.value=null;
    }
    return {uniforms:{wallStep,wallTiles,wallWash},shader,load,dispose};
  }
  return {create};
})();

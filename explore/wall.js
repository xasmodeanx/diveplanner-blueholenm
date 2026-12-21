// BH-008, BH-018, BH-023. Optional screened video colors. Geometry and picking
// have no dependency on this file. The wash affects estimates only.
globalThis.SpringWall=(()=>{
  'use strict';
  const geometry='2f7cf6b265722a6eebdeb948dd3ab95e01dfaecdd0e22aff328f5f4c60f27c49';
  const ref={size:1110151,digest:'75b3a208789a101254cae03a4c9a0696017e20f9cd7acae5171b3b4b99f82061'};
  const width=1024, height=944;
  const raw='dd627efeb8d86cca51e18f0ae95094f39cf39ce8b4402ccf981284020eb59579';
  const shader=`
    // The draw uses (Z,Y,-X). The original turn begins at site -X.
    uniform sampler2D wallTiles;
    uniform sampler2D wallWash;
    uniform vec2 wallStep;
    vec3 wallColor(vec3 base,float sketch,vec3 face) {
      if(wallStep.x==0. || vPoint.y>0. || vPoint.y<=-28.)return base;
      vec2 d=vPoint.xz-center;
      // On a two-sided mesh the back of a ledge can face the orbit
      // camera. Show the detail only on the side seen from this axis.
      if(dot(face.xz,d)>=0.)return base;
      float r=length(d);
      if(r<.5 || r>25.)return base;
      vec2 at=vec2(fract(atan(d.x,-d.y)*.15915494309189535+.5)*4096.,-vPoint.y*50.);
      // Broad color from several directions belongs only to the drawing.
      // Interpolate weighted color and weight together across the seam.
      if(sketch>.5 && vPoint.y< -4.5 && vPoint.y> -22.5){
        vec2 uv=vec2((1.+48.*at.x/4096.)/50.,-vPoint.y/28.);
        vec4 wash=texture2D(wallWash,uv);
        float edge=smoothstep(0.,.8,min(-vPoint.y-4.5,22.5+vPoint.y));
        float amount=.76*edge*smoothstep(.1,.54,wash.a);
        vec3 water=wash.rgb/max(.1,wash.a)*vec3(.98,1.15,1.55);
        base=mix(base,water,amount);
      }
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
        const pixels=await receive(stream,end+50*28*4);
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
        const wash=texture(pixels.subarray(end),50,28,T.LinearFilter);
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

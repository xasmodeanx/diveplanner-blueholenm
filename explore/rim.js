// BH-025. The two inferred cliff faces are one removable layer. Keep
// their material boundaries, measured ledge and original surround separate.
(function(root){
  'use strict';
  const ref={size:628773,digest:'36269e7d7b5f1b1abba87c04da712a1489f369f6c7e8149b2248cdcae0cc00c4'};
  const base='3b0ea9aa3b4a59b165db343690f7c40f4544a03eb2a85362bdebb6e647c0c118';

  async function decode(bytes,model,data) {
    if(model.digest!==base || bytes.byteLength!==ref.size)throw Error('Wrong rim size or model');
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==ref.digest)
      throw Error('Wrong rim revision');
    const {buffer,byteOffset:start}=bytes;
    const [magic,n,m,replace,count]=new Uint32Array(buffer,start,5);
    if(magic!==0x31524842 || n!==23814 || m!==36421 || replace!==2580 || count!==860 ||
        20+4*count+17*n+6*m+1949!==bytes.length)throw Error('Invalid rim records');
    const mask=new Uint32Array(buffer,start+20,count);
    const offset=start+20+count*4;
    const positions=new Float32Array(buffer,offset,3*n);
    const colors=new Uint8Array(buffer,offset+12*n,4*n);
    const indices=new Uint16Array(buffer,offset+16*n,3*m);
    let last=-1;
    for(const id of mask) {
      const f=id*3;
      if(id<=last || id>=model.terrainFaces || data.indices[f]===data.indices[f+1] ||
         data.indices.subarray(f,f+3).some(v=>v<model.land || v>=model.original))
        throw Error('Rim must overlay historical ground only');
      last=id;
    }
    if(indices.some(i=>i>=n) || !positions.every(v=>Number.isFinite(v) && Math.abs(v)<40))
      throw Error('Invalid cliff mesh');
    const light=new Uint8Array(buffer,offset+16*n+6*m,n);
    const ledge=new Uint8Array(buffer,offset+17*n+6*m,1949);
    return {positions,colors,indices,mask,replace,light,ledge};
  }

  // The dry limestone uses the same grain and light as the filmed nose.
  // The fourth color byte is a face class, independent of the survey.
  const fragment=`
    varying float strength,vDay;
    varying vec3 vColor;
    void main(){
      vec3 face=cross(dFdx(vPoint),dFdy(vPoint));
      clipSite();
      float kind=floor(strength*255.+.5);
      vec3 n=normalize(face);
      vec3 soft=normalize(vNormal);
      if(dot(soft,n)<0.)soft=-soft;
      vec3 eye=normalize(cameraPosition-vPoint);
      vec2 p=vPoint.xz+vec2(.343,.873)*vPoint.y;
      float sun=clamp(dot(n,normalize(vec3(-.38,.91,.13))),0.,1.);
      float ambient=.53+.15*n.y+.37*sun;
      float broad=mottled(p*.84)-.5;
      float speck=grain(floor(p*121.))-.5;
      float grainy=mottled(p*17.+.37*broad)-.5;
      float hatch=smoothstep(.84,.965,cos(.48*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      vec3 color;
      if(kind<.5){
        // The sloping apron continues onto nearly vertical slivers
        // at the two returns. Blend by slope and exposure there.
        float level=smoothstep(.57,.97,abs(n.y))*smoothstep(.15,.73,vPoint.y);
        float turf=level*smoothstep(.41,.77,vDay);
        color=mix(bankStone(normalize(mix(n,soft,.59)),vDay),drawGround(sun),turf);
      }else if(kind<7.5){
        vec3 normal=normalize(mix(n,soft,.69));
        color=bankStone(normal,vDay);
        // Darken the irregular bedding planes a little more. Let the
        // exposure, not the face ID, carry the recessed silhouette.
        if(kind==6.)color*=.87;
      }else if(kind<12.5){
        float grit=.066*broad+.12*grainy+.09*speck;
        float wash=.51+.54*smoothstep(.04,.98,vDay)+.09*sun;
        color=(vColor+grit)*wash;
        if(kind==8. || kind==9.){
          vec2 uv=vec2(vPoint.z+.49*vPoint.x,vPoint.y);
          uv+=.029*vec2(grainy,broad)+.009*speck;
          float row=floor(uv.y*4.1);
          uv=vec2(uv.x*(1.48+.65*grain(vec2(row,7.)))+.4*row,uv.y*4.1);
          vec2 edge=abs(fract(uv)-.5);
          float joint=smoothstep(.429,.501,max(edge.x,edge.y));
          float stain=mottled(vec2(uv.x,.78*vPoint.y));
          float tile=grain(floor(uv));
          color=vec3(.734,.656,.547)+grit+.107*(tile-.5)-.135*joint+.115*(stain-.5);
          color*=wash*(kind==9.?.895:1.);
        }
        float waterline=smoothstep(.02,.39,vPoint.y+.065*grainy);
        color=mix(color*vec3(.53,.61,.47),color,waterline);
        if(kind==11. || kind==12.)color=mix(color,vec3(.81,.762,.674)*ambient+grit,.52);
      }else{
        float edge=pow(1.-abs(dot(soft,eye)),2.);
        float glow=pow(max(0.,dot(soft,normalize(eye+vec3(-.32,1.,.14)))),12.);
        color=vec3(1.,.714,.14)*(.60+.50*sun)+vec3(.49,.48,.41)*glow+.078*edge;
      }
      // A subdued screen-space hatch has no reflected counterpart.
      color+=.065*(hatch-.35)*(1.-.93*immersive)*(1.-mirrorPass);
      gl_FragColor=vec4(expose(color),1.);
    }`;

  // One display index is private to this scene. Cached data remains
  // untouched for a retry or a second consumer of the same decoded file.
  function overlay(mesh,ground,rock,data) {
    const {mask,replace}=mesh;
    const index=rock.geometry.index;
    const baseline=data.indices;
    const oldRange=ground.geometry.drawRange;
    if(ground.geometry.index.count!==5760*3 || index.count!==baseline.length ||
       oldRange.start!==0 || oldRange.count!==Infinity)throw Error('Unmatched rim');
    const sky=rock.geometry.attributes.daylight;
    const prior=sky.array.slice(95147,97096);
    index.array=baseline.slice();
    let active=false;
    return show=>{
      if(show===active)return;
      active=show;
      sky.array.set(show?mesh.ledge:prior,95147);
      sky.updateRange.offset=95147;
      sky.updateRange.count=prior.length;
      sky.needsUpdate=true;
      ground.geometry.setDrawRange(show?replace*3:0,Infinity);
      const ids=index.array;
      for(const id of mask) {
        const k=3*id;
        ids[k+1]=show ? baseline[k] : baseline[k+1];
        ids[k+2]=show ? baseline[k] : baseline[k+2];
      }
      index.updateRange.offset=mask[0]*3;
      index.updateRange.count=(mask[mask.length-1]-mask[0]+1)*3;
      index.needsUpdate=true;
    };
  }
  const api={ref,decode,fragment,overlay};
  if(typeof module!=='undefined')module.exports=api;
  else {
    root.SpringRim=api;
    root.dispatchEvent(new Event('spring-rim-ready'));
  }
})(globalThis);

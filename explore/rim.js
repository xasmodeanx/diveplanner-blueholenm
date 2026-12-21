// BH-019, BH-020, BH-025. One removable dry ring, with recorded
// masonry and a projecting ledge retained in the shared model.
(function(root){
  'use strict';
  const ref={size:933393,digest:'155bca15496488522d5b93a4213caf4f842ce547d728350f0a141211ed301bc8'};
  const base='3b0ea9aa3b4a59b165db343690f7c40f4544a03eb2a85362bdebb6e647c0c118';

  async function decode(bytes,model,data) {
    if(model.digest!==base || model.bankRevision!==2 || bytes.byteLength!==ref.size)throw Error('Wrong rim size or model');
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!==ref.digest)
      throw Error('Wrong rim revision');
    const {buffer,byteOffset:start}=bytes;
    const [magic,n,m,replace,count]=new Uint32Array(buffer,start,5);
    if(magic!==0x32524842 || n!==35868 || m!==51961 || replace!==5760 || count!==2105 ||
        20+4*count+17*n+6*m+3431!==bytes.length)throw Error('Invalid rim records');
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
    const ledge=new Uint8Array(buffer,offset+17*n+6*m,3431);
    return {positions,colors,indices,mask,replace,light,ledge};
  }

  // Trace both sides from the waterline along adjoining segments. Z can
  // reverse under the coping. A simple sort would seal the recesses.
  function sectionBorder(model,mesh,profile) {
    const points=model.section(mesh);
    const segments=[];
    for(let i=0;i<points.length;i+=6)
      segments.push([points.slice(i,i+3),points.slice(i+3,i+6)]);
    if(segments.length!==125)throw Error('Wrong rim section');
    function chain(point){
      const same=p=>Math.hypot(p[1]-point[1],p[2]-point[2])<=.000001;
      const path=[];
      while(segments.length){
        const k=segments.findIndex(([a,b])=>same(a)||same(b));
        if(k<0)break;
        const [a,b]=segments.splice(k,1)[0];
        point=same(a)?b:a;
        path.push(point);
      }
      return path;
    }
    const a=chain(profile[profile.length-1]),b=chain(profile[0]);
    if(a.length!==58 || b.length!==67 || segments.length)throw Error('Open rim section');
    return [...profile,...a,[model.cx,-28,a[a.length-1][2]],
      [model.cx,-28,b[b.length-1][2]],...b.reverse()];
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
      float broad=mottled(p*.84)-.5;
      float speck=grain(floor(p*121.))-.5;
      float grainy=mottled(p*17.+.37*broad)-.5;
      float hatch=smoothstep(.84,.965,cos(.48*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      vec3 color;
      #ifdef SPRING_GROUNDS
      if(grounds>.5 && kind==1. && vPoint.z>11.8){
        // The apron of the eastern slope meets the cliff return.
        // This shallow ramp catches earth and grass above the plaza.
        float rise=smoothstep(.39,.79,abs(n.y));
        color=mix(bankStone(normalize(mix(n,soft,.59)),vDay),drawGround(sun),rise);
      }else
      #endif
      if(kind<.5){
        // The sloping apron continues onto nearly vertical slivers
        // at the two returns. Blend by slope and exposure there.
        float level=smoothstep(.57,.97,abs(n.y))*smoothstep(.15,.73,vPoint.y);
        float turf=level*smoothstep(.41,.77,vDay);
        // Blend shallow shelves into the adjoining bank. A hard plane
        // normal here used to leave one bleached triangle in the grass.
      #ifdef SPRING_GROUNDS
        if(grounds>.5)turf=max(turf,smoothstep(.33,.77,abs(soft.y))*smoothstep(.45,1.4,vPoint.y));
      #endif
        color=mix(bankStone(normalize(mix(n,soft,.59)),vDay),drawGround(sun),turf);
      }else if(kind<6.5 || (kind==7. && vPoint.x>=center.x)){
        vec3 normal=normalize(mix(n,soft,.69));
        color=bankStone(normal,vDay);
        // Darken the irregular bedding planes a little more. Let the
        // exposure, not the face ID, carry the recessed silhouette.
        if(kind==6.)color*=.87;
      }else if(kind==13. || (kind>=24. && kind<=26.)){
        float edge=pow(1.-abs(dot(soft,eye)),3.);
        float glow=pow(max(0.,dot(soft,normalize(eye+vec3(-.32,1.,.14)))),22.);
        if(kind==13.)color=vec3(1.,.714,.14)*(.60+.50*sun);
        else{
          float h=reflect(-eye,soft).y;
          vec3 silver=mix(vec3(.31,.41,.444),vec3(.84,.938,1.),smoothstep(-.38,.52,h));
          float strip=pow(max(.0,1.-abs(h-.27)*2.),4.);
          color=silver*(.69+.33*vDay)+.12*strip+.038*grainy;
          if(kind==26.)color*=.74;
        }
        color+=vec3(.49,.48,.41)*glow+.092*edge;
      }else if(kind==14.){
        float damp=1.-smoothstep(.04,.32,vPoint.y+.049*broad);
        color=mix(drawGround(sun),vColor+.18*broad+.15*grainy+.11*speck,.57);
        color=mix(color,vec3(.277,.36,.161)+.12*grainy,damp);
      }else{
        float wash=.51+.54*smoothstep(.055,.95,vDay)+.064*sun;
        float grit=.077*broad+.093*grainy+.085*speck;
        float high=smoothstep(.02,.36,vPoint.y+.065*grainy);
        color=(vColor+grit)*wash*mix(vec3(.54,.63,.47),vec3(1.),high);
        if(kind==8. || kind==9. || (kind==7. && vPoint.x<center.x)){
          color=stoneWall(vDay,0.)*(kind==9.?.87:1.);
        }else if(kind==11. || kind==12. || kind==22. || kind==23. || kind==28.){
          float rim=smoothstep(.13,.46,vPoint.y+.037*grainy);
          float wet=1.-.15*(1.-rim);
          color=mix(color,vec3(.789,.773,.72)*wash*wet+grit,.55);
          if(kind==23.)color*=1.078;
          if(kind==28.){
            vec2 cell=fract((vPoint.xz+.003*grainy)*vec2(.57,.47));
            vec2 joint=min(cell,1.-cell);
            float width=clamp(fwidth(cell.x)+fwidth(cell.y),.006,.064);
            color*=.858+.142*smoothstep(.001,width,min(joint.x,joint.y));
      #ifdef SPRING_GROUNDS
            if(grounds>.5){
              float direct=max(0.,dot(n,bankSun()));
              color=plaza(direct);
              float contact=texture2D(shadeMap,(vPoint.xz+vec2(165.,136.))/256.).a;
              float bed=smoothstep(.21,.59,contact+.13*broad+.08*grainy);
              color=mix(color,vec3(.39,.31,.19)+.126*broad+.212*grainy+.13*speck,bed);
              color*=1.-.31*contact;
            }
      #endif
          }
        }else if(kind==16.)color*=.946;
        else if(kind==20. || kind==21.){
          // The low plinth continues beneath the observed masonry.
          color=mix(color,stoneWall(vDay,0.),kind==20.?1.:.24);
        }
      }
      #ifdef SPRING_GROUNDS
      if(grounds>.5 && (kind<1.5 || kind==14. || kind==28.)){
        float seam=smoothstep(extent-1.4,extent-.035,length(vPoint.xz-center));
        if(seam>0.)color=mix(color,apron(max(0.,dot(n,bankSun()))),seam);
      }
      #endif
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
    if(!rock.material.uniforms.rimLight)throw Error('Stale rim shader');
    const prior=sky.array.slice(93665,97096);
    const masked=baseline.slice();
    for(const id of mask)masked[3*id+1]=masked[3*id+2]=baseline[3*id];
    let active=false;
    function showLayer(show){
      if(show===active)return;
      active=show;
      sky.array.set(show?mesh.ledge:prior,93665);
      sky.updateRange.offset=93665;
      sky.updateRange.count=prior.length;
      sky.needsUpdate=true;
      rock.material.uniforms.rimLight.value=show?1:0;
      ground.geometry.setDrawRange(show?replace*3:0,Infinity);
      index.array=show?masked:baseline;
      index.updateRange.offset=mask[0]*3;
      index.updateRange.count=(mask[mask.length-1]-mask[0]+1)*3;
      index.needsUpdate=true;
    }
    return {masked,showLayer};
  }
  const api={ref,decode,fragment,overlay,sectionBorder};
  if(typeof module!=='undefined')module.exports=api;
  else {
    root.SpringRim=api;
    root.dispatchEvent(new Event('spring-rim-ready'));
  }
})(globalThis);

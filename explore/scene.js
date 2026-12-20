// BH-004, BH-011. The cut hides part of the existing scene without moving the camera.
(function (root) {
  'use strict';
  const vertex = `
    varying vec3 vPoint, vNormal, vColor;
    attribute vec4 pigment;
    varying float equipment;
    void main(){
      vPoint = position;
      vNormal = normal;
      vColor = pigment.rgb;
      equipment = pigment.w;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`;
  const rock = `
    varying vec3 vColor;
    varying float equipment;
    void main(){
      clipSite();
      if(vPoint.y>0. && length(vPoint.xz-center) > extent) discard;
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(cameraPosition - vPoint);
      if(dot(n,eye)<0.) n = -n;
      float light = max(0.,dot(n,normalize(vec3(.32,.84,.43))));
      float sky = clamp(.5+.5*n.y,.0,1.);
      vec3 color = sqrt(vColor);
      if(equipment > .5){
        // The estimated frames and floats are scale cues. Keep them out of the land contours.
        float edge = smoothstep(.04,.45,abs(dot(eye,n)));
        vec3 body = vColor * (.93+.31*light);
        color = mix(vec3(.025,.16,.21),body,edge);
      }else if(vPoint.y > -.065){
        // Dated land relief and rim observations. Contours follow real triangles.
        color *= vec3(1.27,1.13,.96) * (.49 + .24*sky + .47*light);
        color += .09*(grain(vPoint.xz*40.)-.5);
        float contour = abs(fract(vPoint.y+.5)-.5);
        float width = max(.006,fwidth(vPoint.y));
        color *= 1.-.34*(1.-smoothstep(.0,width,contour));
      }else{
        float shallow = clamp(1.+vPoint.y/30.,0.,1.);
        float rim = pow(1.-abs(dot(eye,n)),2.);
        color *= (.37+.28*sky+.73*light) * vec3(1.43,1.16,1.04);
        float caustic = .5+.5*cos(3.*vPoint.x+2.*vPoint.y+vPoint.z+sin(5.*vPoint.z));
        color += light*vec3(.10,.17,.12)*pow(caustic,5.)*shallow;
        color += vec3(.02,.13,.16)*rim + vec3(.01,.045,.07);
        color = mix(color, vec3(.005,.18,.29),.21*(1.-shallow));
      }
      gl_FragColor = vec4(color,1.);
    }`;
  const guide = `
    void main(){
      clipSite();
      vec3 n = normalize(vNormal);
      vec3 ray = normalize(cameraPosition-vPoint);
      float behind = smoothstep(-.14,.18,-dot(n,ray));
      float shine = 1.-abs(dot(n,ray));
      float line = smoothstep(.75,.96,cos(.57*(gl_FragCoord.x+gl_FragCoord.y)/pixelRatio));
      float t = max(0.,1.+vPoint.y/26.);
      float rayLight = .5+.5*sin(2.2*vPoint.z+.15*vPoint.y+.5*cos(vPoint.x*2.5));
      // Light the interpolated shape without implying additional observations.
      float fall = max(0.,dot(n,normalize(vec3(.4,.86,-.34))));
      float fill = .5 + .5*dot(n,normalize(vec3(.11,.22,.95)));
      vec3 color = mix(vec3(.015,.19,.32),vec3(.025,.72,.80),t);
      color *= .70+.36*fall+.24*fill;
      color += vec3(.03,.12,.14)*(rayLight*t + shine*.64);
      color += vec3(.075,.105,.10)*line;
      float shaft = .5 + .5*cos(vPoint.z*1.65 + .32*vPoint.y + .12*vPoint.x);
      color += vec3(.2,.21,.13)*pow(shaft,6.)*t*t;
      float alpha = (.73+.045*line+.09*shine)*(.07+.93*behind);
      gl_FragColor = vec4(color,alpha);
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
      gl_FragColor = vec4(color*(.84+.18*ticks)+.07*(grain(vPoint.xz*40.)-.5),1.);
    }`;
  const plate = `
    void main(){
      vec2 p = vPoint.zy;
      float down = clamp(-p.y/29.,0.,1.);
      float hatch = smoothstep(.8,.99,cos((gl_FragCoord.x+gl_FragCoord.y)/pixelRatio*.67));
      float fleck = grain(floor(30.*p))-.5;
      vec3 color = mix(vec3(.66,.44,.29),vec3(.23,.15,.137),down);
      color += (.075*fleck+.061*hatch);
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
      gl_FragColor = vec4(color,.13+.22*side+.20*crest);
    }`;

  function build(T, model, data, scene, pixelRatio) {
    const {cx,cz} = model;
    const cut = {value:1};
    function shader(body, transparent) {
      return new T.ShaderMaterial({
        uniforms:{cut, pixelRatio:{value:pixelRatio},center:{value:new T.Vector2(cx,cz)},extent:{value:model.extent}},
        side:T.DoubleSide, transparent, depthWrite:!transparent,
        extensions:{derivatives:true}, vertexShader:vertex,
        fragmentShader:`
          uniform float cut, pixelRatio, extent;
          uniform vec2 center;
          float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
          varying vec3 vPoint, vNormal;
          void clipSite(){if((vPoint.x-center.x)*cut > .0001) discard;}
        ` + body
      });
    }
    function geometry({positions,indices}) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(
        positions instanceof Float32Array ? positions : new Float32Array(positions),3));
      geo.setIndex(Array.isArray(indices) ? indices : new T.BufferAttribute(indices,1));
      geo.computeVertexNormals();
      return geo;
    }
    const geo = geometry(data);
    // A display-only fourth channel marks equipment without modifying the source colors.
    const pigment = data.colors.slice();
    for (let i=0; i<model.terrain; i++) pigment[i*4+3] = 0;
    geo.setAttribute('pigment',new T.BufferAttribute(pigment,4,true));
    const surface = new T.Mesh(geo,shader(rock,false));
    surface.material.polygonOffset = true;
    surface.material.polygonOffsetFactor = surface.material.polygonOffsetUnits = 1;
    surface.name = 'Blue Hole';
    scene.add(surface);

    function lines(points, color, opacity, kind=T.Line, extra={}) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      const obj = new kind(geo,new T.LineBasicMaterial({color,transparent:true,opacity,...extra}));
      obj.renderOrder = 4;
      scene.add(obj);
      return obj;
    }
    const guideData = model.guide(data.positions);
    const land = model.surround(data.positions,guideData.profile);
    const fill = new T.Mesh(geometry(land),shader(landGuide,false));
    fill.name = 'Lined ground estimate';
    scene.add(fill);
    const face = new T.Mesh(geometry({
      positions:land.border.flat(),
      indices:T.ShapeUtils.triangulateShape(land.border.map(([,y,z]) => new T.Vector2(z,y)),[]).flat()
    }),shader(plate,false));
    // Draw behind all real observations, even those projecting beyond the estimate.
    face.renderOrder = -5;
    face.material.depthWrite = false;
    const sketch = new T.Mesh(geometry(guideData),shader(guide,true));
    sketch.name = 'Estimated outline';
    sketch.renderOrder = 1;
    scene.add(sketch);
    const outline = model.rim.map(([x,z]) => new T.Vector2(x,z));
    const polygon = {
      positions:model.rim.flatMap(([x,z]) => [x,0,z]),
      indices:T.ShapeUtils.triangulateShape(outline,[]).flat()
    };
    const pool = new T.Mesh(geometry(polygon),shader(water,true));
    pool.renderOrder = 2;
    scene.add(pool);
    const edge = lines(polygon.positions,0xbafff1,.92,T.LineLoop);
    // One small screen-space stroke around each GLB frame axis. Depth-test the
    // stroke against the scene and clip at the same plane, including at high zoom.
    // One screen pixel still shows a frame whose pipe is narrower than a pixel.
    const hardware = model.equipment(data.positions);
    const ties = lines(hardware.ties,0xd4fffb,.6,T.LineSegments);
    ties.name = 'Estimated float connections';
    function outlineFrames(points) {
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
        side:T.DoubleSide, transparent:true, depthWrite:false, uniforms:{cut,plane:{value:cx},viewport:{value:viewport}},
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
          uniform float plane,cut;
          varying float across,coordinate;
          void main(){
            if((coordinate-plane)*cut>.0001) discard;
            float w=abs(across);
            vec3 ink=mix(vec3(.92,1.,.99),vec3(.015,.17,.23),smoothstep(.32,.59,w));
            gl_FragColor=vec4(ink,1.-smoothstep(.63,1.,w));
          }`
      });
      const obj=new T.Mesh(g,material);
      obj.name='Training frame outlines';
      obj.renderOrder=4;
      obj.onBeforeRender=renderer=>viewport.set(renderer.domElement.clientWidth,renderer.domElement.clientHeight);
      scene.add(obj);
    }
    outlineFrames(hardware.rims);
    const plane = new T.Plane(new T.Vector3(-1,0,0),cx);
    const marks = new T.Group();
    const highlight = lines(model.section(data,model.extent),0xffc763,1,T.LineSegments,{depthTest:true});
    highlight.renderOrder = 6;
    const path = guideData.profile;
    const key = lines([cx,0,path[0][2],cx,0,path[path.length-1][2]],0xaafff6,1);
    const trace = new T.Line(new T.BufferGeometry().setFromPoints(path.map(p => new T.Vector3(...p))),
      new T.LineDashedMaterial({color:0xb9fff9,transparent:true,opacity:.88,dashSize:.34,gapSize:.26}));
    trace.computeLineDistances();
    trace.renderOrder = 5;
    marks.add(face,highlight,trace,key);
    scene.add(marks);

    return function section(active,illustrate = true) {
      for (const part of [sketch,fill,face,trace]) part.visible = illustrate;
      cut.value = active ? 1 : 0;
      for (const line of [edge,ties]) {
        line.material.clippingPlanes = active ? [plane] : [];
        line.material.needsUpdate = true;
      }
      marks.visible = active;
    };
  }
  root.buildBasin = build;
})(globalThis);

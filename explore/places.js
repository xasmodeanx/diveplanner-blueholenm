// BH-009, BH-012, BH-018–022. Common field guide and camera targets.
// Use the same measured points and the same drawing in either presentation.
globalThis.SpringPlaces = (() => {
  'use strict';
  const spots = {
    entry:['Stair landing','At the foot of the stairs','Footprints','Bubbles',
      'At the bottom step we can turn either way. We stand about waist-deep on the concrete to finish gearing up and check each other. Look over the edge. See how much of the wall shows above the rock? The stripes mark an estimate.'],
    ledge:['The V','A point of rock below the stairs','Mountain','Wink',
      'Look below the landing. A diver put the top of this ledge at about 12 ft (3.7 m). The pin marks the lower tip we traced on video. Turn the view sideways to see how far the rock sticks out and where the wall curves back underneath.'],
    east:['East entry','Concrete above the water','Footprints','Bubbles',
      'See the gap in the stone wall? We used the concrete slab there for giant strides and back rolls. It’s separate from the stairs. The stripes mark an estimate from the two dives. Ask on site which entries are open today.'],
    lip:['The overhang','Where the rim projects over the water','Mountain','Wink',
      'The edge sticks out like a porch roof. In the footage, the rock near the water sits about three metres farther back. The stripes underneath show our best guess. We still can’t see how far down that recess goes.'],
    red:['Red frame','Training platform · 20 ft / 6.1 m','Anchor','Bubbles',
      'Follow the fine lines down from the red floats. The shallower platform hangs about 20 feet (6.1 m) down in fresh water. Turn on Cutaway to see where the cut crosses its square frame.'],
    white:['White frame','Training platform · 25 ft / 7.6 m','Anchor','Wink',
      'This one hangs about 25 feet (7.6 m) down in fresh water. The cut hides it. We estimated the outline and lines from video.'],
    line:['Descent line','One red buoy · three bars','Anchor','Wink',
      'The three short bars swung. We drew the line taut above the bend.'],
    slab:['Rock by the line','Look down at the bend','Layers','Bubbles',
      'See the bend? We couldn’t see how the rope was fastened.'],
    lid:['Round lid','A separate line near the floor','Focus','Bubbles',
      'A different line rises from this pale lid. See the little loop? Higher up, we lose sight of the line.'],
    shelf:['Rock shelf','Two dives, one ledge','Layers','Wink',
      'See how the rock projects into the water? We matched the edges in several views. Look underneath for the shadow where the wall falls away.'],
    wall:['Far wall','Rock layers across the spring','Layers','Bubbles',
      'See the bands of rock across the water? While we swam along one wall, the camera could see this one behind us. We matched the layers from different places. The stripes fill gaps. Cutaway hides this whole face.'],
    floor:['The floor','Deep rock in cutaway','ArrowDownToLine','Bubbles',
      'You’re looking at some of the deepest rock we could reconstruct. The grate is nearby. Choose Grate to see it. The cave is closed to entry.'],
    grate:['Grate','Cave closed to entry','TriangleAlert','Wink',
      'See those bars? The grate marks the reported deepest point. Its position is approximate. We couldn’t identify the tilted piece. The cave is closed to entry.'],
  };
  const names=Object.keys(spots);
  function positions(world) {
    const {model:m, data, end}=world;
    const [red,white]=SpringAtlas.centers();
    return {entry:m.landingFocus, ledge:m.vPoint(data.positions), east:m.eastFocus,
      lip:m.lipPoint(data.positions),red,white,line:m.descent().buoy,slab:m.slabPoint(data.positions),lid:m.fixture().mark,
      shelf:[7.6,-7.4,-7.7],
      wall:m.wallPoint(data.positions),floor:end,grate:m.gratePoint(data.positions)};
  }
  function visit(world,key) {
    world.resetMeasure();
    if(key==='floor') {
      world.section(true);
      world.side();
      world.travel(1,true);
    } else {
      if (['lip','red','white','east','line','slab','lid','wall'].includes(key)) world.section(false);
      world.center(positions(world)[key],key);
    }
  }

  // Position labels around their real anchors. Keep the active stop
  // first and skip a label if neither placement fits the visible area.
  function arrange(world,pins,state,{enabled,fill,metric,top,bottom,margin=6,active=-1}) {
    const {width,height,project,cut,plan}=state;
    const coords=positions(world), occupied=state.reserved ? state.reserved.slice() : [];
    // Leave room for the dot and stem as well as the caption. On the
    // cut face several different landmarks can be only a few pixels apart.
    // Let the labels sit outside the opening section. On wide screens
    // the free space is at the sides, on tall screens above and below.
    const face=names[active];
    const wall=!cut && ['wall','slab','lid'].includes(face);
    const close=plan==='landmark' && names[active]==='grate';
    const buoy=!cut && names[active]==='line';
    const section=cut && plan==='side' && active===-1;
    const overhead=!cut && plan==='above' && active===-1;
    const tall=height>width*.94;
    const sideX=tall?0:Math.max(0,(width-height*.92)/2-margin);
    const order=['red','white','entry','east','ledge','lip','grate','shelf','wall','floor','line','slab','lid'].map(key=>names.indexOf(key));
    const intersects=(a,b)=>a.x<b.x+b.w+3 && a.x+a.w+3>b.x && a.y<b.y+b.h+4 && a.y+a.h+4>b.y;
    const free=a=>!occupied.some(b=>intersects(a,b));
    if(active>=0 && active<pins.length) order.unshift(...order.splice(order.indexOf(active),1));
    for (const i of order) {
      const key=names[i], pin=pins[i], [x,y,z]=coords[key];
      const p=project(new world.T.Vector3(x,y,z));
      const frame=key==='red'||key==='white';
      let text=key==='ledge'?'V tip':spots[key][0];
      if (key==='grate') {
        text=section?'Show grate':'Grate · No entry';
        pin.classList.toggle('locator',section);
        pin.setAttribute('aria-label',text+'. Cave closed to entry.');
      }
      if (frame && width>=315) {
        const depth=metric ? (-y).toFixed(1)+' m' : Math.round(-y/.3048)+' ft';
        text=(key==='red'?'Red':'White')+' · ≈'+depth;
      }
      if (pin.lastChild.textContent!==text) pin.lastChild.textContent=text;
      pin.hidden= !enabled || !p.visible || (buoy && key!=='line') || (close && key!=='grate') ||
        (['wall','slab','lid'].includes(key) ? !wall || key!==face || world.wallBehind?.(key) : wall) ||
        (key==='grate' && (overhead || (!section && world.grateBehind?.()))) || (cut && x>world.model.cx+.001) ||
        (key==='floor' && (!cut || world.floorBehind?.())) || (!fill && ['entry','east','lip'].includes(key)) ||
        p.y<top+10 || p.y>height-bottom-8 || p.x<margin+6 || p.x>width-margin-6;
      if(pin.hidden) continue;
      const w=pin.offsetWidth,h=pin.offsetHeight;
      pin.classList.remove('leader');
      if(section || overhead || close || buoy || wall) {
        const row=['east','entry','shelf'].indexOf(key);
        const low=['grate','red'].indexOf(key);
        if(section && row<0 && low<0) {pin.hidden=true;continue;}
        const usable=height-top-bottom;
        const nx=row>=0?(row+.5)/3:low===0?.23:.63;
        let tx=tall?Math.max(margin,Math.min(width-margin-w,width*nx-w/2))
          :row===0||low>=0?margin+Math.max(0,sideX-w)*.5:width-w-margin-Math.max(0,sideX-w)*.5;
        let ty=tall ? row>=0?top+Math.max(0,(usable-width*.72)*.23-h*.5)
                                  :height-bottom-h-Math.max(0,(usable-width*.72)*.16-h*.5)
          :top+(usable-h)*(row===0?.01:row===1?.10:row===2?.60:low===0?.93:.64);
        if(overhead) {
          // Fixed above pose. Separate the leaders by side and vertical
          // order so both squares remain legible even on a short screen.
          const left=['white','line','shelf','ledge','entry'].indexOf(key);
          const right=['lip','red','east'].indexOf(key);
          const side=tall?margin:Math.max(margin+(left>=0 && margin>80?25:0),(width-height*.92)*.5-w);
          tx=left>=0?side:width-w-side;
          ty=top+(usable-h)*(left>=0?[.08,.31,.52,.74,.99][left]:[.10,.46,.84][right]);
          if(tall && key==='white') tx=width*.40-w/2;
          if(tall && key==='entry') tx=height<385?margin+8:width*.41-w/2;
          if(tall && key==='east') ty=height-bottom-h;
          if(tall && key==='ledge') ty=top+(usable-h)*.78;
        }
        if(close || buoy || wall) {
          const right=width-margin-w;
          tx=Math.min(right,Math.max(margin,p.x+Math.min(100,width*.19)));
          ty=Math.max(top,Math.min(height-bottom-h,p.y-h-(close||wall?Math.min(128,height*.22):53)));
          if (buoy || (!tall && height<365)) ty=Math.min(height-bottom-h,Math.max(top,p.y+13));
        }
        if (section && tall && low===0 && ty < p.y+11) {
          tx=margin;
          ty=p.y-h-28;
        }
        const box={x:tx,y:ty,w,h};
        if(!free(box) || (wall && !free({x:p.x-5,y:p.y-5,w:10,h:10}))) {pin.hidden=true;continue;}
        const sx=tall && section?w/2:Math.min(w,Math.max(0,p.x-tx));
        const sy=tall && section?ty<p.y?h:0:Math.min(h,Math.max(0,p.y-ty));
        const dx=p.x-tx-sx, dy=p.y-ty-sy;
        if(Math.hypot(dx,dy)<9) {pin.hidden=true;continue;}
        pin.classList.remove('below');
        pin.classList.add('leader');
        pin.style.left=tx+'px';pin.style.top=ty+'px';
        pin.style.setProperty('--sx',sx+'px');pin.style.setProperty('--sy',sy+'px');
        pin.style.setProperty('--px',(p.x-tx)+'px');pin.style.setProperty('--py',(p.y-ty)+'px');
        pin.style.setProperty('--length',Math.max(0,Math.hypot(dx,dy)-(key==='line'?8:0))+'px');
        pin.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
        occupied.push(box);
        continue;
      }
      let label, stem;
      // Leave the outline of the projecting rock visible above its dot.
      const below=(!cut && key==='east') || (plan==='landmark' && key==='ledge' && face===key);
      const direction=below?[1,-1]:[-1,1];
      for(const sign of direction) {
        const y0=sign<0?p.y-h-17:p.y+17;
        if (y0<top || y0+h>height-bottom) continue;
        stem={x:p.x-6,y:sign<0?p.y-17:p.y-6,w:12,h:23};
        if(!free(stem)) continue;
        for(const fraction of [.5,.18,.82]) {
          const left=Math.max(margin,Math.min(width-margin-w,p.x-w*fraction));
          const box={x:left,y:y0,w,h};
          if(free(box)) {label=box;break;}
        }
        if(label) break;
      }
      if(!label) {pin.hidden=true;continue;}
      const {x:left,y:y0}=label;
      occupied.push(label,stem);
      pin.classList.toggle('below',y0>p.y);
      pin.style.left=left+'px';pin.style.top=y0+'px';
      pin.style.setProperty('--anchor',(p.x-left)+'px');
    }
  }
  return {spots,names,visit,arrange};
})();

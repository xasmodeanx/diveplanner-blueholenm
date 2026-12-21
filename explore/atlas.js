// BH-014, BH-017. Project the same rim, frames and rock into small printed maps.
// The north vector uses the historical fit. All coordinates are in display metres.
globalThis.SpringAtlas = (() => {
  'use strict';
  let data, frames;
  const n = [.98811789, -.15369789];
  function bind(source) {
    data = source;
    const {rims} = BlueHole.equipment(data.positions);
    frames = [0,24].map(start => [0,6,12,18].map(i => rims.slice(start+i,start+i+3)));
    document.dispatchEvent(new Event('spring-relief'));
  }
  function centers() {
    return frames?.map(corners => [0,1,2].map(k => corners.reduce((sum,p) => sum+p[k]/4,0))) || [];
  }
  function project(canvas, x, z) {
    const k = Math.min(canvas.width / 29, canvas.height / 27);
    const u = x - BlueHole.cx, v = z - BlueHole.cz;
    return [canvas.width*.5 + k*(v*n[0]-u*n[1]), canvas.height*.5 - k*(u*n[0]+v*n[1])];
  }
  function mark(canvas, point, color = '#ffe49d') {
    const c = canvas.getContext('2d'), [u,v] = project(canvas,point.x,point.z);
    c.fillStyle = color;
    c.lineWidth = 3;
    c.strokeStyle = '#061e36';
    c.beginPath();
    c.arc(u,v,8,0,2*Math.PI);
    c.fill();
    c.stroke();
  }
  function draw(canvas, {route, guest} = {}) {
    if (!globalThis.BlueHole) return;
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    const at = (x,z) => project(canvas,x,z);
    function path(points, close = false) {
      c.beginPath();
      for (const [x,z] of points) c.lineTo(...at(x,z));
      if (close) c.closePath();
    }
    c.fillStyle = '#a88258';
    c.fillRect(0,0,w,h);
    if (data) {
      const {positions:p} = data;
      for (let i = BlueHole.land*3; i < BlueHole.original*3; i+=3) {
        const [u,v] = at(p[i],p[i+2]);
        c.fillStyle = 'hsla(' + (37+6*p[i+1]) + ',34%,' + (44+5*p[i+1]) + '%,.23)';
        c.fillRect(u-9,v-9,18,18);
      }
    }
    c.save();
    path(BlueHole.rim,true);
    const sea=c.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.53);
    sea.addColorStop(0,'#043254'); sea.addColorStop(.68,'#076384'); sea.addColorStop(1,'#4dded8');
    c.fillStyle = sea;
    c.fill(); c.strokeStyle='#e2ffff'; c.lineWidth=2; c.stroke();
    c.clip();
    if (data) {
      const p = data.positions;
      c.fillStyle='rgba(180,242,238,.08)';
      for(let i=0;i<BlueHole.terrain;i+=5) {
        if (!BlueHole.underwater(i)) continue;
        const [u,v]=at(p[3*i],p[3*i+2]);
        c.fillRect(u,v,1.8,1.8);
      }
      for (const [i, corners] of frames.entries()) {
        path(corners.map(([x,,z])=>[x,z]),true);
        c.lineWidth = 3;
        c.strokeStyle = '#d5ffff';
        c.stroke();
        for (const [x,,z] of corners) {
          c.beginPath(); c.arc(...at(x,z),4.5,0,2*Math.PI);
          c.fillStyle=i?'#ffffff':'#ff6045'; c.fill();
        }
      }
    }
    if(route) {
      path(route.map(p=>[p.x,p.z]));
      c.strokeStyle='#ffebac'; c.lineWidth=3; c.setLineDash([5,5]); c.stroke();
    }
    c.restore();
    if (guest) mark(canvas,guest);
    c.font='bold 19px system-ui'; c.textBaseline='middle'; c.textAlign='center';
    function tag(x,y,text) {
      const width = c.measureText(text).width+22;
      c.fillStyle='#06243de6'; c.beginPath(); c.roundRect(x-width/2,y-16,width,32,14); c.fill();
      c.fillStyle='#ecffff'; c.fillText(text,x,y);
    }
    tag(53,26,'↑ N ≈');
    function flag(point,x,y,text){
      const [u,v]=at(point[0],point[2]);
      c.lineWidth=3;c.strokeStyle='#f3fffc';
      c.beginPath(); c.moveTo(u,v); c.lineTo(x,y); c.stroke();
      c.beginPath(); c.arc(u,v,3.5,0,Math.PI*2);
      c.fillStyle='#f3ffff';c.fill();
      tag(x,y,text);
    }
    flag(BlueHole.landingFocus,113,h-38,'Stair landing');
    flag(BlueHole.eastFocus,w-101,h-99,'East entry');
    if(data) flag(BlueHole.vPoint(data.positions),w-77,h-43,'The V');
    flag([BlueHole.cx+10.5,0,BlueHole.cz+5.3],w-95,34,'Overhang');
    if(frames){
      const [red,white]=centers();
      flag(red,w-91,h*.63,'Red floats');
      flag(white,91,h*.35,'White floats');
      const line=BlueHole.descent().buoy;
      flag(line,99,h*.56,'Single buoy');
      mark(canvas,{x:line[0],z:line[2]},'#ff5a3f');
    }
  }
  function plan(host) {
    if (!globalThis.BlueHole) return;
    const canvas=document.createElement('canvas');
    canvas.width=760; canvas.height=454;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','Top view of Blue Hole, from the steps at the bottom of the drawing to the opposite rim.');
    const caption=document.createElement('p');
    caption.className='fine';
    host.append(canvas,caption);
    function paint() {
      draw(canvas);
      caption.textContent = (data ? 'Red and white dots mark the two groups of floats. ' : '') +
        'Estimated positions and north. Use the guide on site for navigation.';
    }
    paint();
    return paint;
  }
  return {draw,mark,plan,bind,centers,north:n};
})();

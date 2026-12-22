// Historical size comparison only. BH-005 stays open until site geometry is registered.
// NMED June 1999 survey, printed dimensions in feet. Circles are graphic guides.
function sizeStudy(T) {
  const group = new T.Group();
  const unit = 1 / 65;
  const half = 81 / 2;
  /** Build unlit lines in diagram coordinates from two or more feet-based points. */
  function path(points, color, dash = false) {
    const geo = new T.BufferGeometry().setFromPoints(points.map(p => new T.Vector3(...p).multiplyScalar(unit)));
    const material = dash
      ? new T.LineDashedMaterial({color, dashSize:.033, gapSize:.035, transparent:true, opacity:.63})
      : new T.LineBasicMaterial({color});
    const edge = new T.Line(geo, material);
    if (dash) edge.computeLineDistances();
    group.add(edge);
  }
  function ring(radius, y, color) {
    const rim = new T.Mesh(new T.TorusGeometry(radius*unit, .009, 8, 128),
      new T.MeshBasicMaterial({color}));
    rim.rotation.x = Math.PI/2;
    rim.position.y = y*unit;
    group.add(rim);
    const fill = new T.Mesh(new T.CircleGeometry(radius*unit, 128),
      new T.MeshBasicMaterial({color, transparent:true, opacity:.13, depthWrite:false, side:T.DoubleSide}));
    fill.rotation.x = Math.PI/2;
    fill.position.y = y*unit;
    group.add(fill);
    path([[-radius,y,0],[radius,y,0]],color);
    for(let i=0;i<48;i++) {
      const a=i*Math.PI/24;
      path([radius,radius-(i%4===0?4:1.6)].map(r=>[r*Math.cos(a),y,r*Math.sin(a)]),color);
    }
  }
  ring(40, half, 0x82ffee);
  ring(65, -half, 0xffce80);
  path([[0,-half,0],[0,half,0]],0xffffff,true);
  for(let y=0;y<81;y+=10) path([[-1.4,half-y,0],[1.4,half-y,0]],0xffffff);
  return group;
}

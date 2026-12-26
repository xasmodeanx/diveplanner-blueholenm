// BH-005, BH-011. One right-handed frame. All positions and controls use metres.
(function (root) {
  'use strict';
  const digest = '3b0ea9aa3b4a59b165db343690f7c40f4544a03eb2a85362bdebb6e647c0c118';
  // BH-024. The connected drawing is paired with this guide and terrain.
  const joins = {size:1580454,digest:'203e2139de8dc312961413338a93771fba49586322840b0201c9de3198313ed3'};
  const size = 8439604, vertices = 238977, faces = 384562;
  const wallStart = 179761, reverseStart = 194097, wallEnd = 197451;
  const slabEnd = 200506, sweepEnd = 208914, morningEnd = 214225;
  const screeEnd = 226188, bedEnd = 229077;
  const motionEnd = 231363, strataTurn = 231764;
  const strataEnd = 232122, crownTurn = 232379;
  const crownEnd = 232564, entryTurn = 236555;
  const terrain = 238094, terrainFaces = 382876;
  // The GLB puts the steps, dry rock and land between the two wet surveys.
  const dryStart = 150082, dryEnd = 162175;
  const land = 97118, original = 100422;
  const underwater = i => i < 93665 || (i >= original && i < terrain);
  // BH-005. Keep the raw survey intact and its triangle numbers stable.
  // The old cap falls inside the fitted round fixture or its 7 cm rim allowance.
  // Foreground faces separately contradicted by repeated views of the lid,
  // loop or identifiable rock behind them are listed below.
  // A 2016 ground triangle protrudes through the flight. Withdraw
  // its three-face fan at 98390. Two triangles across the pool also
  // intersect the recorded outcrop. Keep all five in the source.
  const oldGround=[156007,156916,156917,157634,157635];
  const cap = [
    9422,9423,9428,9431,9432,9433,16126,16127,16128,16129,16130,16131,
    16132,16133,16141,16142,16143,16205,16207,16208,16209,23618,23619,23620,
    23621,23622,23623,23624,23625,23626,23627,23628,23629,23649,23650,23651,
    23652,23654,23729,23730,23731,23732,23733,23734,23735,23740,23741,23742,
    30288,30289,30290,30291,30292,30293,30294,30295,30296,30299,30303,30304,
    30305,30306,30308,30309,30310,30311,30393,30394,30397,30398,30401,30402,
    30403,30415,30416,30417,35395,35396,35397,35398,35399,35408,35409,35413
  ];
  const foreground = [
    121989,122080,122081,122213,122566,122567,122568,122569,122729,
    122730,122731,122929,122969,122996,122997,122998,122999,123026,
    123248,123249,123250,123251,123252,123253,123488,124745,125157,
    125158,125159,125723,125726,126118,126554,126555,126556,126637,
    126638,126701,126702,126760,127326,127327,127442,127443,127444,
    127445,127644
  ];
  // Points no retained face uses. Checked against the actual indices at build time.
  // BH-005. Inclusive runs of redundant or isolated returns identified
  // after tying the earlier shelf and shoulder into the later dive.
  function expand(runs) {
    return runs.flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i));
  }
  const overlap = expand([
    [241248,241318],[241320,241321],[241325,241326],[241332,241332],[241339,241339],[241353,241393],
    [241437,241437],[241443,241443],[241445,241446],[241574,241638],[241640,241640],[241643,241644],
    [241648,241649],[241675,241713],[241756,241756],[241767,241769],[241836,241836],[241841,241843],
    [241847,241848],[241853,241853],[241860,241860],[241868,241868],[241891,241892],[241933,241933],
    [241938,242084],[242087,242087],[242089,242089],[242115,242169],[242253,242261],[242333,242333],
    [242337,242339],[242343,242343],[242347,242347],[242354,242354],[242362,242363],[242384,242386],
    [242426,242427],[242430,242573],[242575,242575],[242605,242654],[242737,242744],[242814,242814],
    [242817,242817],[242896,242896],[242899,242899],[242940,242941],[242975,242975],[242981,242982]
  ]);
  const retired = expand([
    [151862,151863],[151885,151888],[151905,151908],[151929,151930],[151949,151950],[151970,151971],
    [152000,152001],[152029,152031],[152092,152093],[152110,152112],[152115,152117],[152122,152386],
    [152388,152394],[152398,152399],[152406,152408],[152417,152418],[152432,152432],[152489,152493],
    [152498,152619],[152779,152779],[152809,152810],[152812,152821],[152970,152970],[152976,152976],
    [152982,152982],[152986,152987]
  ]);
  const unused = new Set([
    ...retired,
    6166,6167,6256,6257,6258,6259,6261,6262,6343,6344,6345,6346,
    6347,6348,6426,6427,6428,6429,6430,6431,6507,6508,6509,6510,
    6511,6512,6513,6589,6590,6591,6592,6593,6594,6595,6676,6677,
    6678,6679,6680,6681,6772,6773,6774,6775,6776,78651,78674,78676,
    78677,78678,78697,78700,78729,78743,78744,78750,78751,78753,78754,78758,
    78759,78760,78761,78764,78765,78766,79961,79962,79986,79987,79996,79997,
    80012,80021,80041,80045,80052,80071,80074
  ]);
  const observed = i => underwater(i) && !unused.has(i);
  // A quarter turn about Y for the central cut. Preserve every length and handedness.
  const plan = (x,z) => [z,-x];

  // A pinned, local GLB profile. Accept no external resources, transforms or alternate scenes.
  async function source(buffer) {
    if (buffer.byteLength !== size) throw Error('Wrong model length');
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
    if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') !== digest)
      throw Error('Wrong model revision');
    const view = new DataView(buffer);
    const header = view.getUint32(12, true);
    const start = 28 + header;
    const indices = new Uint32Array(buffer, start, faces * 3);
    const positions = new Float32Array(buffer, start + indices.byteLength, vertices * 3);
    const colors = new Uint8Array(buffer, start + indices.byteLength + positions.byteLength);
    if (view.getUint32(0,true) !== 0x46546c67 || view.getUint32(4,true) !== 2 ||
        start !== 1228 || colors.length !== vertices * 4 ||
        indices.some(i => i >= vertices) || !positions.every(v => Number.isFinite(v) && Math.abs(v) < 40))
      throw Error('Invalid geometry');
    // Rotate a copy. Leave the checked GLB available for independent verification.
    const oriented = positions.slice();
    for (let i=0; i<positions.length; i+=3) {
      oriented[i] = positions[i+2];
      oriented[i+2] = -positions[i];
    }
    return {indices, positions:oriented, colors};
  }

  async function decode(buffer) {
    const raw = await source(buffer);
    // Collapse the omitted faces only in the display index. They have no area,
    // cannot win a pick, and contribute nothing to neighbouring normals.
    const indices = raw.indices.slice();
    for (const face of [...cap,...foreground,...overlap,...oldGround]) {
      const j=3*face;
      indices[j+1]=indices[j+2]=indices[j];
    }
    return {...raw,indices};
  }

  // Approximate plan trace of the old opening, supplemented by 2026 entry controls.
  // Pairs are grid East, North offsets from (529840,3866490) except at the steps.
  const trace = [
    [6,3],[6.8,5.1],[6.5,7.2],[6.1,9.5],[6.3,12.5],[3.2,13],[1,12.9],[.6,14.6],
    [-.8,16],[-3,15.8],[-5,15.7],[-7,15.6],[-9.5,15.5],[-11.5,14],[-13.2,12.3],
    [-15,10.9],[-16.2,9.2],[-16.6,7],[-17.6,4.6],[-18,2.5],[-17.9,.6],[-17.6,-1.6],
    [-16.6,-3.5],[-15,-5.4],[-13.3,-7.1],[-11,-7.4],[-.3,-8.97],[1.2,-8.5],
    [2.7,-6.2],[3,-3.5],[3.8,-2],[4,.1],[5,1.2]
  ];
  const a = .98811789, b = .15369789;
  const opening = trace.map(([east,north]) => [
    -a * (east + 3.67) + b * (north + 7.99),
     b * (east + 3.67) + a * (north + 7.99)
  ]);
  opening.splice(26,0,[5.78,0],[2.4,0],[1.8,0],[1.14,-1.8],[-.25,-1.8],[-.25,0]);
  const reference = opening.map(([x,z]) => plan(x,z));
  // Area centroid in the horizontal plane. Keep it fixed through orbit, section and resize.
  function centroid(points) {
    let area = 0, u = 0, v = 0;
    points.forEach(([x,z],i) => {
      const [s,t] = points[(i + 1) % points.length];
      const w = x * t - s * z;
      area += w;
      u += (x + s) * w;
      v += (z + t) * w;
    });
    return [u / (3 * area), v / (3 * area)];
  }
  const [cx,cz] = centroid(reference);

  // Keep the section and coverage origin on the documented reference
  // opening. Use the 2026 masonry to refine only the east bank drawing.
  // Rows are display X,Z,cap Y,back X,Z. There are nine cap sightings,
  // ten lower stone/rock sightings and one weak tie beside the entry.
  // The base, thickness and join behind the projecting slab are inferred.
  const bank = [
    [0,.25,1.16,-.54,.25],
    [.16,3.15,1.21,-.43,3.32],
    [.73,4.14,1.20,.21,4.41],
    [1.10,5.07,1.20,.57,5.38],
    [1.67,5.78,1.23,1.20,6.17],
    [2.16,6.36,1.26,1.73,6.80],
    [2.55,6.73,1.26,2.18,7.21],
    [3.08,7.10,1.25,2.83,7.64],
    [4.10,7.17,1.23,4.16,7.76],
    [4.60,6.84,1.21,4.73,7.39],
    [5.18,6.23,1.22,4.88,7.11]
  ];
  const seedRim=reference.slice(0,31).concat(bank.map(([x,z])=>[x,z]),
    [[6.28,6.61],[7.12,6.75]],reference.slice(37));

  // The stair reference is a half flight ending at a center rail.
  // Extend the recess on the drawing alone. Keep the reference centroid.
  const rim=seedRim.slice();
  rim[28]=[0,-2.358];
  rim[29]=[-2.142,-2.045];
  rim[30]=[-1.864,.25];

  // BH-011. The rock above the water juts over the opening. Keep
  // the historical lip outline separate from the wet edge under it.
  // Illustrated radii begin at 3.75°, advancing by 3.75° per row.
  // Measurements constrain the nose and setback. Intervening slopes
  // and clearance behind the recorded triangles are drawn.
  const levels=[0,.60,1.20,1.50,1.80,2.35,2.60,3.05,3.70,4.38];
  const dryRadii=[
    [12.50,12.7,13.05,13.3,13.45,13.8,14,14.4,15.2,15.9],
    [14.55,14.68,14.75,14.72,14.70,14.75,14.95,15.04,15.24,15.4],
    [14.52,14.55,14.33,14.26,14.41,14.76,14.67,14.91,15.02,15.1],
    [13.23,13.12,13.14,13.21,13.36,13.65,13.53,14.06,14.15,14.6],
    [13.15,12.98,12.65,12.52,12.59,12.68,12.83,13.77,13.99,14.5],
    [14.45,14.28,13.28,12.33,12.14,12.22,12.35,12.92,13.54,14.5],
    [14.83,14.69,14.06,13.03,11.95,12.13,12.28,12.65,13.8,14.5],
    [14.97,14.84,14.41,13.51,12.54,12.37,12.42,12.78,13.8,14.65],
    [15.20,15,14.67,14.21,13.45,13.04,13.15,13.4,14.1,14.78],
    [14.44,14.15,13.93,13.70,13.65,13.50,13.73,14.1,14.44,15.1],
    [14.11,14.20,14.30,14.38,14.44,14.65,14.80,15.1,15.4,15.7]
  ];
  const edgeAt=dryRadii.map(([r],i)=>{
    const a=Math.PI*(1+i)/48;
    return [cx+r*Math.cos(a),cz+r*Math.sin(a)];
  });
  const waterline=rim.slice(0,5).concat(edgeAt.slice().reverse(),rim.slice(9));
  const lipPoint=p=>Array.from(p.slice(3*95881,3*95882));

  // Intersect only actual triangle edges. Do not close gaps or bridge adjacent observations.
  function section({positions:p,indices:f}, radius = Infinity) {
    const lines = [];
    // Equipment is clipped with the scene. Gold is reserved for the terrain.
    for (let i = 0; i < Math.min(f.length,3 * terrainFaces); i += 3) {
      if (f[i]===f[i+1]) continue;
      const from = lines.length;
      let u = f[i + 2] * 3;
      for (let j = i; j < i + 3; j++) {
        const v = f[j] * 3;
        if ((p[u] < cx) !== (p[v] < cx)) {
          const w = (cx - p[u]) / (p[v] - p[u]);
          lines.push(cx, p[u + 1] + w * (p[v + 1] - p[u + 1]),
            p[u + 2] + w * (p[v + 2] - p[u + 2]));
        }
        u = v;
      }
      if (lines.length !== from && f[i] >= land && f[i] < original) {
        const a = lines[from+2], b = lines[from+5];
        const low = cz-radius, high = cz+radius;
        if (Math.min(a,b) > high || Math.max(a,b) < low) lines.length = from;
        else if (a !== b) {
          const y = lines[from+1], slope = (lines[from+4]-y)/(b-a);
          for (const j of [from,from+3]) {
            const z = Math.min(high,Math.max(low,lines[j+2]));
            lines[j+1] = y + slope * (z-a);
            lines[j+2] = z;
          }
        }
      }
    }
    return lines;
  }

  // View targets, in the same frame as the single scene and the plan map.
  // BH-019. Positions use display axes [site Z, site Y, -site X]. The
  // visible front and contact trace are estimates from overlapping views.
  // The rock below the concrete hides the base of the structure.
  const entryEdge = [1.458,.0431];
  const landingFocus = [.76,-1.274,1.47];
  const landingTop = z => -1.323+.0133*z;
  const rockContact = [
    [3.95,-1.84],[3.20,-2.05],[2.45,-2.29],[1.70,-2.58],[.95,-2.73],
    [.08,-2.93],[-.80,-3.03],[-1.67,-2.97],[-2.55,-3.00],[-3.80,-2.98]
  ];
  // The outer tip and the rock in the rescue footage are distinct.
  // The latter still centers the local wall fit.
  const vPoint = p => Array.from(p.slice(3*120921,3*120922));
  const contactPoint = p => Array.from(p.slice(3*115822,3*115823));
  // BH-020. A projecting concrete entry through the east wall. The local
  // x axis runs along its front, positive toward the high ledge. The four
  // corners fit both recordings as one level rectangle. All in metres.
  const eastFocus = [6.020,.765,5.561];
  function eastEntry(includeStairs=false) {
    const dir=Math.hypot(.947,.323), c=.947/dir, s=.323/dir;
    function at(x,d,h) {
      return [eastFocus[0]+c*x-s*d,h,eastFocus[2]+s*x+c*d];
    }
    const positions=[], indices=[], stone=[];
    function quad(a,b,c,d,masonry) {
      const k=positions.length/3;
      positions.push(...a,...b,...c,...d);
      stone.push(masonry,masonry,masonry,masonry);
      indices.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    function block(x0,x1,front,back,bottom,top,masonry) {
      const [a,b,c,d,e,f,g,h]=[bottom,top].flatMap(y=>
        [front,back].flatMap(w=>[x0,x1].map(x=>at(x,w,y))));
      quad(e,g,f,h,masonry);
      quad(a,b,c,d,masonry);
      quad(a,e,b,f,masonry);
      quad(d,h,c,g,masonry);
      quad(c,g,a,e,masonry);
      quad(b,f,d,h,masonry);
    }
    const top=eastFocus[1], base=top-.144;
    block(-.58,.58,0,1.28,base,top,0);
    // The footing and short cheeks illustrate the wall opening. Embed
    // the back in the drawn bank, leaving the water-facing edge free.
    block(-.58,.58,.85,1.28,.001,base,1);
    block(-.58,.58,1.28,1.86,.001,top,1);
    block(.58,1.28,.94,1.82,.001,1.27,1);
    // Return the illustrated cap along the curve, down to the waterline.
    const make=([x,z,y,u,v])=>[[x,.001,z],[u,.001,v],[x,y,z],[u,y,v]];
    for(let i=1;i<bank.length;i++) {
      const [a,b,c,d]=make(bank[i-1]),[e,f,g,h]=make(bank[i]);
      quad(a,c,e,g,1);
      quad(b,f,d,h,1);
      quad(c,d,g,h,1);
      quad(a,e,b,f,1);
      if(i===1) quad(a,b,c,d,1);
      if(i===bank.length-1) quad(e,g,f,h,1);
    }
    if(includeStairs) approach(quad);
    return {positions,indices,stone};
  }

  // BH-019. The upper flight, center rail and the backs of the stone
  // walls are estimates. The two water corners coincide with the last
  // underwater row. Heights stay independent of the 2016 ground returns.
  function approach(quad) {
    const raise=([x,,z],y)=>[x,y,z];
    function strip(a,b,c,d,kind=1) { quad(a,b,c,d,kind); }
    function course(a,b,c,d,start=true,finish=true) {
      const [p,q,r,s]=[a,b,c,d].map(v=>raise(v,0));
      strip(p,r,a,c);
      strip(q,b,s,d);
      strip(a,c,b,d);
      strip(p,q,r,s);
      if(start) strip(p,a,q,b);
      if(finish) strip(r,s,c,d);
    }
    // A facing behind the small islands of filmed stone, following
    // the change in offset toward the outside of the stair opening.
    const west=[
      [-.042,.94,-2.358],[-.07,.94,-2.72],[-.103,.936,-3.12],
      [-.126,.926,-3.53],[-.147,.916,-4.12],[-.152,.901,-4.8],
      [-.151,.89,-5.46],[-.15,.87,-5.81],[-.42,.81,-6.6]
    ];
    const back=([x,y,z])=>[x-.50,y,z];
    for(let i=1;i<west.length;i++) {
      const a=west[i-1], c=west[i];
      course(a,back(a),c,back(c),i===1,i===west.length-1);
    }
    const step=(j,edge,h=j)=>{
      const [x,z]=rim[30-edge];
      return [x-.317*j,.1775*h,z+.039*j];
    };
    // Four rises to a short walk. The far edge sinks into old relief.
    for(let i=1;i<=4;i++) {
      const left=step(i-1,0,i),right=step(i-1,1,i);
      strip(step(i-1,0),step(i-1,1),left,right,0);
      strip(left,right,step(i,0),step(i,1),0);
    }
    const end=([x,y,z])=>[x-.67,y,z+.078];
    const a=step(4,0), b=step(4,1);
    strip(a,b,end(a),end(b),0);
    strip(end(a),end(b),[-6.12,.03,.67],[-6.37,.03,-1.62],0);
    // Keep the inside of the well clear and join the short side walls
    // to the dry walk, then return to the two different cap heights.
    for(const edge of [0,1]) {
      let foot= edge ? west[0] : [-.54,1.16,.25];
      const width=edge?-.39:.39;
      const corners=[step(0,edge),step(4,edge),end(step(4,edge))];
      const side=([x,y,z])=>[x,y,z+width];
      for(const [i,c] of corners.entries()){
        const top=raise(c,i===0 ? foot[1] : .8);
        if(edge)course(side(foot),foot,side(top),top,i===0,i===corners.length-1);
        else course(foot,side(foot),top,side(top),i===0,i===corners.length-1);
        foot=top;
      }
    }

    // A slim rail along the edge of the fitted half. The posts stop on
    // treads. Color and tube size are illustrative.
    function tube(a,b) {
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const h=Math.hypot(dx,dz),len=Math.hypot(h,dy);
      const ux=h?dz/h:1,uz=h?-dx/h:0;
      function ring(v,i){
        const t=i*Math.PI/4,c=.027*Math.cos(t),s=.027*Math.sin(t)/len;
        return [v[0]+c*ux+s*dy*uz,v[1]-s*(dx*uz-dz*ux),v[2]+c*uz-s*dy*ux];
      }
      for(let i=0;i<8;i++)strip(ring(a,i),ring(a,i+1),ring(b,i),ring(b,i+1),.5);
    }
    const posts=[[-.293,-1.102,-1.07],[-1.529,-.366,-.94],[-2.49,.343,-.84],[-3.51,.698,-.706]];
    const grips=posts.map(([x,y,z])=>[x,y+.91,z]);
    for(let i=0;i<posts.length;i++){
      tube(posts[i],grips[i]);
      if(i)tube(grips[i-1],grips[i]);
    }
  }

  // BH-019. Anchor the two ends of the final stair independently. Run the
  // top out to the front face and close the wall at its visible rock seam.
  function entry(p, points, faces, n, coarse) {
    const at = i => Array.from(p.slice(3*i,3*i+3));
    const stair = [at(97096),at(97097)];
    const [a,b] = stair.map(([x,y,z])=>[x-.00318,y-.17750,z+.00513]);
    // Carry each fitted tread one equal width across the center rail.
    // The original five rises stay in the GLB. Only the missing half
    // and the common last riser use the estimated landing material.
    const mirror=(l,r)=>l.map((x,i)=>2*r[i]-x);
    const c=mirror(a,b), outer=mirror(...stair);
    const more = v => {points.push(...v);return points.length/3-1;};
    const edge = (i,z) => {
      const [x,t]=rim[i], [u,v]=rim[i+1];
      return [x+(u-x)*(z-t)/(v-t),z];
    };
    // Return into the stair recess to clear the lower steps. Leave room
    // to stand past both ends of the bottom nosing.
    const lip = [rim[33],edge(32,4.09),rim[32],edge(31,1.94),rim[31],
      rim[30],rim[29],rim[28],rim[27],edge(26,-3.2),edge(26,-4.11)];
    lip.forEach(([x,z],i)=>points.splice(3*(38+i),3,x,0,z));
    const back=lip.slice(1).map(([x,z],i)=>[x,i<5?a[1]:b[1],z]);
    const inside=[...back.slice(0,4),a,b,c,...back.slice(6)];
    const wall=back.map(more);
    for (let i=0;i<wall.length-1;i++) {
      if (i>=3 && i<6) continue;
      const k=39+i;
      faces.push(k,k+1,wall[i],wall[i],k+1,wall[i+1]);
    }
    // Close each side of the well at the actual corners of every tread.
    // This keeps the side walls clear of the flight and closes the top
    // without running a second surface through the lowest riser.
    const left=[back[3],a],right=[back[6],c];
    const flight=[];
    for(let i=97096;i<97118;i+=2) {
      const l=at(i),r=at(i+1),end=mirror(l,r);
      left.push(l);
      right.push(end);
      flight.push([r,end]);
    }
    // The ~30 cm run back from the highest filmed nosing to the
    // waterline was a steep strip of rock. Carry the fitted crossfall
    // straight back to a concrete riser and turn both jambs along it.
    const [middle,last]=flight.at(-1),first=at(97116);
    const wet=[first,last].map(([,y],i)=>[lip[5+i][0],y,lip[5+i][1]]);
    const dry=wet.map(([x,,z])=>[x,0,z]);
    left.push(wet[0],dry[0]);
    right.push(wet[1],dry[1]);

    // Use a denser broken edge for the natural contact. No exposed bottom
    // or assumed foundation. Both materials use exactly the same vertices.
    const concrete=[], indices=[];
    function triangle(A,B,C) {
      const j=concrete.length/3;
      concrete.push(...A,...B,...C);
      indices.push(j,j+1,j+2);
    }
    function quad(A,B,C,D) {
      triangle(A,C,B);
      triangle(C,D,B);
    }
    const front = z => [entryEdge[0]+entryEdge[1]*z,landingTop(z),z];
    function footOfFace(z) {
      const i=rockContact.findIndex(([s])=>z>=s);
      if(i<0) return rockContact.at(-1)[1];
      if(i===0) return rockContact[0][1];
      const [s,h]=rockContact[i-1], [t,k]=rockContact[i];
      return h+(k-h)*(z-s)/(t-s);
    }
    const rails=[4.09,2.96,1.95,1.04,.26,-.32,-.86,-1.37,-1.93,-2.48,-3.06,-3.6,-4.11];
    const stops=[...new Set([...inside.map(q=>q[2]),...rockContact.map(q=>q[0]),...rails])].sort((a,b)=>b-a);
    const zs=[stops[0]];
    for(let i=1;i<stops.length;i++) {
      const z=stops[i-1], width=z-stops[i], count=Math.ceil(width/.15);
      for(let j=1;j<count;j++) zs.push(z-width*j/count);
      zs.push(stops[i]);
    }
    const face=zs.map(front);
    const toe=face.map(([x,,z])=>[x,footOfFace(z),z]);
    let start=0;
    for(let i=1;i<inside.length;i++) {
      const stop=zs.indexOf(inside[i][2]);
      const split=Math.floor((start+stop)/2);
      for (let j=start;j<stop;j++)
        triangle(inside[j<split?i-1:i],face[j],face[j+1]);
      triangle(inside[i-1],face[split],inside[i]);
      start=stop;
    }
    for(let j=1;j<toe.length;j++) quad(face[j-1],face[j],toe[j-1],toe[j]);
    triangle(inside[0],toe[0],face[0]);
    triangle(inside.at(-1),face.at(-1),toe.at(-1));
    quad(stair[0],stair[1],a,b);
    quad(stair[1],outer,b,c);
    for(let i=1;i<flight.length;i++){
      const [p,q]=flight[i-1], [r,s]=flight[i];
      quad(p,r,q,s);
    }
    // Match the unsplit edge across the dry flight and both half
    // widths below it. No second skin across the top of the well.
    quad(...dry,...wet);
    triangle(wet[0],first,middle);
    triangle(wet[0],middle,wet[1]);
    triangle(wet[1],middle,last);
    // Sharp corners at the sides of the flight. Averaging a jamb
    // normal into the rock discarded slivers when seen edge on.
    // Keep shared positions and use the landing's flat, opaque faces.
    const jambStart=indices.length/3;
    const post=i=>[lip[i][0],0,lip[i][1]];
    for(let j=1;j<left.length;j++) {
      triangle(post(4),left[j-1],left[j]);
      triangle(post(7),right[j],right[j-1]);
    }
    terrace(points,faces,n,wall,toe,rails,coarse);
    return {positions:concrete,indices,jambStart};
  }

  // Continue the contact down over the natural rock. The bands and
  // irregular breaks between them are drawn. The reported top near 12 ft
  // is above the point that the two recordings tie to the lower shelf.
  function terrace(points,faces,n,wall,toe,rails,coarse) {
    const add=p=>{points.push(...p);return points.length/3-1;};
    // Guide cross-sections in displayed metres. The first row picks up the
    // reported shallow shoulder. The following rows carry the V past its
    // point and back under it. Keep successive depths in order here. The
    // earlier angular interpolation folded the two sides over each other.
    const anchors=[
      [2.17,-2.75,4.25],[1.79,-3.10,2.81],[1.78,-3.26,1.82],
      [2.08,-3.50,.96],[2.36,-3.86,.19],[2.28,-3.93,-.45],
      [2.74,-3.94,-1.05],[2.07,-3.93,-1.61],[2.16,-3.95,-2.09],
      [2.53,-3.96,-2.54],[2.77,-3.93,-3.09],[2.90,-3.88,-3.65],[2.97,-3.81,-4.16]
    ];
    const relief=[
      [[2.02,2.96],[1.97,3.38],[2.14,3.73],[2.73,4.01],[2.92,4.28],[3.14,4.38],
        [3.42,4.44],[3.78,4.53],[3.61,4.48],[3.12,4.47],[3.00,4.36],[3.06,4.29],[3.14,4.25]],
      [[2.60,4.02],[2.52,4.06],[2.83,4.38],[3.31,4.82],[3.42,4.87],[3.58,4.93],
        [3.79,5.08],[4.23,5.15],[5.02,5.18],[5.13,5.26],[4.11,5.11],[3.78,4.95],[3.82,4.98]],
      [[3.03,4.97],[2.91,5.10],[3.31,5.38],[3.54,5.60],[3.67,5.62],[3.70,5.65],
        [4.01,5.79],[4.46,5.72],[5.01,5.67],[5.00,5.67],[4.34,5.83],[4.39,5.87],[4.59,5.98]]
    ];
    anchors.forEach((q,i)=>{
      points.splice(3*(n+37+i),3,...q);
      relief.forEach((row,j)=>{
        const k=3*((j+2)*n+37+i);
        points[k]=row[i][0]; points[k+1]=-row[i][1];
        points[k+2]=q[2]+[.07,0,-.08][j]*Math.sin(i*.57);
      });
    });
    // Approach the ledge in shelves. The last two bands retreat under
    // the upper lip. Join the existing overhang farther into the pool.
    const bands=[[.08,.046],[.21,.075],[.235,.148],[.21,.192],
      [.34,.245],[.46,.28],[.52,.345],[.50,.46],[.68,.505],
      [.878,.55],[.902,.615],[.863,.696],[.89,.842]];
    const left=[37,38,39,wall[0]],right=[49,48,wall.at(-1)];
    let previous=toe.map(add);
    left.push(previous[0]);
    right.push(previous.at(-1));
    for(const [distance,drop] of bands) {
      const row=toe.map(([x,y,z])=>{
        const k=rails.findIndex(w=>w<z);
        const j=k<0?anchors.length-2:k-1;
        const t=(z-rails[j])/(rails[j+1]-rails[j]);
        const [u,h,v]=anchors[j].map((a,l)=>a+t*(anchors[j+1][l]-a));
        const weather=Math.sin(drop*Math.PI);
        const flake=.037*Math.sin(4*z+drop)+.025*Math.sin(9*z+drop*3)+.01*Math.sin(25*z);
        const depth=y+(h-y)*drop+weather*(.032*Math.sin(3*z)+.4*flake);
        const push=weather*(.074*Math.cos(2.6*z+.3)+flake);
        // The coarse wall itself is visible while loading. Ease out the
        // last return below the stair to avoid a backwards-facing fold.
        const reach=coarse ? drop*(1.5-.5*drop) : distance;
        return add([x+reach*(u-x)+push,depth,z+(v-z)*drop]);
      });
      for(let i=1;i<row.length;i++)
        faces.push(previous[i-1],previous[i],row[i-1],row[i-1],previous[i],row[i]);
      left.push(row[0]);right.push(row.at(-1));
      previous=row;
    }
    // Tie a fine upper profile to the original lower ring. Every edge
    // belongs to a pair of triangles, including the tapered end walls.
    for(let i=1;i<rails.length;i++) {
      const a=toe.findIndex(q=>q[2]===rails[i-1]), b=toe.findIndex(q=>q[2]===rails[i]);
      const mid=Math.floor((a+b)/2), k=n+36+i;
      for(let j=a;j<b;j++) faces.push(previous[j],previous[j+1],j<mid?k:k+1);
      faces.push(k,previous[mid],k+1);
    }
    left.push(37+n);right.push(49+n);
    // Leave the last fan inside the return at the stair wing on the
    // loading mesh. The full construction guide has its own local fits.
    const shoulder=add([1.54,-1.65,4.39]), end=add([1.32,-2.22,coarse?-4.28:-4.53]);
    for(let i=0;i<left.length;i++) faces.push(left[i],left[(i+1)%left.length],shoulder);
    for(let i=0;i<right.length;i++) faces.push(right[(i+1)%right.length],right[i],end);
  }

  // BH-019. Additional rock features in the rescue recordings. Site XYZ
  // in millimetres to preserve the transfer, not a measure of accuracy.
  const contacts = [
    [1126,-5069,4947],[1110,-5061,4950],[1105,-5069,4963],[1148,-5084,4965],[1150,-5086,4976],
    [1175,-5098,4978],[1172,-5100,4993],[1154,-5116,4994],[1227,-5119,4994],[1206,-5112,5003],
    [1146,-5107,5040],[1139,-5112,5057],[1200,-5119,5062],[1201,-5129,5067],[1140,-5106,5095],
    [1161,-5137,5104],[1137,-5131,5140],[1178,-5139,5143],[1120,-5126,5150],[1173,-5142,5163],
    [1187,-5150,5167],[1151,-5133,5168],[1145,-5126,5170],[1098,-5126,5190],[1125,-5134,5200],
    [1095,-5107,5205],[1174,-5145,5207],[1106,-5129,5208],[1083,-5109,5209],[1113,-5120,5210],
    [1079,-5126,5218],[1027,-5104,5247],[1060,-5105,5247],[1023,-5098,5248],[1058,-5117,5251],
    [1074,-5126,5264],[1073,-5123,5290],[1032,-5110,5299],[1056,-5127,5302],[1087,-5136,5302],
    [1032,-5116,5310],[1063,-5133,5312],[1046,-5127,5313],[988,-5159,5334],[1008,-5168,5340],
    [1014,-5173,5347],[995,-5162,5347],[1042,-5169,5351],[1008,-5173,5360],[1054,-5174,5366],
    [1048,-5177,5385],[1068,-5186,5386],[1006,-5168,5390],[1078,-5190,5394],[979,-5168,5403],
    [1068,-5185,5404],[991,-5176,5409],[1077,-5150,5409],[1041,-5193,5410],[971,-5155,5422],
    [996,-5181,5428],[982,-5165,5430],[993,-5167,5434],[1006,-5170,5438],[1005,-5171,5438],
    [1011,-5185,5442],[992,-5179,5448],[974,-5145,5448],[1014,-5182,5452],[1012,-5183,5452],
    [972,-5140,5455],[964,-5145,5455],[1028,-5184,5455],[948,-5136,5457],[1002,-5177,5460],
    [1093,-5140,5460],[1104,-5151,5464],[961,-5150,5468],[946,-5127,5469],[1067,-5138,5469],
    [950,-5138,5470],[993,-5171,5476],[941,-5103,5479],[996,-5169,5480],[1005,-5178,5484],
    [990,-5167,5489],[989,-5168,5489],[935,-5119,5499],[935,-5118,5499],[944,-5122,5501],
    [985,-5158,5504],[996,-5170,5514],[970,-5140,5519],[962,-5139,5524],[928,-5111,5528],
    [1038,-5140,5530],[945,-5120,5550]
  ];
  // Subdivide a local part of the estimated shell to a chosen projected
  // edge length. A zero length preserves an edge. Share new vertices.
  function refine(points,faces,project,length) {
    const chart = [];
    function vertex(i) {
      const k=3*i;
      return chart[i] ||= project(points[k],points[k+1],points[k+2]);
    }
    // Split a shared edge at the same vertex from either side. Test
    // its original midpoint before moving any part of the surface.
    const halves = new Map();
    function size(a,b) {
      const u=vertex(a), v=vertex(b);
      const r = ((u[0]+v[0])**2+(u[1]+v[1])**2)*.25;
      const edge=length(r,u,v);
      if(!edge) return 0;
      const d=(u[0]-v[0])**2+(u[1]-v[1])**2;
      return d > edge*edge ? d : 0;
    }
    function split(a,b,c) {
      const ab=size(a,b), bc=size(b,c), ca=size(c,a);
      if(!(ab||bc||ca)) {faces.push(a,b,c);return;}
      if (bc>ab && bc>=ca) [a,b,c]=[b,c,a];
      else if (ca>ab && ca>bc) [a,b,c]=[c,a,b];
      // Two 26-bit indices leave room for additional local refinements.
      const key=Math.min(a,b)*2**26+Math.max(a,b);
      let i=halves.get(key);
      if (i===undefined) {
        i=points.length/3;
        for(let j=0;j<3;j++) points.push((points[a*3+j]+points[b*3+j])/2);
        halves.set(key,i);
      }
      split(a,i,c);
      split(i,b,c);
    }
    const old=faces.splice(0);
    for(let i=0;i<old.length;i+=3) split(old[i],old[i+1],old[i+2]);
    return chart;
  }
  function fade(t) {
    const u=Math.max(0,Math.min(1,t));
    return u*u*(3-2*u);
  }

  // BH-022. These isolated exterior observations are in site millimetres.
  // Use them to guide the hatching only. They have no measured connectivity.
  const apronContacts = [
    [-11797,-27181,2644],[-12000,-27114,2578],[-11146,-26796,4542],[-8778,-25543,1864],
    [-9188,-25968,2282],[-10928,-26890,4336],[-11974,-26935,4737],[-8734,-26433,2155],
    [-9901,-26748,3197],[-10829,-27088,3250],[-11208,-26625,5059],[-11703,-27107,4246],
    [-11512,-27098,4096],[-9405,-25326,2246],[-8828,-26382,2478],[-9182,-26164,2325],
    [-9204,-25649,2199],[-9705,-26040,2618],[-8848,-25833,2014],[-12352,-26685,4808],
    [-10744,-26808,4583],[-9477,-26536,2855],[-9026,-26564,3080],[-9740,-26756,3454],
    [-12037,-26978,2207],[-12213,-26971,4745],[-12380,-26984,4614],[-11012,-27110,3654],
    [-9607,-26731,3582],[-9125,-26552,3290],[-10498,-26998,3553],[-11632,-27198,3956],
    [-9474,-25514,2345],[-10716,-26562,5064],[-9574,-25335,1991],[-9117,-25828,2181],
    [-10449,-27039,3361],[-9522,-26240,2549],[-12129,-27093,2431],[-8551,-25840,1808],
    [-8942,-25371,1930],[-11330,-27038,3083],[-11094,-26599,5226],[-10160,-26012,2452],
    [-9340,-25743,2313],[-9921,-25567,1860],[-11133,-27107,3503],[-8685,-26062,2001],
    [-8661,-26310,2432],[-10839,-26781,4061],[-9117,-26474,2711],[-9356,-26164,2407],
    [-9085,-25408,2043],[-9759,-26700,3809],[-10587,-26951,3920],[-10414,-26154,2435],
    [-8870,-26356,5262],[-8904,-26436,2655],[-10543,-26197,2576],[-9555,-25858,2496],
    [-8975,-26480,2369],[-12174,-27229,4246],[-10000,-26747,3621],[-11216,-26771,4767],
    [-10819,-27133,3533],[-9572,-26191,4852],[-10411,-26960,3711],[-10309,-26767,3973],
    [-10735,-26980,4026],[-8958,-26008,2157],[-10002,-25948,2617],[-11411,-26695,4546],
    [-8958,-26251,2193],[-12202,-27027,4496],[-10471,-26585,4451],[-10392,-26435,5352],
    [-10005,-26826,4100],[-9081,-26281,4303],[-9556,-26707,3373],[-12395,-27154,4344],
    [-12234,-27238,4077],[-11964,-27064,2358],[-11253,-26801,4187],[-12015,-27020,4578],
    [-11077,-26818,3995],[-11370,-27012,2850],[-11104,-27119,3172],[-9790,-26757,3627],
    [-11998,-27272,2713],[-9466,-26606,3599],[-12048,-26894,4902],[-10407,-26573,5217],
    [-9581,-26381,2838],[-10039,-26268,2773],[-9415,-25963,2421],[-11017,-26353,2458],
    [-9749,-26644,3141],[-10122,-26899,3530],[-11498,-26563,5407],[-9796,-26279,2664],
    [-9628,-25546,2458],[-9332,-26190,4360],[-9669,-25353,1817],[-11083,-26437,5478],
    [-11146,-27031,3011],[-8829,-25172,1805],[-8866,-26215,5027],[-10058,-26547,5355],
    [-10553,-26638,4999],[-9098,-26219,4581],[-9270,-25443,2213],[-9851,-25815,2605],
    [-10048,-25767,2063],[-10098,-26629,5069],[-9900,-25671,2239],[-11305,-26935,4048],
    [-9603,-26407,2549],[-10008,-26403,4255],[-9235,-26055,4756],[-9378,-26412,2607],
    [-9666,-26308,4070],[-11619,-27212,2776],[-11780,-27346,2873],[-11636,-26880,4307],
    [-9258,-26517,2524],[-9770,-26230,4322],[-9295,-26126,5094],[-12303,-26715,5002],
    [-8949,-26254,4797],[-9745,-26202,4912]
  ];

  // Query the same radial constraint as a full scan. The dense rubble
  // contributes over ten thousand points near this one patch. A group
  // cannot push the wall farther than its deepest point at the shortest
  // possible planar distance. Keep the exact points for every fit.
  function depthBounds(controls,margin=.135,slope=1.46) {
    const groups=new Map();
    for(const p of controls) {
      const [s,t,r]=p;
      const key=Math.floor(4*s)+','+Math.floor(4*t);
      if (!groups.has(key)) groups.set(key,{left:s,right:s,top:t,bottom:t,far:r,points:[]});
      const b=groups.get(key);
      b.left=Math.min(b.left,s); b.right=Math.max(b.right,s);
      b.top=Math.min(b.top,t); b.bottom=Math.max(b.bottom,t);
      b.far=Math.max(b.far,r);
      b.points.push(p);
    }
    const tiles=Array.from(groups.values());
    return function depthAt(u,v,depth) {
      for(const b of tiles) {
        const dx=Math.max(0,b.left-u,u-b.right), dy=Math.max(0,b.top-v,v-b.bottom);
        const nearest=dx*dx+dy*dy;
        if(nearest>9 || b.far+margin-slope*Math.sqrt(nearest)<=depth) continue;
        for(const p of b.points) {
          const d2=(p[0]-u)**2+(p[1]-v)**2;
          if(d2<=9) depth=Math.max(depth,p[2]+margin-slope*Math.sqrt(d2));
        }
      }
      return depth;
    };
  }

  // Only adjust the illustrated surface near the grate. Work in a chart
  // tangent to the sightline from the same origin as the angular bins.
  // A radial displacement preserves the ordering of neighbouring rays.
  function backGrate(positions, points, faces, coarse) {
    const lx=3.446-cx, ly=-27.324+9, lz=11.713-cz;
    const H=Math.hypot(lx,lz), R=Math.hypot(H,ly);
    function project(x,y,z) {
      x-=cx; y+=9; z-=cz;
      const w=(x*lx+y*ly+z*lz)/R;
      if (w<R-9) return [100,100,w];
      return [(x*lz-z*lx)*R/(H*w), (y*H*H-ly*(x*lx+z*lz))/(H*w), w];
    }
    const controls=apronContacts.map(([x,y,z])=>project(z*.001,y*.001,-x*.001));
    for(let i=0;i<terrain;i++) {
      const k=i*3;
      if (!observed(i) || positions[k+1]>-23 || positions[k+2]<6) continue;
      const pt=project(positions[k],positions[k+1],positions[k+2]);
      if(pt[0]**2+pt[1]**2<16) controls.push(pt);
    }
    // Do not fill in any missing bar. Leave the drawn wall just behind
    // the illustrated closure. These limits do not enter terrain metrics.
    // Corners of the illustrated backing expressed as a top face in
    // the local frame, independent of the measured terrain arrays.
    for(let i=0;i<=20;i++) for(let j=0;j<=14;j++) {
      const u=i/20, v=j/14;
      controls.push(project(3.927+.327*u-1.238*v,
        -27.484+.296*u-.209*v,13.230-1.886*u-.248*v));
    }
    const depthAt=depthBounds(controls);
    const chart=refine(points,faces,project,(r,u,v)=>{
      if (r>4.35**2 || u[2]+v[2]<2*(R-6)) return 0;
      if(coarse)return r<1.55**2?.165:.40;
      return r<1.55**2?.105:r<2.65**2?.20:.37;
    });
    chart.forEach(([u,v,w],i)=>{
      const radius=Math.hypot(u,v);
      if(radius>=4 || w<R-6) return;
      const depth=depthAt(u,v,w);
      const blend=fade((4-radius)/1.35)*fade((w-(R-6))/2);
      const f=(depth-w)*blend/w;
      const k=3*i;
      points[k]+=(points[k]-cx)*f;
      points[k+1]+=(points[k+1]+9)*f;
      points[k+2]+=(points[k+2]-cz)*f;
    });
  }

  // The closure and round lid have opaque sides. Both the loading mesh
  // and the detailed interior meet those sides below their upper edges.
  // These are drawing controls in display metres, never measurements.
  const bedding = {
    grate:[3.45914,-27.37828,12.17081],
    across:[.169,.15277,-.97370],along:[-.96737,-.16349,-.19355],
    normal:[-.18880,.97461,.12040],half:[.968,.64],back:.076,lidDepth:.235
  };
  function seatFallback(points,faces) {
    const {top,up}=fixture();
    refine(points,faces,(x,y,z)=>[x-top[0],z-top[2],y],
      (r,a,b)=>r<.8**2 && a[2]+b[2]<-38 ? .08 : 0);
    const {grate,across,along,normal,half,back,lidDepth}=bedding;
    const dot=(axis,x,y,z)=>axis[0]*x+axis[1]*y+axis[2]*z;
    // Change only the range along an existing ray, keeping the original
    // shared edges and keeping the near side of the metal unobstructed.
    function sit(i,center,axis,depth,plate) {
      const x=points[i]-cx,y=points[i+1]+9,z=points[i+2]-cz;
      const scale=(dot(axis,center[0]-cx,center[1]+9,center[2]-cz)-depth)/dot(axis,x,y,z);
      const u=cx+x*scale-center[0],v=y*scale-9-center[1],w=cz+z*scale-center[2];
      const distance=plate ? Math.hypot(Math.max(0,Math.abs(dot(across,u,v,w))-half[0]),
        Math.max(0,Math.abs(dot(along,u,v,w))-half[1])) :
        Math.hypot(u+depth*axis[0],v+depth*axis[1],w+depth*axis[2]);
      const t=plate ? fade((.74-distance)/.53) : fade((.68-distance)/.36);
      const change=t*(scale-1);
      points[i]+=change*x;
      points[i+1]+=change*y;
      points[i+2]+=change*z;
    }
    for(let i=0;i<points.length;i+=3) {
      const x=points[i],y=points[i+1],z=points[i+2];
      if(y< -24 && Math.abs(z-grate[2])<3 && Math.abs(x-grate[0])<3)
        sit(i,grate,normal,back,true);
      if(y< -19 && Math.abs(z-top[2])<2 && Math.abs(x-top[0])<2)
        sit(i,top,up,lidDepth,false);
    }
  }

  // All 97 rescue controls used the earlier shelf registration. Apply
  // the same local fit as the two shelf pieces, then rotate for display.
  function shelfControls(project) {
    return contacts.map(q=>{
      const [x,y,z]=q.map(v=>v/1000);
      const X=.940090*x+.008931*y-.128555*z+2.229182;
      const Y=-.010052*x+.948798*y-.007588*z-.003281;
      const Z=.128473*x+.008879*y+.940102*z-.929940;
      return project(Z,Y,-X);
    });
  }

  // Fit the illustrated shelf behind its controls. Use a local chart of
  // horizontal distance along the wall and true depth. Only the distance
  // into the pool changes. Preserve the recess below the point.
  // BH-019. The new rock below the landing sits well back from the
  // projecting tip. Fit the illustrated shoulder in the plane of the
  // landing face. Leave the concrete edge and the lower shelf alone.
  function backEntry(p,points,faces) {
    const samples=[];
    const project=(x,y,z)=>[z-1.25,y+3.65,-x];
    for(let i=crownEnd;i<terrain;i++)
      samples.push(project(p[3*i],p[3*i+1],p[3*i+2]));
    // Preserve the shared toe in the same plane as the concrete face.
    const contact=q=>Math.abs(q[2]+entryEdge[0]+entryEdge[1]*(q[0]+1.25))<1e-6;
    const chart=refine(points,faces,project,(_,a,b)=>{
      // Do not split the concrete contact on just the rock side.
      // The upper contour can share an edge with the separate deck.
      if(contact(a) && contact(b)) return 0;
      if(a[0]+b[0]>1.5 && a[0]+b[0]<6.35 && a[2]+b[2]<-1.45 && a[2]+b[2]>-6.4 &&
          a[1]+b[1]>-1.5 && a[1]+b[1]<3.35) return .059;
      if(Math.max(-a[2],-b[2])<=entryEdge[0]+entryEdge[1]*4.09) return 0;
      if(a[2]+b[2]<-8.2 || Math.abs(a[1]+b[1])>1.96 || Math.abs(a[0]+b[0])>5.1) return 0;
      return .074;
    });
    const bounds=depthBounds(samples,.126,1.32);
    // The second patch wraps around the end of the deck. A shallower
    // falloff keeps the shoulder behind the rock in the view from below.
    const lip=depthBounds(samples.slice(entryTurn-crownEnd),.106,.92);
    chart.forEach((point,i)=>{
      const [u,v,w]=point;
      if(u>.8 && u<3.17 && v>-.69 && v<1.66 && w<-.65 && w>-3.3) {
        const d=bounds(u,v,w);
        const near=fade((u-.8)/.26)*fade((v+.69)/.28);
        const edge=d+near*(lip(u,v,d)-d);
        if(!contact(point)) points[3*i]-=fade((1.66-v)/.21)*fade((3.17-u)/.25)*(edge-w);
        return;
      }
      if(w< -4 || Math.abs(v)>.95 || Math.abs(u)>2.53) return;
      const t=fade((2.53-Math.abs(u))/.32)*fade((.95-Math.abs(v))/.22);
      points[3*i]-=t*(bounds(u,v,w)-w);
    });
  }

  function backShelf(positions, points, faces) {
    const [x0,y0,z0] = contactPoint(positions);
    const project=(x,y,z)=>[z-z0,y-y0,x0-x];
    const local=shelfControls(project);
    for(let i=0;i<terrain;i++) {
      const k=3*i, x=positions[k], y=positions[k+1], z=positions[k+2];
      if(x<1.2 || x>6.9 || Math.abs(y-y0)>2.8 || Math.abs(z-z0)>3.7 || !observed(i)) continue;
      local.push(project(x,y,z));
    }
    const chart=refine(points,faces,project,(r,u,v)=>{
      if (r>2.75**2 || Math.abs(u[2]+v[2])>5.7 || u[1]+v[1]>3.12) return 0;
      return r<1.28**2 ? .069 : r<1.9**2 ? .116 : .198;
    });
    const lower=depthBounds(local,.158,3.95);
    chart.forEach(([u,v,w],i)=>{
      if(w>2.90 || w< -2.80 || v>1.55) return;
      const t=fade((2.87-Math.hypot(u,v))/.74)*fade((1.52-v)/.18);
      if(!t) return;
      const limit=lower(u,v,w);
      points[3*i]-=t*(limit-w);
    });
    frontFit(positions, points, faces);
  }

  // Across the turn, multiple levels of the overhang can occupy a
  // single horizontal slice. Refine the return seen from open water.
  function frontFit(positions, points, faces) {
    const [x0,y0,z0] = contactPoint(positions);
    const length = Math.hypot(1,.61,.43), axis = Math.hypot(1,.43);
    function project(x,y,z) {
      x-=x0; y-=y0; z-=z0;
      return [(.43*x+z)/axis, (-.61*x+axis*axis*y+.61*.43*z)/(length*axis),
        (x+.61*y-.43*z)/length];
    }
    const local=shelfControls(project);
    for(let i=0;i<terrain;i++) {
      const k=3*i, x=positions[k], y=positions[k+1], z=positions[k+2];
      if(Math.abs(x-x0)>2.5 || Math.abs(y-y0)>2.5 || Math.abs(z-z0)>2.5 || !observed(i)) continue;
      const p=project(x,y,z);
      if(p[0]**2+p[1]**2 < 2.35**2 && Math.abs(p[2])<2.25) local.push(p);
    }
    const chart=refine(points,faces,project,(r,u,v)=>{
      if (r>2.06**2 || Math.abs(u[2]+v[2])>5) return 0;
      return r<1.10**2 ? .072 : .135;
    });
    // Fit behind nearby controls. Turn back smoothly towards the old wall
    // where rock support runs out. These are drawing offsets, not survey data.
    chart.forEach(([u,v,w],i)=>{
      const radius=Math.hypot(u,v);
      if (radius>=1.77 || Math.abs(w)>=2.2) return;
      let near=Infinity, limit=Infinity;
      for(let j=0;j<local.length;j++) {
        const p=local[j], d=(p[0]-u)**2+(p[1]-v)**2;
        if (d>.56**2) continue;
        near=Math.min(near,d);
        limit=Math.min(limit,p[2]+2.20*Math.sqrt(d));
      }
      if (!Number.isFinite(near)) return;
      limit-=1.7*Math.max(0,Math.sqrt(near)-.05);
      const t=fade((1.77-radius)/.48)*fade((.34-Math.sqrt(near))/.26)*fade((2.2-Math.abs(w))/.6);
      const dz=t*(limit-.114-w)/length;
      points[3*i]+=dz; points[3*i+1]+=.61*dz; points[3*i+2]-=.43*dz;
    });
  }

  // BH-018. A local median through these ledges left striped triangles
  // in front of filmed stone. On the same rays used by guide(), move
  // only the drawing behind the outermost nearby observations. Preserve
  // the gaps, measured colors, central cut and shared triangle edges.
  function backWall(positions,points,faces,first,end,sign) {
    // Convert direction to an angular chart at the approximate wall radius.
    // Turn the chart for the opposite side so neither area crosses its seam.
    function project(x,y,z) {
      x-=cx; y+=9; z-=cz;
      const r=Math.hypot(x,y,z);
      return [16*Math.atan2(sign*z,sign*x),16*Math.atan2(y,Math.hypot(x,z)),r,y-9];
    }
    const depths=new Map(), region=new Set(), step=.20;
    const key=(i,j)=>512*i+j;
    const square=(u,v)=>key(Math.floor(u),Math.floor(v));
    for (let i=3*first;i<3*end;i+=3) {
      if (positions[i+1]>=0) continue;
      const [u,v,r]=project(positions[i],positions[i+1],positions[i+2]);
      const cell=key(Math.round(u/step),Math.round(v/step));
      depths.set(cell,Math.max(r,depths.get(cell)||0));
      region.add(square(u,v));
    }
    if (!region.size) return;
    // Only subdivide near recorded patches, leaving the open spaces
    // between distant strips coarse. Store cell distance on the same grid.
    const distance=new Map();
    for(const id of region) {
      for(let i=-6;i<=6;i++) for(let j=-6;j<=6;j++) {
        const cell=id+key(i,j), d=Math.max(Math.abs(i),Math.abs(j));
        if(d<(distance.get(cell)??7)) distance.set(cell,d);
      }
    }
    const at=(i,j)=>distance.get(key(i,j))??7;
    const near=(s,t)=>(distance.get(square(s,t))??7)<=2;
    const chart=refine(points,faces,project,(_,a,b)=>{
      // Longitude is undefined at a pole. Leave those edges to the
      // local floor chart, where a metre still has a finite length.
      if(Math.min(a[1],b[1])< -24) return 0;
      // Preserve the open rim and the shared edges of the stair landing.
      if (Math.min(a[3],b[3])> -1.6 || Math.abs(a[0]-b[0])>4) return 0;
      // Increase the edge length gradually. A step at the edge of the
      // patch can leave a long unsplit edge beside ever smaller triangles.
      const u=(a[0]+b[0]-1)/2, v=(a[1]+b[1]-1)/2;
      const i=Math.floor(u), j=Math.floor(v), s=u-i, t=v-j;
      const d=(1-t)*((1-s)*at(i,j)+s*at(i+1,j))+t*((1-s)*at(i,j+1)+s*at(i+1,j+1));
      return .36+.32*Math.max(0,d-1.8);
    });
    chart.forEach(([u,v,r],i)=>{
      if (!near(u,v)) return;
      let far=r;
      for (let s=Math.ceil((u-1.6)/step);s<=(u+1.6)/step;s++) {
        for (let t=Math.ceil((v-1.6)/step);t<=(v+1.6)/step;t++) {
          const observed=depths.get(key(s,t));
          if (!observed || observed+.085<=far) continue;
          const d=Math.sqrt((u-s*step)**2+(v-t*step)**2);
          // Covers a refined triangle and rounding to the nearest sample.
          // Taper away from the patch. These are drawing clearances only.
          far=Math.max(far,observed+.085-1.55*Math.max(0,d-.51));
        }
      }
      if (far===r) return;
      const j=3*i, scale=far/r;
      points[j]=cx+(points[j]-cx)*scale;
      points[j+1]=-9+(points[j+1]+9)*scale;
      points[j+2]=cz+(points[j+2]-cz)*scale;
    });
  }

  // BH-021. Fit the drawing behind the separate slab and rubble patches.
  // Keep the line clear of the drawing without joining it to measured rock.
  function backLine(positions,points,faces,coarse) {
    const {foot,tail}=descent();
    const R=-foot[1]-9;
    function project(x,y,z) {
      const w=-y-9;
      if(w<R-4) return [100,100,w];
      return [cx-foot[0]+(x-cx)*R/w,cz-foot[2]+(z-cz)*R/w,w];
    }
    const controls=[foot,...tail.map(segment=>segment[1])].map(p=>project(...p));
    const rock=[];
    let left=0,right=0,top=0,bottom=0;
    for(const [start,end] of [[wallEnd,slabEnd],[morningEnd,screeEnd]]) {
      for(let i=3*start;i<3*end;i+=3) {
        const p=project(positions[i],positions[i+1],positions[i+2]);
        rock.push(p);
        left=Math.min(left,p[0]);right=Math.max(right,p[0]);
        top=Math.min(top,p[1]);bottom=Math.max(bottom,p[1]);
      }
    }
    // Use the outline of this cluster in the floor projection. A disc
    // centered on the line would miss the rubble on the far side.
    // The additional rubble is scattered around the shaft. Refine
    // only occupied half-metre cells and their immediate neighborhood.
    const bed=[],cells=new Map();
    for(let i=3*screeEnd;i<3*bedEnd;i+=3){
      const p=project(positions[i],positions[i+1],positions[i+2]);
      bed.push(p);
      const x=Math.floor(2*p[0]),z=Math.floor(2*p[1]);
      cells.set(512*x+z,[x/2+.25,z/2+.25]);
    }
    const patches=Array.from(cells.values());
    const apron=(x,z)=>Math.max(0,left-x,x-right,top-z,z-bottom);
    function outside(x,z) {
      let d=apron(x,z);
      if(!d)return 0;
      for(const p of patches) d=Math.min(d,Math.max(Math.abs(x-p[0]),Math.abs(z-p[1]))-.25);
      return Math.max(0,d);
    }
    // Refinement of the taper beside the new rubble can obscure
    // the earlier ledge. Fit its local neighborhood as well. The
    // anchor is on the existing floor, separate from the rope.
    const older=[],anchor=3*78276;
    for(let k=0;k<original*3;k+=3) {
      const dx=positions[k]-positions[anchor];
      if(Math.abs(dx)>.42)continue;
      const dy=positions[k+1]-positions[anchor+1],dz=positions[k+2]-positions[anchor+2];
      if(dx*dx+dy*dy+dz*dz<=.42**2 && observed(k/3))
        older.push(project(positions[k],positions[k+1],positions[k+2]));
    }
    const earlier=depthBounds(older);
    // Keep the shallow transition between neighboring bed patches.
    // A steep falloff raised a striped ridge across the view from below.
    const rubble=depthBounds(bed,.14,.55);
    const split=slabEnd-wallEnd;
    const slab=depthBounds(rock.slice(0,split),.106,2.5);
    const scree=depthBounds(rock.slice(split),.108,1.9);
    const chart=refine(points,faces,project,(r,a,b)=>{
      if(Math.min(a[2],b[2])<R-3) return 0;
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=outside(x,z);
      if(d>1.45) return 0;
      // Keep the finer spacing at the line and slab. The lower bed
      // slope needs fewer subdivisions around the outlying patches.
      const extra=Math.min(.11,.44*Math.max(0,apron(x,z)-.17));
      if(coarse)return r<.38**2?.08:.29+Math.max(extra,.44*Math.max(0,d-.17));
      return r<.38**2 ? .038 : .078+Math.max(extra,.44*Math.max(0,d-.17));
    });
    chart.forEach(([u,v,w],i)=>{
      const d=outside(u,v);
      if(w<R-3 || d>=1.1) return;
      const distance=Math.hypot(u,v);
      let depth=w;
      for(const [x,z,d] of controls) depth=Math.max(depth,d+.07-1.65*Math.hypot(u-x,v-z));
      depth=w+(depth-w)*fade((.72-distance)/.4);
      const target=earlier(u,v,scree(u,v,slab(u,v,rubble(u,v,depth))));
      const f=(target-w)*fade((1.1-d)/.9)/w, k=3*i;
      points[k]+=(points[k]-cx)*f;
      points[k+1]+=(points[k+1]+9)*f;
      points[k+2]+=(points[k+2]-cz)*f;
    });
  }

  // The radial guide intersects the mouth at 96 stations. Straight
  // chords between them used to cut across stone corners, leaving an
  // opening up to 21 cm wide. Split only the triangles that meet a
  // bend. The concrete at the stairs already follows its three edges.
  function meetShore(p,f,n){
    const split=new Map();
    for(const [x,z] of waterline){
      let best=Infinity,start,t;
      for(let i=0;i<n;i++){
        const a=i*3,b=((i+1)%n)*3;
        const dx=p[b]-p[a],dz=p[b+2]-p[a+2];
        const u=x-p[a],v=z-p[a+2];
        const h=Math.max(0,Math.min(1,(dx*u+dz*v)/(dx*dx+dz*dz)));
        const d=(u-dx*h)**2+(v-dz*h)**2;
        if(d<best){best=d;start=i;t=h;}
      }
      if(best<1e-10)continue;
      const row=split.get(start)||[];
      row.push([t,p.length/3]);
      p.push(x,0,z);
      split.set(start,row);
    }
    const end=f.length;
    for(let j=0;j<end && split.size;j+=3){
      for(let k=0;k<3;k++){
        const i=j+k,a=f[i];
        if(a>=n || !split.has(a))continue;
        const b=f[j+(k+1)%3],c=f[j+(k+2)%3];
        if(b!==(a+1)%n)continue;
        const corners=split.get(a).sort((u,v)=>u[0]-v[0]);
        f[j+(k+1)%3]=corners[0][1];
        for(let q=0;q<corners.length;q++)
          f.push(corners[q][1],corners[q+1]?.[1]??b,c);
        split.delete(a);
        break;
      }
    }
    if(split.size)throw Error('Incomplete shoreline');
  }

  // Construction lines for orientation only. Each column starts on the approximate
  // opening. Angular samples from inside the pool accommodate overhangs. Keep the
  // original surface buffer entirely separate from this smooth, hatched estimate.
  function guide(positions,coarse=false) {
    const n = 96, rows = 36, level = 9, tau = 2 * Math.PI;
    const start = [], angles = [], bins = Array.from({length:n * (rows + 1)}, () => []);
    for (let i = 0; i < n; i++) {
      const dx = Math.cos(tau * i / n), dz = Math.sin(tau * i / n);
      let radius = Infinity;
      // Keep the polar chart independent of the detailed jambs and
      // overhang. Both have their own fitted rows at the waterline.
      seedRim.forEach(([x,z],k) => {
        const [u,v] = seedRim[(k + 1) % seedRim.length];
        const den = dx * (v - z) - dz * (u - x);
        if (Math.abs(den) < 1e-10) return;
        const t = ((x - cx) * (v - z) - (z - cz) * (u - x)) / den;
        const q = ((x - cx) * dz - (z - cz) * dx) / den;
        if (q >= 0 && q <= 1 && t > 0) radius = Math.min(radius,t);
      });
      if (!Number.isFinite(radius)) throw Error('Rim projection');
      start.push(Math.hypot(radius,level));
      angles.push(Math.atan2(level, radius));
    }
    const wallSamples=new Uint16Array(bins.length);
    // Keep the new slab out of the global median at the lower pole.
    // Its stepped profile is local to the line.
    for (let k = 0; k < 3 * wallEnd; k += 3) {
      if (!observed(k / 3)) continue;
      const x = positions[k] - cx, y = positions[k + 1] + level, z = positions[k + 2] - cz;
      const i = Math.round(n * (Math.atan2(z,x) / tau + 1)) % n;
      const elevation = Math.atan2(y,Math.hypot(x,z));
      const j = Math.round(rows * (angles[i] - elevation) / (angles[i] + Math.PI / 2));
      if (j > 0 && j <= rows) {
        bins[j * n + i].push(Math.hypot(x,y,z));
        if(k>=3*wallStart) wallSamples[j*n+i]++;
      }
    }
    function median(samples) {
      samples.sort((u,v) => u - v);
      return samples[Math.floor(samples.length / 2)];
    }
    const pole = median(bins.slice(-3 * n).flat());
    if (!Number.isFinite(pole)) throw Error('No floor reference');
    const anchor = bins.map(s => s.length >= 4 ? median(s) : 0);
    const radius = new Float64Array(bins.length);
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        radius[k] = j === 0 ? start[i] : j === rows ? pole :
          anchor[k] || start[i] + (pole - start[i]) * j / rows;
      }
    }
    // Relax missing angular bins. No additional measured points or depths are created.
    for (let loop = 0; loop < 160; loop++) {
      for (let j = 1; j < rows; j++) {
        for (let i = 0; i < n; i++) {
          const k = j * n + i;
          const sum = radius[k - n] + radius[k + n] +
            radius[k + (i ? -1 : n - 1)] + radius[k + (i < n - 1 ? 1 : 1 - n)];
          radius[k] = (sum + 3 * anchor[k]) / (anchor[k] ? 7 : 4);
        }
      }
    }
    // Isolated rock tracks on the joined lower and entry networks.
    // Fit only unanchored cells of the drawing. Five other candidate
    // directions already contained dense rock and the upper networks have
    // weaker registration. Never pull a foreground wall through an overhang.
    const sparse = [
      [-5.66,-4.55,4.23],
      [-5.71,-4.07,4.45],
      [7.96,-12.02,7.06],
      [12,-14.37,12.03],
      [11.27,-14.43,11.31],
      [11.49,-14.76,11.75]
    ];
    const targets=new Map();
    for (const [x,y,z] of sparse) {
      const col=(n+n*Math.atan2(-x-cz,z-cx)/tau)%n;
      const L=Math.hypot(z-cx,y+level,-x-cz);
      const a=angles[Math.round(col)%n];
      const row=rows*(a-Math.asin((y+level)/L))/(a+Math.PI/2);
      // Withhold the pull if a new wall patch has dense support in
      // this track’s footprint. Keep the recorded rock on both sides.
      // That includes the isolated lip near the reverse wall.
      const spread=[];
      // Preserve the measured bins. In an empty cell the pull toward
      // an isolated observation fades over roughly two grid intervals.
      for(let j=Math.ceil(row-2);j<=row+2;j++) {
        for(let i=Math.ceil(col-2);i<=col+2;i++) {
          const k=j*n+(i+n)%n;
          if (j<=0 || j>=rows) continue;
          const w=Math.max(0,1-((i-col)**2+(j-row)**2)/4)**2;
          if(!w) continue;
          spread.push([k,w]);
        }
      }
      if (spread.some(([k])=>wallSamples[k]>=4)) continue;
      for (const [k,w] of spread) {
        if (anchor[k]) continue;
        const t=targets.get(k)||{weight:0,total:0};
        t.weight+=w;
        t.total+=w*L;
        targets.set(k,t);
      }
    }
    for(const [k,t] of targets) {
      const d=t.total/t.weight-radius[k];
      radius[k]+=Math.max(-.8,Math.min(.8,d))*t.weight/(t.weight+.28);
    }
    const points = [], faces = [];
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const angle = angles[i] - (angles[i] + Math.PI / 2) * j / rows;
        const r = radius[k] * Math.cos(angle);
        points.push(cx + r * Math.cos(tau * i / n), radius[k] * Math.sin(angle) - level,
          cz + r * Math.sin(tau * i / n));
        if (j===0 && i>=37 && i<=48) continue; // Replaced by the fitted stair recess.
        const next = (i + 1) % n + j * n;
        // The bottom ring converges at a single pole. Share its index so
        // adjacent triangles also share each midpoint when we refine them.
        if (j < rows) faces.push(k, next, j===rows-1 ? rows*n : k+n);
        if (j < rows - 1) faces.push(k + n, next, next + n);
      }
    }
    // Viewed from air, the lip and the stone near the waterline are at
    // different radii. Keep the common datum and fit the wet edge to
    // the dry rock below. Ease the recess back to the original
    // interpolation by row four. Do not treat this as a submerged observation.
    // Angles run clockwise in the displayed X,Z plane. The outer shoulders
    // at 22.5 and 37.5 degrees are tapers. Interior anchors are in metres.
    const recess = [[22.5,14.7,.42],[26.25,14.83,1],[30,14.97,1],[33.75,15.45,.89],[37.5,15.45,.36]];
    for (const [degrees, reach, weight] of recess) {
      const col = degrees*n/360;
      const at = j => (j*n+col)*3;
      const range = j => Math.hypot(points[at(j)]-cx, points[at(j)+2]-cz);
      const a = degrees*tau/360;
      const far = range(4);
      for (let j=1; j<4; j++) {
        const k = at(j), f = (j-1)/3;
        const target = reach+(far-reach)*f*f;
        const r = range(j)*(1-weight) + target*weight;
        points[k] = cx + r*Math.cos(a);
        points[k+2] = cz + r*Math.sin(a);
        if (j === 1) points[k+1] = points[k+1]*(1-weight) - .24*weight;
      }
    }
    edgeAt.forEach(([x,z],i)=>points.splice(3*(1+i),3,x,0,z));
    const landing = entry(positions,points,faces,n,coarse);
    // The offline builder needs all the local fits. The viewer only
    // needs a light fallback and the shared entry while the drawing loads.
    if (!coarse) {
      backWall(positions,points,faces,wallStart,reverseStart,1);
      backWall(positions,points,faces,reverseStart,wallEnd,-1);
      // Both newer ranges cross the site chart's last column or approach
      // the opposite meridian. Keep the local chart seam at site +90°.
      backWall(positions,points,faces,slabEnd,morningEnd,-1);
      // The motion panels straddle ±180° on the site chart.
      // Keep their local seam on the quarter turn away from them.
      backWall(positions,points,faces,bedEnd,strataTurn,1);
      // Four shorter panels cross the other chart's seam near site -90°.
      backWall(positions,points,faces,strataTurn,strataEnd,-1);
      // Three small upper ledges lie on each side of the cut.
      backWall(positions,points,faces,strataEnd,crownTurn,1);
      backWall(positions,points,faces,crownTurn,crownEnd,-1);
      backShelf(positions,points,faces);
      backEntry(positions,points,faces);
    }
    backGrate(positions,points,faces,coarse);
    backLine(positions,points,faces,coarse);
    if(coarse)seatFallback(points,faces);
    meetShore(points,faces,n);
    // The two meridians on the cut now include the shared midpoints of
    // refined edges. The section plate and its outline must follow them.
    const used=new Set();
    for(const i of faces) if(Math.abs(points[3*i]-cx)<1e-6) used.add(i);
    const profile=Array.from(used,i=>[cx,points[3*i+1],points[3*i+2]]);
    const angle=p=>Math.atan2(cz-p[2],-level-p[1]);
    profile.sort((a,b)=>angle(a)-angle(b));
    return {positions:points, indices:faces, landing, profile};
  }

  // A cropped illustration of surrounding land. Where the old survey has holes,
  // a lined underlay interpolates between neighboring heights below the sampled faces.
  const extent = 19.5;
  function surround(positions,profile) {
    const rows = 15, n = 160;
    const ground = [], faces = [], ring = [];
    // Eight nearest ground samples, inverse squared horizontal distance.
    function height(x,z) {
      const nearest = [];
      for (let i = land * 3; i < original * 3; i += 3) {
        const d = (x - positions[i])**2 + (z - positions[i+2])**2;
        if (nearest.length === 8 && d >= nearest[7][0]) continue;
        let j = nearest.length;
        while (j && nearest[j-1][0] > d) j--;
        nearest.splice(j,0,[d,positions[i+1]]);
        if (nearest.length > 8) nearest.pop();
      }
      let num = 0, den = 0;
      for (const [d,h] of nearest) {
        const weight = 1 / (.08 + d);
        num += h * weight;
        den += weight;
      }
      return Math.max(.08,num / den - .15);
    }
    // Walk the rim by its own edges, including the recess by the steps.
    const rim=waterline;
    const subdivisions = rim.map(([x,z],i) => {
      const [u,v] = rim[(i+1) % rim.length];
      return Math.max(1,Math.ceil(Math.hypot(u-x,v-z)*n/85));
    });
    for (let i = 0; i < rim.length; i++) {
      const [x,z] = rim[i], [u,v] = rim[(i+1) % rim.length];
      for (let j = 0; j < subdivisions[i]; j++) {
        const f = j / subdivisions[i];
        ring.push([x+(u-x)*f,z+(v-z)*f]);
      }
    }
    const count = ring.length;
    for (let i = 0; i < count; i++) {
      const [x,z] = ring[i];
      const r = Math.hypot(x-cx,z-cz);
      const col=Math.atan2(z-cz,x-cx)*48/Math.PI-1;
      const blend=fade(Math.min(col/.57,(10-col)/2));
      const a=Math.min(9,Math.max(0,Math.floor(col)));
      const reach=k=>dryRadii[a][k]+(dryRadii[a+1][k]-dryRadii[a][k])*(col-a);
      for (let j = 0; j <= rows; j++) {
        let f=1+(extent/r-1)*j/rows;
        if (blend && j && j<rows) {
          const ridge=reach(9);
          const d=j<10 ? reach(j) : ridge+(extent-ridge)*(j-9)/(rows-9);
          f+=(d/r-f)*blend;
        }
        const u=cx+(x-cx)*f, v=cz+(z-cz)*f;
        let y=j ? height(u,v) : 0;
        if (j && j<10 && blend) {
          const upper=fade(5.4-col);
          y+=(levels[j]-y)*blend*(j<7 ? 1 : upper);
        }
        ground.push(u,y,v);
        if (j === rows) continue;
        const k = i*(rows+1)+j, l = (i+1)%count*(rows+1)+j;
        faces.push(k,l,k+1,k+1,l,l+1);
      }
    }
    // Flat section artwork behind the measured mesh. No triangles are added to the GLB.
    const top = [];
    for (const i of [0,profile.length-1]) {
      const z = profile[i][2], end = cz + (i === 0 ? extent : -extent);
      const edge = [];
      for (let j = 1; j <= rows; j++) {
        const v = z + (end-z)*j/rows;
        edge.push([cx,height(cx,v),v]);
      }
      top.push(edge);
    }
    const border = [...profile,...top[1],[cx,-28,cz-extent],[cx,-28,cz+extent],...top[0].reverse()];
    const edge = ring.map((_,i) => {
      const k=(i*(rows+1)+rows)*3;
      return ground.slice(k,k+3);
    });
    return {positions:ground, indices:faces, border, edge};
  }

  // Centerlines of the GLB's two open frames. Each corner begins with twelve
  // points around a tube. The four floats that follow each frame have 86 each.
  function equipment(positions) {
    const rims = [], ties = [];
    function center(start,count) {
      const p = [0,0,0];
      for (let i=start*3; i<(start+count)*3; i++)
        p[i%3] += positions[i] / count;
      return p;
    }
    for (const base of [terrain,terrain+392]) {
      for (let i=0; i<4; i++) {
        const corner=center(base+12*i,12);
        rims.push(...corner,...center(base+12*((i+1)%4),12));
        ties.push(...corner,...center(base+48+86*i,86));
      }
    }
    return {rims,ties};
  }

  // Use all three corners of an observed triangle so a label cannot
  // sit on a hole or a seam. The slab marker is away from the rope.
  function middle(p,triangle) {
    const center=[0,0,0];
    for(const i of triangle) {
      for(let k=0;k<3;k++) center[k]+=p[3*i+k]/3;
    }
    return center;
  }
  const wallPoint=p=>middle(p,[186255,186329,186256]);
  const slabPoint=p=>middle(p,[198256,198257,198244]);
  // BH-022. Tie the marker to one exposed strip, slightly off its
  // shared triangle diagonal so a pick cannot fall between the two faces.
  const grateStart=terrain+2*392;
  function gratePoint(p) {
    const mark=[0,0,0];
    for(const corner of [1,3,5,7]) {
      const k=3*(grateStart+16+corner);
      for(let i=0;i<3;i++) mark[i]+=p[k+i]*(corner<4?.29:.21);
    }
    return mark;
  }

  // Focus on a sampled point central to the deepest 60 cm of visible rock.
  // This is an endpoint for the camera, never a claim about maximum dive depth.
  function lowPoint(p) {
    const visible = i => observed(i / 3) && p[i] <= cx;
    let y = Infinity, x = 0, z = 0, count = 0;
    for (let i = 0; i < 3 * vertices; i += 3)
      if (visible(i)) y = Math.min(y,p[i+1]);
    for (let i = 0; i < 3 * vertices; i += 3) {
      if (!visible(i) || p[i+1] > y+.6) continue;
      x += p[i];
      z += p[i+2];
      count++;
    }
    let closest = Infinity, index;
    for (let i = 0; i < 3 * vertices; i += 3) {
      if (!visible(i) || p[i+1] > y+.6) continue;
      const d = (p[i]-x/count)**2 + (p[i+2]-z/count)**2;
      if (d < closest) {
        closest = d;
        index = i;
      }
    }
    return Array.from(p.subarray(index,index+3));
  }

  // A separate round fixture on the bed. The dark contact is just above
  // the fitted lid. Start on its plane and follow the observed lower strand.
  function fixture() {
    const top=[14.94439,-22.01643,-3.64433];
    const axis=[-.208162,.938928,-.274012];
    const up=axis.map(x=>x/Math.hypot(...axis));
    // A straight strand and a cubic curve share their endpoints. The bow
    // is a fit through several views and can change with line tension.
    const loop=[[14.92621,-22.00794,-3.64532],[14.66939,-21.98304,-3.76075],
      [15.29627,-21.73160,-3.88571],[15.04518,-21.51833,-3.71781]];
    const contact=loop[0];
    const gap=up.reduce((s,v,i)=>s+v*(contact[i]-top[i]),0);
    const base=contact.map((v,i)=>v-gap*up[i]);
    const strand=[base,contact,loop[3],
      [15.119,-21.126,-3.780],[15.486,-19.536,-4.001]];
    // Spot on the upper face, leaving the loop clear of the place pin.
    const mark=[top[0],top[1]-.18*up[2]/up[1],top[2]+.18];
    return {top,up,radius:.2562,height:.31,strand,loop,mark};
  }

  // BH-021. The hanging assembly moved between passes. Connect the
  // estimated endpoints in one taut pose. Preserve the three
  // bar widths and orientations. Positive yaw runs from site +X toward +Z.
  function descent() {
    const buoy=[11.53,.08,-5.75];
    const top=[buoy[0],0,buoy[2]];
    const foot=[10.977,-22.040,-4.947];
    function onLine(y) {
      const t=y/foot[1];
      return [top[0]+t*(foot[0]-top[0]),y,top[2]+t*(foot[2]-top[2])];
    }
    const bars=[], cords=[];
    let from=top;
    for(const [y,length,deg,rise,drop] of [
      [-5.24,.93,89,.78,.77],
      [-11.01,.93,128,.77,.78],
      [-17.04,.87,156,.70,.67]
    ]) {
      const angle=deg*Math.PI/180;
      const center=onLine(y), above=onLine(y+rise), below=onLine(y-drop);
      const at=t=>[center[0]+t*Math.sin(angle),y,center[2]-t*Math.cos(angle)];
      const half=length/2;
      const left=at(-half+.05), right=at(half-.05);
      bars.push({center,above,below,tips:[at(-half),at(half)]});
      cords.push([from,above],[above,left],[above,right],[left,below],[right,below]);
      from=below;
    }
    cords.push([from,foot]);
    // Below the contact with the slab, follow the fitted short bend.
    // Stop at the last visible point under the lip.
    const handle=[10.867,-22.125,-4.886], end=[10.852,-22.273,-4.918];
    const tail=[];
    from=foot;
    for(let j=1;j<=4;j++) {
      const t=j/4, r=1-t;
      const next=foot.map((x,i)=>r*r*x+2*r*t*handle[i]+t*t*end[i]);
      tail.push([from,next]);
      from=next;
    }
    return {buoy,top,foot,bars,cords,tail};
  }

  const api = {bankRevision:2,dryStart,dryEnd,joins,bedding,slabPoint,wallPoint,wallStart,reverseStart,wallEnd,slabEnd,sweepEnd,morningEnd,screeEnd,bedEnd,motionEnd,strataTurn,strataEnd,crownTurn,gratePoint,grateStart,descent,eastEntry,eastFocus,entryEdge, landingFocus, vPoint, contactPoint, lowPoint, surround, extent, guide, source, decode, observed, fixture, digest, size, vertices, faces, underwater, land, original, terrain, terrainFaces, equipment, rim, waterline, lipPoint, cx, cz, section};
  if (typeof module !== 'undefined') module.exports = api;
  else root.BlueHole = api;
})(globalThis);

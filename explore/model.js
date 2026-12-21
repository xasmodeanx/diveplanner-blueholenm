// BH-005, BH-011. One right-handed frame. All positions and controls use metres.
(function (root) {
  'use strict';
  const digest = '33e2b4124ecf4edd70c9310ecd0027627e471ed26192c9aff7c81a62e93580b6';
  const size = 8201048, vertices = 232246, faces = 373657;
  const wallStart = 179761, reverseStart = 194097, wallEnd = 197451;
  const slabEnd = 200506, sweepEnd = 208914, morningEnd = 214225;
  const screeEnd = 226188, bedEnd = 229077;
  const terrain = 231363, terrainFaces = 371971;
  const land = 97118, original = 100422;
  const underwater = i => i < 93665 || (i >= original && i < terrain);
  // A quarter turn about Y for the central cut. Preserve every length and handedness.
  const plan = (x,z) => [z,-x];

  // A pinned, local GLB profile. Accept no external resources, transforms or alternate scenes.
  async function decode(buffer) {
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
  const rim=reference.slice(0,31).concat(bank.map(([x,z])=>[x,z]),
    [[6.28,6.61],[7.12,6.75]],reference.slice(37));

  // Intersect only actual triangle edges. Do not close gaps or bridge adjacent observations.
  function section({positions:p,indices:f}, radius = Infinity) {
    const lines = [];
    // Equipment is clipped with the scene. Gold is reserved for the terrain.
    for (let i = 0; i < Math.min(f.length,3 * terrainFaces); i += 3) {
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
  const entryEdge = [1.466,.0235];
  const landingFocus = [.6,-1.25,1.18];
  const vPoint = p => Array.from(p.slice(3*115822,3*115823));
  // BH-020. A projecting concrete entry through the east wall. The local
  // x axis runs along its front, positive toward the high ledge. The four
  // corners fit both recordings as one level rectangle. All in metres.
  const eastFocus = [6.020,.765,5.561];
  function eastEntry() {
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
    return {positions,indices,stone};
  }

  // BH-019. The stair fit ends at the last nosing. One more riser joins
  // the concrete. Two views constrain the outer edge on an assumed level
  // plane. The ends, depth of the fascia and rock below are illustrative.
  // Coordinates here are in the display frame [site Z, Y, -site X].
  function entry(p, points, faces, n) {
    const at = i => Array.from(p.slice(3*i,3*i+3));
    const stair = [at(97096),at(97097)];
    const [a,b] = stair.map(([x,y,z])=>[x-.00318,y-.17750,z+.00513]);
    const middle = (a,b,f) => a.map((v,i)=>v+(b[i]-v)*f);
    const edge = (i,z) => {
      const [x,t]=rim[i], [u,v]=rim[i+1];
      return [x+(u-x)*(z-t)/(v-t),z];
    };
    // Follow the actual rim corners either side of the stair recess. A
    // direct strip to the first rock row would cut across the lower tread.
    const lip = [rim[33],edge(32,4),rim[32],edge(31,1.94),rim[31],
      rim[30],rim[29],rim[28],rim[27]];
    lip.forEach(([x,z],j)=>points.splice(3*(38+j),3,x,0,z));
    const back = lip.slice(1,8).map(([x,z],i)=>[x,i<5?a[1]:b[1],z]);
    back[6]=b;
    const inside = back.slice(0,4).concat([a,middle(a,b,.5),b]);
    const outer = inside.map(([,y,z])=>[entryEdge[0]+entryEdge[1]*z,y,z]);
    const underside = outer.map(([x,y,z])=>[x,y-.14,z]);
    const more = v => {points.push(...v);return points.length/3-1;};
    const wall = back.map(more), toe = underside.map(more);
    const riser = more(a), mid = more(inside[5]);
    for(let i=0;i<6;i++) {
      const k=39+i, q=k+n;
      faces.push(k,k+1,wall[i],wall[i],k+1,wall[i+1]);
      faces.push(toe[i],toe[i+1],q,q,toe[i+1],q+1);
    }
    // Return under the fitted steps. The opaque deck meets this perimeter.
    faces.push(wall[3],wall[4],riser, riser,wall[4],wall[5],
      riser,wall[5],mid, mid,wall[5],wall[6]);
    // Left and right shoulders taper back to the adjoining rock.
    const shoulder = more([1.63,-1.5,4.34]);
    faces.push(37+n,38,shoulder, 37+n,shoulder,38+n);
    faces.push(38,39,wall[0], 38,wall[0],shoulder, shoulder,wall[0],toe[0],
      shoulder,toe[0],38+n, 38+n,toe[0],39+n);
    faces.push(45,46,wall[6], wall[6],46,46+n, wall[6],46+n,toe[6], toe[6],46+n,45+n);

    const positions=[], indices=[];
    function quad(A,B,C,D) {
      const j=positions.length/3;
      positions.push(...A,...B,...C,...D);
      indices.push(j,j+2,j+1, j+2,j+3,j+1);
    }
    for(let i=0;i<6;i++) {
      quad(inside[i],inside[i+1],outer[i],outer[i+1]);
      quad(outer[i],outer[i+1],underside[i],underside[i+1]);
    }
    // Two ends between the front of the deck and the wall shoulders.
    for (const i of [0,6]) {
      const j=positions.length/3;
      positions.push(...inside[i],...outer[i],...underside[i]);
      if(i===0) indices.push(j,j+2,j+1);
      else indices.push(j,j+1,j+2);
    }
    quad(stair[0],stair[1],a,b);
    return {positions,indices};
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
  function backGrate(positions, points, faces) {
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
      if (!underwater(i) || positions[k+1]>-23 || positions[k+2]<6) continue;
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

  // Build only the lined illustration under the V. Use a local tangent
  // chart on the shelf, independent of the live camera. The original grid
  // undershoots this overhanging edge when seen from above.
  function backShelf(positions, points, faces) {
    const [x0,y0,z0] = vPoint(positions);
    const length = Math.hypot(1,.61,.43), axis = Math.hypot(1,.43);
    function project(x,y,z) {
      x-=x0; y-=y0; z-=z0;
      return [(.43*x+z)/axis, (-.61*x+axis*axis*y+.61*.43*z)/(length*axis),
        (x+.61*y-.43*z)/length];
    }
    const local = contacts.map(([x,y,z])=>project(z/1000,y/1000,-x/1000));
    for(let i=0;i<terrain;i++) {
      const k=3*i, x=positions[k], y=positions[k+1], z=positions[k+2];
      if(Math.abs(x-x0)>2.5 || Math.abs(y-y0)>2.5 || Math.abs(z-z0)>2.5 || !underwater(i)) continue;
      const p=project(x,y,z);
      if(p[0]**2+p[1]**2 < 1.8**2 && Math.abs(p[2])<1.8) local.push(p);
    }
    // Ease one row of the interpolated shoulder before projecting it.
    // Otherwise neighbouring grid faces turn back on each other at the V.
    points[3*(3*96+39)+1]+=.16;
    const chart=refine(points,faces,project,(r,u,v)=>{
      if (r>1.68**2 || Math.abs(u[2]+v[2])>5) return 0;
      return r<1.10**2 ? .072 : .135;
    });
    // Fit behind nearby controls. Turn back smoothly towards the old wall
    // where rock support runs out. These are drawing offsets, not survey data.
    chart.forEach(([u,v,w],i)=>{
      const radius=Math.hypot(u,v);
      if (radius>=1.42 || Math.abs(w)>=2.2) return;
      let near=Infinity, limit=Infinity;
      for(let j=0;j<local.length;j++) {
        const p=local[j], d=(p[0]-u)**2+(p[1]-v)**2;
        if (d>.56**2) continue;
        near=Math.min(near,d);
        limit=Math.min(limit,p[2]+1.9*Math.sqrt(d));
      }
      if (!Number.isFinite(near)) return;
      limit-=1.7*Math.max(0,Math.sqrt(near)-.05);
      const t=fade((1.42-radius)/.48)*fade((.50-Math.sqrt(near))/.32)*fade((2.2-Math.abs(w))/.6);
      const dz=t*(limit-.10-w)/length;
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
  function backLine(positions,points,faces) {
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
      if(dx*dx+dy*dy+dz*dz<=.42**2 && underwater(k/3))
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

  // Construction lines for orientation only. Each column starts on the approximate
  // opening. Angular samples from inside the pool accommodate overhangs. Keep the
  // original surface buffer entirely separate from this smooth, hatched estimate.
  function guide(positions) {
    const n = 96, rows = 36, level = 9, tau = 2 * Math.PI;
    const start = [], angles = [], bins = Array.from({length:n * (rows + 1)}, () => []);
    for (let i = 0; i < n; i++) {
      const dx = Math.cos(tau * i / n), dz = Math.sin(tau * i / n);
      let radius = Infinity;
      rim.forEach(([x,z],k) => {
        const [u,v] = rim[(k + 1) % rim.length];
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
      if (!underwater(k / 3)) continue;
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
        if (j===0 && i>=38 && i<=45) continue; // Replaced by the fitted stair recess.
        const next = (i + 1) % n + j * n;
        // The bottom ring converges at a single pole. Share its index so
        // adjacent triangles also share each midpoint when we refine them.
        if (j < rows) faces.push(k, next, j===rows-1 ? rows*n : k+n);
        if (j < rows - 1 && !(j===0 && i===37)) faces.push(k + n, next, next + n);
      }
    }
    // Viewed from air, the lip and the stone near the waterline are at
    // different radii. Keep the top edge and the common datum. Fit only the
    // first illustrated row slightly below it. Ease back to the original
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
    const landing = entry(positions,points,faces,n);
    backWall(positions,points,faces,wallStart,reverseStart,1);
    backWall(positions,points,faces,reverseStart,wallEnd,-1);
    // Both newer ranges cross the site chart's last column or approach
    // the opposite meridian. Keep the local chart seam at site +90°.
    backWall(positions,points,faces,slabEnd,morningEnd,-1);
    // The motion panels straddle ±180° on the site chart.
    // Keep their local seam on the quarter turn away from them.
    backWall(positions,points,faces,bedEnd,terrain,1);
    backShelf(positions,points,faces);
    backGrate(positions,points,faces);
    backLine(positions,points,faces);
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
      for (let j = 0; j <= rows; j++) {
        const f = 1 + (extent/r-1) * j/rows;
        const u = cx+(x-cx)*f, v = cz+(z-cz)*f;
        ground.push(u,j ? height(u,v) : 0,v);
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
    const visible = i => underwater(i / 3) && p[i] <= cx;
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

  const api = {slabPoint,wallPoint,wallStart,reverseStart,wallEnd,slabEnd,sweepEnd,morningEnd,screeEnd,bedEnd,gratePoint,grateStart,descent,eastEntry,eastFocus,entryEdge, landingFocus, vPoint, lowPoint, surround, extent, guide, decode, digest, size, vertices, faces, underwater, land, original, terrain, terrainFaces, equipment, rim, cx, cz, section};
  if (typeof module !== 'undefined') module.exports = api;
  else root.BlueHole = api;
})(globalThis);

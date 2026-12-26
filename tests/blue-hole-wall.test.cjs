'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {createHash} = require('node:crypto');
const {gunzipSync,inflateRawSync,gzipSync} = require('node:zlib');
const {runInNewContext} = require('node:vm');
const model = require('../explore/model.js');
const {read} = require('../tools/wall-coverage.cjs');
const {width,height,step,clips,hit,screen,connected,matchesRadius} = require('../tools/wall-projection.cjs');
const {pack,broad,addContrast} = require('../tools/pack-wall.cjs');
const bytes = readFileSync(join(__dirname,'../explore/wall.bin'));
const hash = data => createHash('sha256').update(data).digest('hex');

test('BH-023 · a good center alone cannot rule out a second sheet or corner', () => {
  // Competitor 80 mm farther at the center. The sheets close by
  // 160 mm per angular pixel, so their edges could share a color.
  const r=10;
  const plane=(x,y)=>[r+.08-.08*x,x*r*step,.02*y];
  const second=[plane(-1,-1),plane(1,-1),plane(0,2)];
  assert(Math.abs(hit(second).r-r-.08)<1e-9);
  assert(clips(second,r,80,0));
  assert(!clips(second,r,-80,0));
  const edge=(x,y)=>[r+.01,x*r*step,.02*y];
  const corner=[edge(.45,.45),edge(.58,.46),edge(.50,.61)];
  assert.equal(hit(corner),undefined);
  assert(clips(corner,r,0,0));
  const far=corner.map(([z,x,y])=>[z*1.9,x*1.9,y]);
  assert(!clips(far,r,0,0));
  assert(clips(far),'even a distant corner across this wedge blocks illustrated detail');
  assert(!clips(corner.map(([z,x,y])=>[z,x*2,y]),r,0,0));
  assert.equal(hit(corner.map(()=>corner[0])),undefined);
});

test('BH-023 · the lighting filter respects disconnected, folded and point contacts', () => {
  const mesh={
    positions:[0,0,0, 1,0,0, 0,1,0, 1,1,0, 0,1,1,
      0,0,.01, 1,0,.01, 0,1,.01, 2,1,0, 1,2,0],
    indices:[0,1,2, 2,1,3, 3,2,4, 5,6,7, 3,8,9]
  };
  const same=connected(mesh,false);
  assert(same(0,1));
  assert(!same(1,2),'right angle');
  assert(!same(0,3),'separate plane');
  assert(!same(1,4),'one common point');
});

function singleMember(data) {
  const maxOutputLength=4*1024*936+4*516*276;
  assert.equal(data.toString('hex',0,10),'1f8b0800000000000203','fixed header without metadata');
  const deflate=inflateRawSync(data.subarray(10),{info:true,maxOutputLength});
  assert.equal(deflate.engine.bytesWritten+18,data.length,'one stream and one trailer');
  return gunzipSync(data,{maxOutputLength});
}
test('BH-023 · wall package has one plain member without a second payload', () => {
  const second=Buffer.concat([bytes,gzipSync('')]);
  assert.deepEqual(gunzipSync(second),singleMember(bytes));
  assert.throws(()=>singleMember(second),/one stream/);
  const changed=Buffer.from(bytes);
  changed[3]=8;
  assert.throws(()=>singleMember(changed),/metadata/);
});
function checkAtlas(plane) {
  assert.equal(plane.length,516*276*4);
  const fallback=Buffer.alloc(5600), counts=[[0,0],[0,0]];
  for(let y=0;y<276;y++) {
    const row=plane.subarray(y*2064,(y+1)*2064);
    if(y>=116 && y<144)row.copy(fallback,(y-116)*200,162*4,212*4);
    for(let x=0;x<258;x++) {
      const a=x*4,b=a+258*4;
      const bed=y>=115&&y<275&&x>=1&&x<=160;
      const wall=y<112;
      const old=y>=116&&y<144&&x>=162&&x<212;
      if(bed||wall) {
        const alpha=row[a+3];
        assert.equal(row[b+3],alpha);
        if(alpha&&(bed||x>0&&x<257))counts[+bed][+(alpha===255)]++;
        for(const offset of [a,b])assert(Math.max(row[offset],row[offset+1],row[offset+2])<=alpha);
      }else{
        if(!old)assert.equal(row.readUInt32LE(a),0,'unoccupied color');
        assert.equal(row.readUInt32LE(b),0,'unoccupied contrast');
      }
    }
    if(y<112)for(const i of [0,1032]){
      assert.equal(row.readUInt32LE(i),row.readUInt32LE(i+256*4));
      assert.equal(row.readUInt32LE(i+257*4),row.readUInt32LE(i+4));
    }
  }
  assert.deepEqual(counts,[[9117,17238],[6243,8472]]);
  // Independent expected value from the three source grids, before
  // quantization and the last bilinear lookup at the line foot.
  const point=[10.977,-4.947];
  const u=(16-point[1])/40,v=(point[0]+8)/40;
  const x=.5+160*u,y=114.5+160*v;
  const rgb=[0,0,0,0];
  for(const i of [84,85])for(const j of [190,191])for(let k=0;k<4;k++)
    rgb[k]+=plane[4*(516*j+i)+k]*(1-Math.abs(i-x))*(1-Math.abs(j-y));
  [61,87,87,255].forEach((n,k)=>assert(Math.abs(n-rgb[k])<=2));
  assert.equal(hash(fallback),'5bcc06a16911644ecf49cd844cb9cdbfb6dd57bd9b0afc27226756f522c4486c');
  return fallback;
}
test('BH-023 · missing contrast falls back independently and disagreement lowers support',()=>{
  const {fieldFor,atlas}=require('../tools/wall-tones.cjs');
  function patch(map,level,source,r,g,b,w,a=4,c=5,d=6) {
    const [nx,ny]=(map?[10,10]:[16,7]).map(t=>t<<level);
    const nodes=[];
    for(let i=nx-4;i<nx+4;i++)for(let j=ny-4;j<ny+4;j++)nodes.push([i,j,r,g,b,w,a,c,d,14,8,5]);
    return {map,level,source,nodes};
  }
  const base=patch(1,0,0,20,56,72,195,3,7,3);
  const middle=patch(1,1,1,48,60,78,200,5,6,8);
  const fine=patch(1,2,0,50,72,76,218,8,9,0);
  const sample=fieldFor(1,[base,middle,fine]);
  assert.deepEqual([...sample(.5,.5)].map(Math.round),[50,72,76,1,8,9,8]);
  assert(sample(.92,.5).every(n=>n===0),'absent swatches');
  const a=patch(0,2,0,146,206,234,177), b=patch(0,2,1,50,56,78,220);
  const strong=fieldFor(0,[a])(.5,.5),weak=fieldFor(0,[a,b])(.5,.5);
  assert.equal(strong[3],1);
  assert(weak[3]>0&&weak[3]<.06,'two conflicting recordings');
  const node=[0,6,32,104,112,242,0,9,7,12,2,3];
  const field=map=>fieldFor(map,[{map,level:0,source:1,nodes:[node]}]);
  const cyc=field(0);
  assert(cyc(0,6.5/14)[3]>0);
  assert.deepEqual(cyc(0,6.5/14),cyc(1,6.5/14));
  assert(field(1)(1,6.5/20).every(n=>n===0),'bed has no seam');
  for(const [i,v] of [[0,32],[1,14],[2,-1],[3,256],[5,0],[8,8.1],[9,9]]) {
    const bad=node.slice();bad[i]=v;
    assert.throws(()=>fieldFor(0,[{...a,level:0,nodes:[bad]}]));
  }
  assert.throws(()=>fieldFor(0,[{...a,nodes:[node,node]}]));
  assert.throws(()=>fieldFor(0,[a,a]));
  assert.throws(()=>atlas([{...b,map:2}],Buffer.alloc(5600)));
  assert.throws(()=>atlas([],Buffer.alloc(5599)));
});

test('BH-023 · finer radius check applies only to signed contrast',()=>{
  for(const sign of [-1,1]) {
    assert(matchesRadius(10,10+sign*.0005,1));
    assert(!matchesRadius(10,10+sign*.00052,1));
    assert(!matchesRadius(10,10+sign*.0008,1));
    assert(matchesRadius(10,10+sign*.0008,86));
    assert(!matchesRadius(10,10+sign*.0012,86));
  }
  assert(!matchesRadius(10,NaN,1));
  assert(!matchesRadius(.499,.499,1));
});

// BH-023. Preserve the older field, even its fully neutral samples.
test('BH-023 · one correction per cell, only on the supported part of the earlier wall',()=>{
  const start=550*width;
  const rock=Buffer.alloc((start+5)*8), extra=Buffer.alloc(rock.length);
  const at=i=>8*(start+i);
  const first=new Int32Array(rock.length/8);
  first[start+1]=315150;
  first[start+2]=315149;
  const sample=[126,128,128,1,22,180,126,115], neutral=[128,128,128,111,22,180,124,112];
  for(let i=-1;i<4;i++)extra.set(sample,at(i));
  extra[at(3)]=128;
  rock.set(neutral,at(0));
  assert.deepEqual(addContrast(rock,extra,first),{shallow:1,later:1,neutral:1,overlap:1,added:1});
  assert.deepEqual([...rock.subarray(at(0),at(1))],neutral);
  assert.deepEqual([...rock.subarray(at(2),at(3))],sample);
  for(const i of [-1,1,3,4])assert.equal(rock.readBigUInt64LE(at(i)),0n);
  assert.throws(()=>addContrast(rock,extra,first),/Reserved/);
  const empty=Buffer.alloc(8);
  assert.throws(()=>addContrast(empty,Buffer.from(neutral),[0]),/Invalid contrast/);
  assert.throws(()=>addContrast(empty,Buffer.alloc(7),[0]),/Mismatched/);
});

function unpack() {
  const detail=singleMember(bytes);
  assert.equal(hash(detail),'154dc3fb5484a584a4e261a6e5bc09d377ab359262fbc0b1be8267b64bd005d1');
  const raw=detail.subarray(0,3833856),wash=checkAtlas(detail.subarray(3833856));
  assert.equal(wash.length,5600);
  let count=0;
  for(let y=0;y<28;y++){
    const row=wash.subarray(y*200,(y+1)*200);
    assert.equal(row.readUInt32LE(0),row.readUInt32LE(192));
    assert.equal(row.readUInt32LE(196),row.readUInt32LE(4));
    for(let j=4;j<196;j+=4) {
      const weight=row[j+3];
      assert(Math.max(row[j],row[j+1],row[j+2])<=weight);
      if(weight){count++;assert(y>=4&&y<=22);}
    }
  }
  assert.equal(count,387);
  assert.equal(raw.length,3833856);
  assert(raw.length<=1024*1024*4);
  assert.equal(hash(raw),'776dc06762b44896b8dc78cd308ad8e47628d66f87e6479fd7464a6b8eb328b6');
  const layers=[];
  let tile=0;
  for(let k=0;k<2;k++) {
    const result=Buffer.alloc(width*height*8);
    for(let y=0;y<height;y+=8)for(let x=0;x<width;x+=8){
      const offset=4*(y/8*512+x/8)+2*k;
      const column=raw[offset]-1,row=raw[offset+1]-1;
      if(column<0){assert.equal(row,-1);continue;}
      assert(column<64 && row>=0 && 88+8*(row+1)<=raw.length/(4*1024));
      assert.equal(64*row+column,tile++);
      let uses=0;
      for(let j=0;j<8;j++){
        const start=4*(1024*(88+8*row+j)+16*column);
        const dest=8*((y+j)*width+x);
        raw.copy(result,dest,start,start+64);
        for(let o=start;o<start+64;o+=8){
          if(raw[o+3])uses++;
          else assert.equal(raw.readBigUInt64LE(o),0n);
        }
      }
      assert(uses);
    }
    layers.push(result);
  }
  assert.equal(tile,6780);
  assert(raw.equals(pack(layers).raw),'no stray bytes in the lookup table or unused tiles');
  return layers;
}

test('BH-018, BH-023 · all retained wall samples still resolve to the intended surface', async () => {
  const [rock,estimate]=unpack(), mesh=await read();
  // The shader reaches underwater rock after separate equipment, stair
  // and land branches. No dry-ground vertex may slip into that path.
  for(let i=0;i<model.terrain;i++) {
    if(!model.underwater(i) && (i<model.land-22 || i>=model.land))
      assert(mesh.positions[i*3+1]>=-.065);
  }
  for(let i=0;i<3*model.terrainFaces;i+=3) {
    const a=model.underwater(mesh.indices[i]);
    assert(a===model.underwater(mesh.indices[i+1]) && a===model.underwater(mesh.indices[i+2]));
  }
  const verify=(source,known,kept,strict)=>{
    const saved=hash(source);
    const result=screen(known?mesh:model.guide(mesh.positions),known,source,known?null:mesh);
    assert.equal(result.report.input,kept);
    assert.equal(result.report.kept,kept);
    assert.equal(result.report.strict,strict);
    assert.equal(hash(source),saved,'unchanged slopes and masks');
    return result.first;
  };
  // Undo just the new signed contrast and recover the exact decoded RGB,
  // ranges and slopes of the base layer on this registration.
  assert.equal(hash(rock),'3187e37fb014462c25b72abe38a41f7020e25d515f0806cfda2113444e8e6fba');
  assert.equal(hash(estimate),'262bfd2ade106971ad531a63d399ffa42b6f243b0f6071337bf2201266c26552');
  const faces=verify(rock,true,153607,11593);
  const ids=[];
  let low=255, high=0;
  for(let i=0;i<rock.length;i+=8) {
    assert.notEqual(estimate[i+3],1);
    if(rock[i+3]!==1)continue;
    const x=i/8%width,y=Math.floor(i/8/width);
    assert(x+.5>width/24 && x+.5<width-width/24 && y>=550 && y<1110);
    assert(faces[i/8]>=0 && faces[i/8]<315150);
    assert(rock[i]!==128 && rock[i+1]===128 && rock[i+2]===128);
    low=Math.min(low,rock[i]);high=Math.max(high,rock[i]);
    ids.push(i/8);
    rock.fill(0,i,i+8);
  }
  assert.deepEqual([low,high,ids.length],[105,151,9623]);
  const packed=Buffer.alloc(ids.length*4);
  ids.forEach((id,i)=>packed.writeUInt32LE(id,4*i));
  assert.equal(hash(packed),'f3481b2a4036a11bbfee64dd46099e004d9bbe124ddc342d04fd623c2cb63947');
  assert.equal(hash(rock),'c3a968865187e1d79b05010fb9f164163937151b459ac04d8a5ad2eb3c4c940a');
  const old=pack([rock,estimate]);
  const wash=singleMember(bytes).subarray(3833856);
  assert.equal(hash(Buffer.concat([old.raw,wash])),'ac33a8ed8c50fc948a6124758289fe440bdf9b5b1bb79c9997d1ad693b814deb');
  const seam=[0,0];
  for(let y=0;y<height;y++)for(let k=0;k<2;k++)
    if(rock[8*(y*width+k*(width-1))+3])seam[k]++;
  assert.deepEqual(seam,[172,192]);
  // These two neighbors passed both range tests but are on separate
  // ledges with different normals. Keep them out of each other's average.
  const a=935*width+3698,b=934*width+3697;
  assert(rock[a*8+3] && rock[b*8+3]);
  assert.deepEqual([faces[a],faces[b]],[106586,46283]);
  assert(!connected(mesh,true)(faces[a],faces[b]));
  verify(estimate,false,25082,2937);
});

test('BH-023 · low weight and missing tones cannot produce a bright seam', () => {
  const b=broad([[0,10,255,0,0,39],[47,10,0,255,0,190],[1,10,0,0,182,90]]);
  const row=b.subarray(2000,2200);
  assert.deepEqual([...row.subarray(0,12)],[0,190,0,190,39,0,0,39,0,0,64,90]);
  assert.deepEqual([...row.subarray(192)],[0,190,0,190,39,0,0,39]);
  assert(row.subarray(12,192).every(x=>x===0));
  assert.throws(()=>broad([[1,0,1,1,1,1]]));
  assert.throws(()=>broad([[1,8,1,1,1,1],[1,8,2,2,2,2]]));
});

function textureModule(overrides={}) {
  let freed=0,expire;
  const context={Blob,crypto,AbortController,DecompressionStream,
    clearTimeout:()=>{expire=null;},setTimeout:f=>{expire=f;},...overrides};
  runInNewContext(readFileSync(join(__dirname,'../explore/wall.js'),'utf8'),context);
  const T={
    Vector2:class {constructor(){this.set(0,0);}set(x,y){this.x=x;this.y=y;}},
    DataTexture:class {constructor(data,w,h){this.image={data,w,h};}dispose(){freed++;}},
    NearestFilter:100,LinearFilter:101
  };
  return {freed:()=>freed,expire:()=>expire(),create:(params={},m=model)=>
    context.SpringWall.create(T,{capabilities:{precision:'highp',maxTextureSize:2048,maxTextures:8,...params}},m)};
}

test('BH-008 · unsupported precision, capacity, decompression or terrain uses existing colors', () => {
  const {create}=textureModule();
  assert.equal(create({precision:'mediump'}),null);
  assert.equal(create({maxTextureSize:512}),null);
  assert.equal(create({maxTextures:2}),null);
  assert.equal(create({}, {digest:'earlier'}),null);
  assert.equal(textureModule({DecompressionStream:undefined}).create(),null);
});

test('BH-008 · a stale, corrupt, late or released texture cannot replace the scene', async () => {
  for(const mode of ['good','early','length','altered','decode','timeout','released']){
    const api=textureModule();
    const layer=api.create(), {wallStep,wallTiles}=layer.uniforms;
    let signal,request,draws=0,reads=0;
    await layer.load(async (name,ref,s)=>{
      signal=s;
      request=[name,ref.size,ref.digest];
      if(mode==='early')throw Error('Network interrupted');
      if(mode==='length')return bytes.subarray(1);
      if(mode==='altered')return Buffer.from(bytes).fill(bytes[9]^1,9,10);
      return bytes;
    }, async (stream,length)=>{
      const pixels=new Uint8Array(await new Response(stream).arrayBuffer());
      reads++;
      if(mode==='decode')pixels[length-1]^=1;
      if(mode==='timeout')api.expire();
      if(mode==='released')layer.dispose();
      return pixels;
    },()=>draws++);
    assert.deepEqual(request,['wall.bin',bytes.length,hash(bytes)]);
    assert.equal(reads,['early','length','altered'].includes(mode)?0:1);
    assert.equal(draws,mode==='good'?1:0);
    assert.equal(signal.aborted,['timeout','released'].includes(mode));
    if(mode==='good'){
      const t=wallTiles.value,wash=layer.uniforms.wallWash.value;
      assert.deepEqual([wash.image.w,wash.image.h,wash.image.data.length],[516,276,569664]);
      assert.deepEqual([wash.magFilter,wash.minFilter,wash.generateMipmaps,wash.flipY,wash.premultiplyAlpha],
        [101,101,false,false,false]);
      assert.deepEqual([t.image.w,t.image.h,t.image.data.length],[1024,936,3833856]);
      assert.deepEqual([t.magFilter,t.minFilter,t.generateMipmaps,t.flipY,t.premultiplyAlpha],
        [100,100,false,false,false]);
      assert.deepEqual([wallStep.value.x,wallStep.value.y],[1/1024,1/936]);
    }else assert.equal(wallTiles.value,null);
    layer.dispose();layer.dispose();
    assert.equal(wallTiles.value,null);
    assert.equal(wallStep.value.x,0);
    assert.equal(layer.uniforms.wallWash.value,null);
    assert.equal(api.freed(),mode==='good'?2:0);
  }
});

// The planner can reopen the same scene after graphics loss. Exercise the
// real loading path through its first attempt to allocate a new canvas.
test('BH-008, BH-014 · stale model reads cannot mount or evict a different revision',async()=>{
  const requests=[],decoded=[],mounted=[];
  const ctx={AbortController,setTimeout,clearTimeout,THREE:{OrbitControls:{}},
    SpringGround:{},createSpringLandscape(){},buildBasin(){},
    document:{createElement(type){mounted.push(type);throw Error('Reached mount');}},
    fetch:url=>new Promise((resolve,reject)=>requests.push({url,resolve,reject}))};
  runInNewContext(readFileSync(join(__dirname,'../explore/controller.js'),'utf8'),ctx);
  function choose(id) {
    ctx.BlueHole={...model,size:1,digest:id.repeat(64),decode:b=>{
      assert.equal(new Uint8Array(b)[0],id.charCodeAt(0));
      decoded.push(id);
      return {};
    }};
  }
  function finish(i,id) {
    assert(requests[i].url.endsWith('?revision='+id.repeat(12)));
    requests[i].resolve(new Response(Uint8Array.of(id.charCodeAt(0))));
  }
  const open=reason=>assert.rejects(ctx.SpringScene.open(),reason);
  choose('a');
  const a=open(/model changed/);
  choose('b');
  const b=open(/Reached mount/);
  finish(1,'b');await b;
  finish(0,'a');await a;
  assert.deepEqual(mounted,['canvas']);
  assert.deepEqual(decoded,['b','a']);
  await open(/Reached mount/);
  assert.equal(requests.length,2);
  choose('c');
  const late=open(/offline/);
  choose('d');
  const good=open(/Reached mount/);
  finish(3,'d');await good;
  requests[2].reject(Error('offline'));await late;
  await open(/Reached mount/);
  assert.equal(requests.length,4);
  choose('e');
  const failed=open(/offline/);
  requests[4].reject(Error('offline'));await failed;
  const retry=open(/Reached mount/);
  finish(5,'e');await retry;
  assert.deepEqual(decoded,['b','a','d','e']);
  assert.deepEqual(mounted,Array(5).fill('canvas'));
  // An older script can present the right GLB with the wrong drawing
  // contract. It must not clear the canvas and try a NaN draw range.
  delete ctx.BlueHole.bedding;
  await open(/Incompatible basin model/);
  assert.equal(mounted.length,5);
  assert.equal(requests.length,6);
});

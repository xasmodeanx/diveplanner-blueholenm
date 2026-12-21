'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {createHash} = require('node:crypto');
const {gunzipSync,inflateRawSync,gzipSync} = require('node:zlib');
const {runInNewContext} = require('node:vm');
const model = require('../explore/model.js');
const {read} = require('../tools/wall-coverage.cjs');
const {width,height,step,clips,hit,screen,connected} = require('../tools/wall-projection.cjs');
const {pack,broad} = require('../tools/pack-wall.cjs');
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
  const maxOutputLength=4*1024*944+5600;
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
function unpack() {
  const detail=singleMember(bytes);
  assert.equal(hash(detail),'dd627efeb8d86cca51e18f0ae95094f39cf39ce8b4402ccf981284020eb59579');
  const raw=detail.subarray(0,3866624),wash=detail.subarray(3866624);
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
  assert.equal(raw.length,3866624);
  assert.equal(hash(raw),'dbd9d1e2a7ee1183c5c5b1fd3d9af70127087de5f8eea27a023db22bf17f17db');
  const layers=[];
  let tile=0;
  for(let k=0;k<2;k++) {
    const result=Buffer.alloc(width*height*8);
    for(let y=0;y<height;y+=8)for(let x=0;x<width;x+=8){
      const offset=4*(y/8*512+x/8)+2*k;
      const column=raw[offset]-1,row=raw[offset+1]-1;
      if(column<0){assert.equal(row,-1);continue;}
      assert(column<64 && row>=0 && row<107);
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
  assert.equal(tile,6836);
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
  const faces=verify(rock,true,146171,11714);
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
  verify(estimate,false,41729,10583);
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
      assert.deepEqual([wash.image.w,wash.image.h,wash.image.data.length],[50,28,5600]);
      assert.deepEqual([wash.magFilter,wash.minFilter,wash.generateMipmaps,wash.flipY,wash.premultiplyAlpha],
        [101,101,false,false,false]);
      assert.deepEqual([t.image.w,t.image.h,t.image.data.length],[1024,944,3866624]);
      assert.deepEqual([t.magFilter,t.minFilter,t.generateMipmaps,t.flipY,t.premultiplyAlpha],
        [100,100,false,false,false]);
      assert.deepEqual([wallStep.value.x,wallStep.value.y],[1/1024,1/944]);
    }else assert.equal(wallTiles.value,null);
    layer.dispose();layer.dispose();
    assert.equal(wallTiles.value,null);
    assert.equal(wallStep.value.x,0);
    assert.equal(layer.uniforms.wallWash.value,null);
    assert.equal(api.freed(),mode==='good'?2:0);
  }
});

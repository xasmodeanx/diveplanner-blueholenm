'use strict';
// BH-026. Build only. Supply the actual displayed survey, observation
// mask, construction guide and equipment controls to build-joins.py.
const fs = require('node:fs');
const path = require('node:path');
const {read} = require('./wall-coverage.cjs');
const model = require('../explore/model.js');

async function exportRanges(folder) {
  if (require('node:os').endianness()!=='LE') throw Error('Use a little-endian build host');
  const write = (name,data) => fs.writeFileSync(path.join(folder,name),data,{flag:'wx'});
  const data = await read();
  const guide = model.guide(data.positions);
  write('observed',Uint8Array.from({length:model.vertices},(_,i)=>Number(model.observed(i))));
  write('positions',data.positions);
  write('faces',new Uint32Array(data.indices));
  write('guide',new Float32Array(guide.positions));
  write('triangles',new Uint32Array(guide.indices));
  const {foot,tail} = model.descent();
  const {top,up} = model.fixture();
  write('controls.json',JSON.stringify({
    ...model.bedding,center:[model.cx,-9,model.cz],marker:model.gratePoint(data.positions),
    foot,tip:tail.at(-1)[1],lid:top,axis:up
  }));
}

if (require.main===module) exportRanges(process.argv[2]).catch(error=>{
  console.error(error);
  process.exitCode=1;
});

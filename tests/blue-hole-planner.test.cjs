// BH-015–017. The Juniper exports and the site-bound browser factories run together.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const PlanLimits = require('../src/clearance.js');
const Juniper = require('../src/outing.js');
function site(checks = PlanLimits) {
  const scripts = ['src/itinerary.js','src/outing.js','explore/spring.js','explore/guide.js'];
  const source = scripts.map(path => readFileSync(join(__dirname,'..',path),'utf8')).join('\n');
  return vm.runInNewContext(source + '\n;({ ...Spring, when: DiveGuide.when })', {
    PlanLimits:checks, structuredClone, TextEncoder, TextDecoder, btoa, atob,
  });
}
const spring = site();
const { invitation, standard, itinerary } = spring;
const eq = (a,b) => assert(Math.abs(a-b)<1e-5, a+' vs '+b);
const demo = () => ({...structuredClone(standard), date:'2027-03-09', time:'04:30',
  host:'', message:'', meet:'Colorado Springs shop'});
const equipment = (waterL=12,litresMin=18,startBar=210) => ({
  title:'Synthetic diver', diver:{tank:{waterL},rate:{litresMin},startBar},
});
const proposed = (a,team=[equipment()]) => PlanLimits.check(a.profile,a.swim,team,spring);
function timed(swim) {
  const { minutes, maxM } = itinerary.describe(swim);
  const e = demo();
  e.swim = swim;
  e.profile.duration = [String(minutes),'min'];
  e.profile.depth = [String(maxM),'m'];
  return e;
}

test('BH-015 site, time and guest quantities survive without team data', () => {
  const record=demo();
  const link=invitation.encode({...record,divers:[equipment()],draft:'private'});
  assert.match(link,/^#invite=bh1\./);
  const copied=structuredClone(invitation.decode(link));
  assert.deepEqual(copied,record);
  assert.match(spring.when(copied), /4:30 AM MT$/);
  assert.match(invitation.details(copied),/30 ft/);
  const raw=Buffer.from(link.split('.')[1],'base64url').toString();
  assert.match(raw,/santa-rosa-nm\/blue-hole/);
  assert.doesNotMatch(raw,/Synthetic diver|litresMin|private/);
  assert.throws(()=>Juniper.decode(link));
  const lake=Juniper.encode({...demo(),goal:Juniper.goals[1]});
  assert.throws(()=>invitation.decode(lake));
  assert.throws(()=>invitation.encode({...demo(),time:undefined}));
  assert.throws(()=>invitation.encode({...demo(),meet:'  '}));
  assert.throws(()=>invitation.encode({...demo(),date:'2027-03-14',time:'02:20'}));
  assert.throws(()=>invitation.encode({...demo(),date:'2027-11-07',time:'01:00'}));
  assert.throws(()=>site(null).invitation.decode(link), /unavailable/);
});

test('BH-016 damaged, partial and out-of-scope copies cannot open a briefing', () => {
  const link=invitation.encode(demo());
  assert.throws(()=>invitation.decode(link.slice(0,-2)));
  for (const key of Object.keys(standard.profile)) {
    const record=demo();
    delete record.profile[key];
    assert.throws(()=>invitation.encode(record));
  }
  assert.throws(()=>invitation.encode({...demo(),host:'Name only'}));
  assert.throws(()=>invitation.encode({...demo(),goal:spring.goals[0]}));
  assert.throws(()=>invitation.encode({...demo(),profile:{...demo().profile,extra:1}}));
  // Simulate an old writer without the new exposure and ascent checks.
  // The normal site decoder must run the public checks itself.
  const unchecked=site({proposal:()=>({})}).invitation;
  const deep=demo();
  Object.assign(deep.profile,{depth:['60','ft'],duration:['60','min']});
  assert.match(proposed(deep).message,/no-decompression/);
  assert.throws(()=>invitation.encode(deep),/no-decompression/);
  assert.throws(()=>invitation.decode(unchecked.encode(deep)),/no-decompression/);
});

test('BH-017 check all three rising legs on both sides of the message, allow workshop experiments', () => {
  const unchecked=site({proposal:()=>({})}).invitation;
  for (const index of [3,4,6]) {
    const swim=[...itinerary.sample]; swim[index]=1;
    const e=timed(swim);
    if (index===6) eq(+e.profile.duration[0],18.6);
    assert.match(proposed(e).message,/10 m\/min/);
    assert.throws(()=>invitation.encode(e),/10 m\/min/);
    assert.throws(()=>invitation.decode(unchecked.encode(e)),/10 m\/min/);
  }
  const at=[...itinerary.sample]; at[9]=5000000; at[6]=5;
  assert(proposed(timed(at)).ends);
  at[9]++;
  assert.match(proposed(timed(at)).message,/10 m\/min/);
});

test('BH-017 altitude, pressure, unrounded depth and every diver affect the local decision', () => {
  const a=demo();
  a.profile.altitude=['4858','ft'];
  assert.equal(proposed(a).key,'restore-height');
  a.profile.altitude=['1402.08','m'];
  assert(proposed(a).ends);
  a.profile.depth=['18.288','m'];
  assert(!PlanLimits.proposal(a.profile,null,spring).message);
  a.profile.depth=['60.000001','ft'];
  assert.equal(proposed(a).key,'depth');
  assert.equal(proposed(demo(),[]).key,'add-diver');
  assert.equal(proposed(demo(),[equipment(),equipment(12,18,140)]).key,'start');
  assert.equal(proposed(demo(),[equipment(),equipment(5,40)]).key,'reserve');
  const earlier=demo(); earlier.profile.turn=['2500','psi'];
  assert.equal(proposed(earlier,[equipment(),equipment(12,27)]).key,'turn');
});

test('BH-017 exact display conversions preserve the source at the fill and rated boundaries', () => {
  const tools=require('../src/team.js');
  for(const kind of ['AL80','HP100','LP85']){
    const p=demo(), psi=String(tools.ratedTank(kind).ratedPsi);
    const planned=p.profile.start=[psi,'psi'];
    const start=invitation.display(planned,'bar');
    const row={id:1,kind,name:'',start,unit:'bar',amount:'18',basis:'L/min'};
    const read=value=>spring.readDiver({...row,start:value},planned,tools);
    const original=tools.read({...row,start:psi,unit:'psi'});
    assert.deepEqual(read(start),original);
    assert(proposed(p,[read(start)]).ends);
    assert.equal(read((+start+1e-8).toFixed(8)).field,'start');
    assert.equal(proposed(p,[read((+start-1e-8).toFixed(8))]).key,'start');
  }
  const p=demo(), q=p.profile.start=['198.123456','bar'];
  const raw=invitation.display(q,'psi');
  const read=value=>spring.readDiver({id:1,name:'',kind:'Other',water:'12',label:'Test',
      start:value,unit:'psi',amount:'18',basis:'L/min'},q,tools);
  assert.equal(read(raw).diver.startBar,+q[0]);
  assert(proposed(p,[read(raw)]).ends);
  assert.equal(proposed(p,[read((+raw-1e-6).toFixed(6))]).key,'start');
});

test('BH-017 integrated roundoff at the reserve and the next distinct quantities', () => {
  // Two equal 20 min legs. Each consumes 2 × 20 × (0.85 + 0.980665) bar.
  const a=demo(), p=a.profile;
  Object.assign(p,{start:['200','bar'],turn:['126.7734','bar'],
    depth:['10','m'],duration:['40','min']});
  const team=[equipment(10,20,200)];
  for(const [amount,pass] of [['53.546799',true],['53.546800',true],['53.546801',false]]){
    p.reserve=[amount,'bar'];
    const result=proposed(a,team);
    if(pass)assert(result.ends,amount);else assert.equal(result.key,'reserve');
  }
  p.reserve=['53.546800','bar'];
  for(const value of ['126.773399','126.773401']){
    p.turn=[value,'bar'];
    assert.equal(proposed(a,team).key,'turn');
  }
});

test('BH-017 independent turn and end values in bar for the timed and full-depth examples', () => {
  const timedPlan=timed([...itinerary.sample]);
  const e=invitation.decode(invitation.encode(timedPlan));
  eq(itinerary.describe(e.swim).maxM,9.144);
  assert.match(invitation.details(e),/Final ascent/);
  const a=proposed(e), b=proposed(demo());
  eq(a.turnAt,8.5);eq(a.turns[0],186.81384);eq(a.ends[0],162.45555);
  eq(b.turnAt,10);eq(b.turns[0],180.64192);eq(b.ends[0],154.44112);
  assert(!('ends' in PlanLimits.proposal(demo().profile,null,spring)));
});

test('BH-015, BH-017 both descending legs, the halfway turn and earlier unchecked messages', () => {
  const unchecked=site({proposal:()=>({})}).invitation;
  const rejects=(e,pattern)=>{
    assert.match(proposed(e).message,pattern);
    assert.throws(()=>invitation.encode(e),pattern);
    assert.throws(()=>invitation.decode(unchecked.encode(e)),pattern);
  };
  for (const i of [0,1]) {
    const swim=[...itinerary.sample];
    swim[i]=1;
    if (i===0) swim[7]=swim[8]=18288000;
    const e=timed(swim);
    const {stages}=itinerary.describe(swim);
    eq(stages[i+1].min-stages[i].min,.1);
    rejects(e,/descents up to 10 m\/min/);
  }
  const swim=[...itinerary.sample];
  swim[7]=6000000;swim[0]=6;
  assert(proposed(timed(swim)).ends);
  swim[7]++;
  rejects(timed(swim),/descents/);
  const simple=demo();
  simple.profile.depth=['60','ft'];simple.profile.duration=['1','min'];
  rejects(simple,/halfway/);
  simple.profile.duration=['3.657599','min'];
  rejects(simple,/halfway/);
  simple.profile.duration=['3.6576','min'];
  assert(proposed(simple).ends);
});

test('BH-017 every turn-to-reserve gap covers the estimated return, even at the pressure trigger', () => {
  const timedPlan=timed([...itinerary.sample]);
  const result=proposed(timedPlan);
  assert(Math.abs((result.turns[0]-result.ends[0]) / .06894757293168 - 353.29) < .005);
  for(const e of [demo(),timedPlan]){
    e.profile.turn=['600','psi'];
    assert.equal(proposed(e).key,'turn');
    assert.match(proposed(e).message,/estimated return/);
    // The recipient has no cylinders, rates or evidence of the private check.
    assert.deepEqual(PlanLimits.proposal(e.profile,e.swim,spring),{});
  }
  timedPlan.profile.turn=['854','psi'];
  assert(proposed(timedPlan).ends);
  timedPlan.profile.turn=['853','psi'];
  assert.equal(proposed(timedPlan).key,'turn');
  timedPlan.profile.turn=['65','bar'];
  assert(proposed(timedPlan).ends);
  const slowerTank={...equipment(12,25),title:'Second test diver'};
  assert.match(proposed(timedPlan,[equipment(),slowerTank]).message,/Second test diver.+estimated return/);
});

test('BH-014 site-free instruments, ascent assumption, surface and gas boundaries', () => {
  const script=readFileSync(join(__dirname,'../src/instrument.js'),'utf8');
  const panel=vm.runInNewContext(script+'\nBuddyInstrument', {
    GasExample:require('../src/gas.js'), Nitrogen:require('../src/nitrogen.js'),
    DiveProfile:require('../src/profile.js'), TeamPrep:require('../src/team.js')
  });
  assert.deepEqual(Object.keys(panel),['freeSwim']);
  for (const [rate, minutes] of [[spring.ascentMPerMinute,39],[undefined,40]]) {
    const gauge=panel.freeSwim(rate);
    gauge.step(18.288,0);
    assert.equal(gauge.projection().minutes,minutes);
    assert.equal(panel.freeSwim(rate).projection().status,'surface');
    const descending=panel.freeSwim(rate);
    descending.step(18.288,120);
    assert.equal(descending.projection().minutes,minutes-1);
  }
  for(const depth of [0,10]){
    const gauge=panel.freeSwim(spring.ascentMPerMinute);
    const full=gauge.step(depth,0);
    const perSecond=full.psi-gauge.step(depth,1).psi;
    const low=gauge.step(depth,(3000-500)/perSecond-1);
    eq(low.psi,500);
    assert(low.low && !low.end);
    const empty=gauge.step(depth,300/perSecond);
    eq(empty.psi,200);
    assert.equal(empty.end,depth>0);
    assert.equal(gauge.step(1,0).end,true);
    assert.equal(panel.freeSwim(spring.ascentMPerMinute).step(0,0).psi,3000);
  }
});

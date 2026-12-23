// Team fixtures, using the economic inputs in harness.py and ref_lab.py.
const fs = require('fs'), vm = require('vm'), path = require('path');
const suite=__dirname,repo=path.resolve(suite,'../..'),refLabPath=path.join(suite,'ref_lab.json');
const ctx = {
  clamp: (n, a, b) => Math.min(b, Math.max(a, n)),              // same helpers as src/game.js
  pct: n => n.toFixed(1) + '%',
  signed: n => (n > 0 ? '+' : '') + n.toFixed(1),
  run: () => null,
  chapterOne: JSON.parse(fs.readFileSync(path.join(repo, 'src/chapter-one.json'), 'utf8')),
  console, Math, JSON, Number, Object, RangeError
};
ctx.chapters={1:ctx.chapterOne,3:JSON.parse(fs.readFileSync(path.join(repo,'src/chapter-three.json'))),4:JSON.parse(fs.readFileSync(path.join(repo,'src/chapter-four.json')))};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(repo, 'src/engine.js'), 'utf8'), ctx, { filename: 'engine.js' });
const E = vm.runInContext('({initial,defaults,bounds,validatePolicy,stepEconomy,simulate,extend,guard,target,stability,weights,ENGINE_VERSION})', ctx);
const golden = JSON.parse(fs.readFileSync(path.join(suite, 'golden_values.json'), 'utf8'));

const refLab = JSON.parse(fs.readFileSync(refLabPath, 'utf8'));

// ------------------------------------------------------------------ helpers
const KEYS = ['y', 'u', 'pi', 'pic', 'pie', 'i', 'fcE', 'Cred', 'Disc', 'Sup', 'd', 'BB', 'PB', 'e', 'eh', 'Res', 'Cov', 'CDS', 'MSI'];
const MAP = (s, c) => ({ y: s.y, u: s.jobs, pi: s.inf, pic: s.core, pie: s.expect, i: s.rate, fcE: s.lags.rate.effective, Cred: s.cred,
  Disc: s.disc, Sup: s.approval, d: s.debt, BB: -s.def, PB: s.primary, e: s.mark, eh: s.dep, Res: s.fx, Cov: s.cover, CDS: s.cds, MSI: E.stability(s, c) });
const ext = c => c === 4;
const snap = (v, st) => Math.round(v / st) * st;
// request a setting; the harness keeps it inside the engine's own bounds, as the game's sliders do
function fit(c, e, key, want) { const [lo, hi, st] = E.bounds(c, e, key); return Math.min(hi, Math.max(lo, snap(want, st))); }
function step(c, q, e, dec = {}, opt = {}) {
  const extension = q >= 4 || !!opt.lab;
  const d = {};
  for (const [k, v] of Object.entries(dec)) d[k] = fit(c, e, k, v);
  return legacyStep(c, q, e, d, { press: opt.press ?? 1, event: opt.event ?? 0, reply: opt.reply ?? 1, extension, forecast: true });
}
// The old Python fixtures use t-3. Adapt only their input history.
function legacyStep(c,q,e,d,options){
 const result=E.simulate(c,q,{...e,reer2:e.reer3??100},d,options);
 result.e.reer3=e.reer2;
 return result;
}
function lab(c, over = {}) {         // web state equal to the reference baseline(ch)
  const s = { inf: 3, core: 3, expect: 3, jobs: 6, gdp: 4, y: 0, rate: 6, debt: 50, cred: 60, approval: 70, spend: 0, tax: 0, sub: 0, fx: 30, net: 24,
    mark: 20, dep: .25, dep2: .25, reer: 100, reer2: 100, cds: 250, cover: 6, usd: 200, price: 1, pot: 100, output: 100, y2: 0, avgRate: 6,
    other: 3.55, primary: -.55, def: 3.55, disc: 30, shock: 0, pipeline: [], relation: 0, valdora: 0, lastMove: 0, forward: 'neutral', promise: false, kept: 0, broken: 0, ...over };
  if ('y' in over) { s.y2 = over.y; s.output = s.pot * (1 + over.y / 100); }
  if (!('lags' in over)) s.lags = { rate: { effective: s.rate, changes: [] } };
  return s;
}
function runLab(c, n, pol, over = {}, opt = {}) {
  let e = lab(c, over); const out = [];
  for (let t = 1; t <= n; t++) { const r = step(c, t - 1, e, pol ? pol(t, e) : {}, { ...opt, lab: true }); e = r.e; out.push(r); if (opt.freezeCred != null) e.cred = opt.freezeCred; }
  return out;
}
// ------------------------------------------------------------------ chapter strategies (harness.py names), mapped to game inputs
const STRAT = {
  1: {
    'hold 10': [(t, e) => ({ rate: 10 }), 1],
    'hike to 12, hawkish': [(t, e) => ({ rate: Math.min(12, e.rate + 1) }), 0],
    'hike to 14': [(t, e) => ({ rate: Math.min(14, e.rate + 2) }), 0],
    'hike to 18 (overtightening)': [(t, e) => ({ rate: Math.min(18, e.rate + 2) }), 1],
    'cut to 8, dovish (mistake)': [(t, e) => ({ rate: 8 }), 2],
    'stop-go 12/10 (mistake)': [(t, e) => ({ rate: t % 2 ? 12 : 10 }), 1],
  },
  3: {
    'no action': [(t, e) => ({})], 'spending +2': [(t, e) => ({ spend: 2 })], 'income tax -2': [(t, e) => ({ tax: -2 })],
    'subsidy +1': [(t, e) => ({ sub: 1 })], 'spending +1 and subsidy +1': [(t, e) => ({ spend: 1, sub: 1 })],
    'spending +4 (mistake)': [(t, e) => ({ spend: Math.min(4, e.spend + 2) })], 'austerity -2 (mistake)': [(t, e) => ({ spend: -2 })],
    'subsidy to +3 (exploit check)': [(t, e) => ({ sub: Math.min(3, e.sub + 1) })],
  },
  4: {
    'no action': [(t, e) => ({})], 'hike to 8': [(t, e) => ({ rate: 8 })], 'hike to 10 (overtightening)': [(t, e) => ({ rate: Math.min(10, e.rate + 2) })],
    'FX sales 4 bn/q': [(t, e) => ({ fx: 4 })], 'hike to 8 + FX 2 bn/q': [(t, e) => ({ rate: 8, fx: 2 })],
    'FX 3 bn/q + cut to 5 (mistake)': [(t, e) => ({ rate: 5, fx: 3 })], 'hike to 8 + FX 2 + spending -1': [(t, e) => ({ rate: 8, fx: 2, spend: -1 })],
  },
};
const labOut = [];
const LABDEF = {
  'Ch1 baseline, hold 12q': [1, 12, null], 'Ch1 baseline, i 7 for 4q then 6 (D01-D03, R01)': [1, 12, t => ({ rate: t <= 4 ? 7 : 6 })],
  'Ch1 baseline, i 7 held 3q (X02)': [1, 3, t => ({ rate: 7 })], 'Ch1 baseline, i 8 in Q1 then 6 (E09)': [1, 10, t => ({ rate: t === 1 ? 8 : 6 })],
  'Ch3 baseline + CB rule, no action 12q': [3, 12, null], 'Ch3 baseline + CB rule, G +1 (D11)': [3, 12, t => ({ spend: 1 })],
  'Ch3 baseline + CB rule, income tax -1 (D12)': [3, 12, t => ({ tax: -1 })], 'Ch4 baseline, foreign rate 5, no action 4q': [4, 4, null],
  'Ch4 baseline, foreign rate 5, i 7 (D19)': [4, 4, t => ({ rate: 7 })], 'Ch4 baseline, foreign rate 5, i 8 + G -1 (D24)': [4, 4, t => ({ rate: 8, spend: -1 })],
  'Ch4 baseline, foreign rate 5, i 8 + G +1 (D24)': [4, 4, t => ({ rate: 8, spend: 1 })] };
for (const [name, [c, n, pol]] of Object.entries(LABDEF)) {
  const w = runLab(c, n, pol).map(x => MAP(x.e, c)), r = refLab[name]; let m = 0, tot = 0, mx = 0, worst = '';
  const core = ['y', 'u', 'pi', 'pic', 'pie', 'i', 'fcE', 'Cred', 'Disc', 'Sup', 'd', 'BB', 'PB'];
  const diffKeys = {};
  w.forEach((st, j) => KEYS.forEach(k => { const d = Math.abs(st[k] - r[j][k]); tot++; if (d <= .01 + 1e-9) m++; else diffKeys[k] = Math.max(diffKeys[k] || 0, d); if (core.includes(k) && d > mx) { mx = d; worst = k + ' Q' + (j + 1); } }));
  labOut.push({ run: name, n: tot, m, mx, worst, diffKeys, ref: r, web: w }); }


const assert=require('node:assert/strict');
const nLab=labOut.reduce((sum,l)=>sum+l.n,0);
assert.equal(labOut.reduce((sum,l)=>sum+l.m,0),nLab);
console.log('Python lab values matched:',nLab);
// Match harness.py economic inputs. Story effects are tested separately.
let total=0,matched=0;
for(const [name,expected] of Object.entries(golden.runs)){
 const [label,strategy]=name.split(' | '),c=Number(label.at(-1));
 const [policy]=STRAT[c][strategy];
 let e={...E.initial(c),other:({1:2.4,3:1.5,4:3.5})[c]};
 const message={stance:strategy.includes('dovish')?'dovish':strategy.includes('hawkish')||strategy==='hike to 14'?'hawkish':'neutral',guidance:strategy.includes('hawkish')?'tight':'none'};
 const path=[];
 for(let q=0;q<4;q++){
  const d=policy(q+1,e);
  e=legacyStep(c,q,e,d,{event:c===3&&q===1?1:0,story:false,message}).e;
  path.push(e);
 }
 for(let q=4;q<8;q++){e=legacyStep(c,q,e,E.defaults(e),{extension:true,holdRate:true,forecast:true}).e;path.push(e)}
 let worst=0,where='';
 path.forEach((x,i)=>{
  const ref=i<4?expected.quarters[i]:expected.projection[i-4],actual=MAP(x,c);
  for(const key of KEYS){
   const delta=Math.abs(actual[key]-ref[key]);total++;
   if(delta<=golden.tolerance+1e-9)matched++;
   if(delta>worst){worst=delta;where=key+' Q'+(i+1)}
  }
 });
 if(strategy!=='spending +4 (mistake)')assert(worst<=golden.tolerance,name+' '+where);
 else {
  assert.throws(()=>E.simulate(3,0,E.initial(3),{spend:4}),e=>e.code==='SPEND_STEP');
  console.log('Out-of-range fixture, first move capped at +2:',name,where,worst.toFixed(3));
 }
}
console.log('Python strategy values matched:',matched,'of',total);

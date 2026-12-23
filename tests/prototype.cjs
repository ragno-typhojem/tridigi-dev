const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('public/index.html','utf8');
assert.doesNotMatch(html,/<style\b|<script>/);
const scripts=[...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(match=>match[1].split('?')[0]);
assert.equal(scripts.length,18);
const storage=new Map(), nodes=new Map(), handlers={}, radios={};
const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',focus(){},showModal(){}});return nodes.get(id);};
const document={getElementById:node,addEventListener:(k,f)=>handlers[k]=f,querySelector:s=>{const key=s.match(/name="([^"]+)"/)?.[1];return key in radios?{value:radios[key]}:null;}};
const context={document,window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},confirm:()=>true,console,assert,radios};
vm.createContext(context);
for(const script of scripts)vm.runInContext(fs.readFileSync('public/'+script,'utf8'),context,{filename:script});
context.click=(action,value='')=>{
 handlers.click({target:{closest:()=>({dataset:{action,value}})}});
 const bad=node('app').innerHTML.match(/.{0,50}(?:NaN|undefined).{0,50}/);
 assert(!bad,action+' '+bad?.[0]);
};
context.change=(name,value)=>handlers.change({target:{name,value:String(value)}});
context.changeReview=(review,value)=>handlers.change({target:{dataset:{review},value}});
context.slide=(key,value)=>handlers.input({target:{dataset:{lever:key,unit:'%'},value:String(value)}});
vm.runInContext(`
assert.match($('app').innerHTML,/Macrodemy/);
assert.equal(dialValue(10,10,8,12,.25),10.25);
assert.equal(dialValue(10,-500,8,12,.25),8);
assert.equal(dialValue(10,500,8,12,.25),12);
click('orientation');
for(let i=1;i<=4;i++){assert.match($('app').innerHTML,/Orientation/);click('intro-next')}
click('chapters');
assert.equal(($('app').innerHTML.match(/Planned scenario/g)||[]).length,3);
for(const c of [1,3,4]){
  click('select',c);
  assert.equal(run().step,-2);click('open-mandate');assert.equal(run().step,-1);click('show-letter');
  click('advance');
  for(let q=0;q<4;q++){
    assert.equal(run().q,q);assert.match($('app').innerHTML,/Break the seal/);click('read-post');
    if(q===2&&c!==3){click('crisis');assert.match($('dialog-body').innerHTML,/EXTRA/)}
    click('advance');click('advance');
    click('forecast');assert.equal(run().step,2);
    for(const name of ['pred','jobsPred','gapPred'])change(name,0);
    if(c===3&&q===0){slide('spend',.5);slide('spend',0);slide('tax',.5);slide('tax',0)}
    if(c===4&&q===0){slide('omo',-1);slide('omo',0);slide('rr',6);slide('rr',5)}
    const old=$('plot').innerHTML;
    slide(c===3?'sub':c===4?'fx':'rate',c===3?1:c===4?Math.min(4,bounds(c,run().e,'fx')[1]):12);
    if(q===0) assert.notEqual($('plot').innerHTML,old);
    click('forecast');
    click('committee');assert.equal(run().step,3);
    change('challenge',entry().quiz[2]); if(entry().minister)change('reply',0);
    click('committee');assert.equal(run().step,4);
    if(entry().jean){
      change('reason',0);run().riskOK=true;click('decision');assert.equal(run().step,4);
      change('reply',q===2?0:1);
    }
    if(c===4) {assert.match($('app').innerHTML,/Open market operations/);assert.match($('app').innerHTML,/Reserve requirement/);run().riskOK=true; click('decision');assert.equal(run().desk,'fiscal');}
    const event=events[c+'-'+q];
    if(event)change('event',({'1-1':1,'1-2':1,'3-1':2,'3-2':2,'4-1':2,'4-2':1})[c+'-'+q]);
    change('reason',0);run().riskOK=true;click('decision');assert.equal(run().step,10);click('publish');assert.equal(run().step,10);assert.equal(run().history.length,q);
    change('press',0);click('publish');
    assert.equal(run().step,6);assert.match($('app').innerHTML,/See why/);click('explain-result');assert.equal(run().history.length,q+1);
    assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.history.length,q+1);
    assert.match($('app').innerHTML,/Why did it change/);
    assert(Number.isFinite(run().e.inf));
    change('reflection',4);click('next-quarter');assert.equal(run().step,11);assert.match($('app').innerHTML,/class="route"/);click('map-continue');
  }
  assert.equal(run().step,8);
  click('hearing');assert.equal(run().hearingScore,undefined);
  hearingItems(run()).forEach((item,i)=>{
   item.parts.forEach((p,j)=>changeReview('hearing'+i+'-'+j+'-0',p.options.find(o=>o.correct).id));
   click('hearing');
  });
  assert.equal(run().hearingScore,1);
  click('assessment');assert.equal(run().reviewIndex,0);
  formItems(run()).forEach((item,i)=>{
    item.parts.forEach((p,j)=>reviewFields(p).forEach(([,opts,check],n)=>{
      const v=opts?opts.find(o=>check(o.id)).id:String(p.fields[n].answer);
      changeReview(i+'-'+j+'-'+n,v);
    }));
    click('assessment');
  });
  assert.equal(run().step,9);assert.match($('app').innerHTML,/See the annual report/);click('read-report');assert.equal(run().report.assessment,100);assert.equal(run().report.passed,run().report.score>=60);
  console.log('Chapter',c,run().report.score,run().report.assessment,'Inflation',run().e.inf,'Unemployment',run().e.jobs,'Deficit',run().e.def,'Reserves',run().e.fx);
  assert.doesNotMatch($('app').innerHTML,/NaN|undefined/);
  const copy=JSON.parse(JSON.stringify(profile));
  copy.run.version='0.2-web.2';delete copy.run.draft.omo;delete copy.run.draft.rr;
  assert(validProfile(upgradeProfile(copy)));assert.equal(copy.run.draft.rr,5);
  click('cabinet');assert.equal(medals().length,12);click('chapters');
}
assert.deepEqual([59,60,74,75,89,90].map(starsFor),[0,1,1,2,2,3]);
assert(!dismissal(1,{...initial(1),approval:25}));
assert(!dismissal(3,{...initial(3),cred:25}));
assert(dismissal(4,{...initial(4),cred:25}));
assert(dismissal(3,{...initial(3),debt:150}));
let practices=0;
for(const item of practiceBank.filter(i=>i.objectiveCode!=='E6')){
 const responses={};
 item.parts.forEach((p,j)=>reviewFields(p).forEach(([,opts,check],n)=>{
   const v=opts?opts.find(o=>check(o.id))?.id:String(p.fields[n].answer);
   assert(v!==undefined,item.id);responses['test-'+j+'-'+n]=v;
 }));
 assert.equal(gradeItem(item,'test',responses),1,item.id);practices++;
}
console.log('Practice grading:',practices);
const first=initial(4);
assert.deepEqual(bounds(4,first,'rr'),[3,7,1]);
assert.deepEqual(bounds(4,first,'omo'),[-1,1,1]);
const tight=simulate(4,0,first,{rr:7,omo:1});
assert(tight.e.y<simulate(4,0,first,{}).e.y);
assert.equal(defaults(tight.e).omo,0);assert.equal(defaults(tight.e).rr,7);
assert.throws(()=>simulate(4,0,first,{rr:8}),e=>e.code==='RR_STEP');
assert.throws(()=>simulate(4,0,{...first,fx:14},{fx:2}),e=>e.code==='FX_FLOOR');
assert.throws(()=>simulate(3,0,initial(3),{omo:1}),e=>e.code==='INACTIVE_INSTRUMENT');
assert(simulate(4,0,first,{}, {inputs:{foreignRate:3.5}}).e.dep<simulate(4,0,first,{}).e.dep);
assert(simulate(1,2,{...initial(1),approval:39},{},{event:1}).e.cap);
assert.equal(simulate(1,2,{...initial(1),approval:40},{},{event:1}).e.support,1);
// Verify that the neutral foreign-rate input is independent of the crisis script.
const baseline={...initial(4),inf:3,core:3,expect:3,cred:60,approval:70,disc:30,other:3.55,fx:30,net:24,usd:200,mark:20,cover:6,cds:250,debt:50};
let neutral=baseline;
for(let q=0;q<40;q++){
 neutral=simulate(4,q,neutral,{}, {extension:true,inputs:{foreignRate:3.5,risk:0}}).e;
 assert(Math.abs(neutral.inf-3)<.01);
 assert(Math.abs(stability(neutral,4)-100)<.01);
}
assert.equal(policyWarnings(1,initial(1),{rate:11}).length,1);
assert.equal(policyWarnings(1,initial(1),{rate:10}).length,0);
assert.equal(simulate(4,2,{...initial(4),coordinated:true},{},{event:1}).e.fx-simulate(4,2,initial(4),{},{event:1}).e.fx,5);
assert.equal(initial(3).def,4.6);
assert.deepEqual([1,3,4].map(c=>initial(c).other),[2.4,.5,3.5]);
assert(target(3,{jobs:6.7}));
assert(!target(3,{jobs:6.701}));
assert(guard(3,{inf:7,def:6}));
assert(!guard(3,{inf:7.001,def:6}));
assert(!guard(3,{inf:7,def:6.001}));
assert(guard(4,{cover:5}));
assert(!guard(4,{cover:4.999}));
assert(guardrailsHeld(4,[{e:{cover:5}}],[{inf:0}]));
assert(!guardrailsHeld(4,[{e:{cover:5}}],[{inf:-.001}]));
const ideal={...comparator(3,true).e,cred:100,inf:6,def:5,jobs:6.4};
const sample={chapter:3,e:ideal,hearingScore:1,history:Array.from({length:4},()=>({correct:true,e:{...ideal},before:ideal}))};
assert(annual(sample).score>59);
for(const row of sample.history){
 row.e.inf=7.01;
 assert.equal(annual(sample).score,59);
 row.e.inf=6;
 row.e.def=6.01;
 assert.equal(annual(sample).score,59);
 row.e.def=5;
}
sample.e.jobs=6.71;
assert.equal(annual(sample).score,59);
console.log('Chapter limits and score cap passed.');
const unchanged=comparator(1,false), reference=comparator(1,true);
console.log('Reference vs hold outlook:',reference.projection.inf,unchanged.projection.inf);
assert(reference.projection.inf<unchanged.projection.inf);
assert.throws(()=>simulate(1,0,initial(1),{rate:12.25}),/Invalid policy/);
assert.throws(()=>simulate(3,0,initial(3),{rate:10}),/Inactive/);
assert.equal(simulate(3,0,initial(3),{sub:1}).e.rate,10);
assert.throws(()=>simulate(4,0,initial(4),{fx:4.5}),/Invalid policy/);
assert.throws(()=>simulate(4,0,{...initial(4),fx:14},{fx:2}),/Invalid policy/);
assert.equal(guidance({chapter:1,q:0}),'Guided');
assert.equal(guidance({chapter:1,q:3}),'Guided');
assert.equal(guidance({chapter:4,q:0}),'Expert');
assert.equal(validProfile(profile),true);
for(const c of [1,3,4]){
 let e=initial(c);
 for(let q=0;q<4;q++){
  const p=defaults(e);
  if(c!==3)p.rate=bounds(c,e,'rate')[1];
  if(c!==1)p.spend=bounds(c,e,'spend')[1];
  const result=simulate(c,q,e,p);
  assert.deepEqual(result,simulate(c,q,e,p));
  assert(Number.isFinite(result.e.debt));
  assert(Math.abs(result.e.cred-e.cred)<=8);
  e=result.e;
 }
}
`,context);

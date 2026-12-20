const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('public/index.html','utf8');
assert.doesNotMatch(html,/<style\b|<script>/);
const scripts=[...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(match=>match[1]);
assert.equal(scripts.length,15);
const storage=new Map(), nodes=new Map(), handlers={}, radios={};
const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',focus(){},showModal(){}});return nodes.get(id);};
const document={getElementById:node,addEventListener:(k,f)=>handlers[k]=f,querySelector:s=>{const key=s.match(/name="([^"]+)"/)?.[1];return key in radios?{value:radios[key]}:null;}};
const context={document,window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},confirm:()=>true,console,assert,radios};
vm.createContext(context);
for(const script of scripts)vm.runInContext(fs.readFileSync('public/'+script,'utf8'),context,{filename:script});
context.click=(action,value='')=>handlers.click({target:{closest:()=>({dataset:{action,value}})}});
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
  assert.equal(run().step,-2);click('open-mandate');assert.equal(run().step,-1);
  click('advance');
  for(let q=0;q<4;q++){
    assert.equal(run().q,q);assert.match($('app').innerHTML,/Break the seal/);click('read-post');
    click('advance');click('advance');
    click('seal');assert.equal(run().step,2);
    for(const name of ['pred','jobsPred','gapPred'])change(name,0);
    click('seal');
    if(c===3&&q===0){slide('spend',.5);slide('spend',0);slide('tax',.5);slide('tax',0)}
    const old=$('plot').innerHTML;
    slide(c===3?'sub':c===4?'fx':'rate',c===3?1:c===4?Math.min(4,bounds(c,run().e,'fx')[1]):12);
    if(q===0) assert.notEqual($('plot').innerHTML,old);
    click('forecast');
    change('challenge',entry().quiz[2]); if(entry().minister)change('reply',0);
    click('committee');assert.equal(run().step,4);
    if(c===4) {run().riskOK=true; click('decision');assert.equal(run().desk,'fiscal');}
    const event=events[c+'-'+q];
    if(event)change('event',({'1-0':1,'1-2':1,'3-1':2,'3-2':2,'4-1':2,'4-2':1})[c+'-'+q]);
    change('reason',0);run().riskOK=true;click('decision');assert.equal(run().step,10);change('press',0);click('publish');
    assert.equal(run().step,6);assert.match($('app').innerHTML,/See why/);click('explain-result');assert.equal(run().history.length,q+1);
    assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.history.length,q+1);
    assert.match($('app').innerHTML,/Why did it change/);
    assert(Number.isFinite(run().e.inf));
    change('reflection',4);click('next-quarter');assert.equal(run().step,11);assert.match($('app').innerHTML,/year-atlas/);click('map-continue');
  }
  assert.equal(run().step,8);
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
  click('cabinet');assert.equal(medals().length,12);click('chapters');
}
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

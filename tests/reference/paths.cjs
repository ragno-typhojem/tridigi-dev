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
const assert=require('node:assert/strict');
const expected=[false,true,false,true,true,false,false,true,false,false,false];
let index=0;
for(const [c,rate,spend,sub,fx] of [[1,10],[1,11],[3,0,0,0],[3,0,1.5,1],[3,0,1,1],[3,0,1,.5],[4,6,0,0,0],[4,8,0,0,2],[4,6,0,0,4],[4,8,0,0,4],[4,10,0,0,0]]){
 let e=E.initial(c),h=[];
 for(let q=0;q<4;q++){
 e=E.simulate(c,q,e,c===1?{rate}:c===3?{spend,sub}:{rate:Math.min(e.rate+2,rate),fx},{event:c===1&&q===2?1:0,message:rate===11?{stance:'hawkish',guidance:'tight'}:{stance:'neutral'}}).e;h.push(e)}
 const forward=E.extend(c,e),end=forward.at(-1);
 const passed=E.target(c,e,end)&&h.every(s=>E.guard(c,s))&&(c!==4||end.inf>=0)&&(c!==1||forward.every(s=>E.guard(c,s)));
 assert.equal(passed,expected[index++]);
 if(c===4&&fx===4)assert.equal(e.cover.toFixed(2),rate===6?'4.98':'4.70');
 console.log(c,rate,...[e.inf,E.extend(c,e).at(-1).inf,e.jobs,Math.max(...h.map(x=>x.inf)),Math.max(...h.map(x=>x.def)),e.cover].map(x=>x.toFixed(2)))
}

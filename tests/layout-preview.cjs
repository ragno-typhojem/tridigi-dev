const fs=require('node:fs');
const code=fs.readFileSync('tests/prototype.cjs','utf8').replace("const bad=node",`{
 const state=vm.runInContext('[page,run()?.chapter,run()?.q,run()?.step]',context);
 const key=state.join('/')+'/'+action+(action==='intro-next'||action==='assessment'?frames.size:'');
 if(!frames.has(key))frames.set(key,node('app').innerHTML.replace('id="plot">','id="plot">'+node('plot').innerHTML).replace('id="trials">','id="trials">'+node('trials').innerHTML));
}
const bad=node`);
const frames=new Map();
new Function('require','frames',code)(require,frames);
let head=fs.readFileSync('public/index.html','utf8').split('</head>')[0];
fs.writeFileSync('public/qa.html',head+`</head><body><pre style="position:fixed;white-space:pre-wrap" id="results">Running</pre><div id="viewport"><main id="app"></main></div><script src="assets/layout.js?v=043d"></script><script>
const frames=${JSON.stringify([...frames])};
async function audit(){
const app=document.getElementById('app'),results=document.getElementById('results');
let bounds=new Set,errors=new Set, tall={},count=0;
app.innerHTML=frames[5][1];
await document.fonts.ready;
for(const [key,html] of frames){
 document.body.dataset.chapter=key.split('/')[1];
 app.innerHTML=html;arrangeFrame();
 count++;
 const rect=app.getBoundingClientRect();
 const host=document.getElementById('viewport').getBoundingClientRect();
 for(const el of app.querySelectorAll('.desk,.road,.ledger-panel,.route,.frame,.desk footer button,.desk>header button,.spot')){
   const b=el.getBoundingClientRect();
   if(b.width&&(b.left<host.left-1||b.right>host.right+1||b.top<host.top-1||b.bottom>host.bottom+1))bounds.add(el.className||el.tagName);
 }

 for(let el of app.querySelectorAll('*')){
 if(el.clientWidth>0 && el.scrollWidth>el.clientWidth+3 && !el.matches('.sr-only,.hidden-copy,svg *,input,select,.play span'))errors.add(key+' '+el.parentNode.className+' > '+el.localName+'.'+el.className+' '+(el.scrollWidth-el.clientWidth));
 if(el.matches('.goal,.desk,.road,.office,.ledger-panel,.office-stage')&&el.scrollHeight>el.clientHeight+3)tall[el.className+' '+(el.className==='office-stage'?key.split('/')[3]:'')]=Math.max(tall[el.className+' '+key.split('/')[3]]||0,el.scrollHeight);
 }
}
results.textContent=JSON.stringify({width:innerWidth,height:innerHeight,count,bounds:[...bounds],errors:[...errors].slice(0,25),tall});
app.innerHTML='';
}
audit();
</script>`);

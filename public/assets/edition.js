// Presentation state never advances the economic model.
function startScreen(){
 return `<div class="start-layout"><aside class="night">
 <div class="moon" aria-hidden="true"></div><span class="seal">M</span>
 <div class="eyebrow">An economic policy simulation</div>
 <h1 id="screen-title" tabindex="-1">Macrodemy</h1>
 <p>Steer the Republic of Metunia through four quarters of policy decisions.</p>
 <div class="start-controls">
 ${primary('Start a new year','chapters')}
 ${run()?button('Continue · Chapter '+roman[run().chapter]+' · Q'+(run().q+1),'resume'):''}
 ${button('Orientation','orientation')}
 ${button('Glossary & library','glossary')}
 ${button('Trophy cabinet · '+medals().filter(x=>x.won).length+' / 12','cabinet')}
 ${profile.history.length?button('Progress & reports','history'):''}
 ${button('Cloud saves','cloud')}
 </div>
 <img src="assets/art/skyline.png" alt="">
 ${run()||profile.history.length?button('Reset local progress','reset'):''}
 </aside>${chapterSelect().replace('id="screen-title"','id="scenario-title"')}</div>`;
}
function medals(records=profile.history){
 const rules=[
 ['Promise keeper','Keep a public commitment',h=>h.rounds.at(-1).e.kept>0],
 ['Oracle','Predict all three directions in one quarter',h=>h.rounds.some(x=>predictions.every(([k,,v])=>x[k]===direction(x.e[v]-x.before[v])))],
 ['Steady hand','Protect every quarterly guardrail',h=>h.rounds.every(x=>guard(h.chapter,x.e))],
 ['Price anchor','Pass The Fever',h=>h.chapter===1&&h.passed],
 ['Jobs first','Pass Stagflation',h=>h.chapter===3&&h.passed],
 ['Reserve keeper','Pass Currency Run',h=>h.chapter===4&&h.passed],
 ['Scholar','Earn a perfect assessment',h=>h.assessment===100],
 ['On the record','Complete a year',()=>true],
 ['Analyst','Answer all four challenges correctly',h=>h.rounds.every(x=>x.correct)],
 ['Gold seal','Reach 90 chapter points',h=>h.score>=90],
 ['Public trust','Finish with approval above 70',h=>h.rounds.at(-1).e.approval>70],
 ['Economist','Reach 90% learning progress',h=>h.learning>=90]
 ];
 return rules.map(([name,goal,test])=>({name,goal,won:records.some(h=>h.rounds?.length===4&&test(h))}));
}
function cabinet(){
 const items=medals();
 return `<section class="cabinet">${title('Your achievements','The Trophy Cabinet',items.filter(m=>m.won).length+' of 12 medals earned')}
 <div class="shelves">${items.map((m,i)=>`<article class="${m.won?'won':''}"><i style="background-position:${[0,50,100][i%3]}% center"></i><strong>${m.name}</strong><small>${m.won?'Earned · ':''}${m.goal}</small></article>`).join('')}</div>${actions(button('Menu','home'),button('Open library','glossary'))}</section>`;
}
function presentation(r){
 if(r.step===0&&!r.mailRead)return `<section class="postcard"><img src="assets/art/post.png" alt="An owl delivers a sealed letter"><article><div class="eyebrow">Economic Development Council</div><h2 id="screen-title" tabindex="-1">Quarter ${r.q+1} · ${entry().title}</h2><p>${entry().warning||'The latest figures are ready for your review.'}</p>${primary('Break the seal','read-post')}</article></section>`;
 if(r.step===6&&!r.revealed)return reveal(r,r.history.at(-1))+actions(primary('See why','explain-result'));
 if(r.step===9&&!r.reportRead){
  const s=r.report;
  return `<section class="ceremony"><div class="eyebrow">Chapter Review · Year one</div><h1 id="screen-title" tabindex="-1">${s.passed?'Well governed!':'Your year in office'}</h1>
  <div class="awards">${[1,2,3].map(i=>`<span style="--i:${i}">${i<=s.stars?'★':'☆'}</span>`).join('')}</div>
  <strong>${s.score} / 100</strong><p>Assessment · ${s.assessment}%</p>
  <p>${medals(profile.history.filter(h=>h.id===r.id)).filter(m=>m.won).map(m=>m.name).join(' · ')}</p>
  ${primary('See the annual report','read-report')}</section>`;
 }
 return '';
}
function gauge(e){
 const value=clamp(e.inf/20,0,1);
 return `<svg class="barometer" viewBox="0 0 200 108" role="img" aria-label="Inflation ${pct(e.inf)} on a scale of zero to twenty percent">
 <path d="M12 96a88 88 0 0 1 176 0" stroke="#d7b562" fill="none"/>
 <path d="M18 96A82 82 0 0 1 182 96" pathLength="100" fill="none" stroke="#9f3744" stroke-width="8"/>
 <path d="M18 96A82 82 0 0 1 182 96" pathLength="100" fill="none" stroke="#dbab49" stroke-dasharray="50 51" stroke-width="8"/>
 <path d="M18 96A82 82 0 0 1 182 96" pathLength="100" fill="none" stroke="#43986a" stroke-dasharray="22 79" stroke-width="8"/>
 ${Array.from({length:21},(_,i)=>`<path transform="rotate(${i*9-90} 100 96)" d="M100 20v${i%5?4:9}" stroke="#f7dea0"/>`).join('')}
 <g transform="rotate(${value*180-90} 100 96)"><path d="M97 96L100 25L103 96Z" fill="ivory"/></g><circle cx="100" cy="96" r="6" fill="#deb75a"/>
 </svg>`;
}
function tinyCharts(r,keys,trial=false){
 const previous=[initial(r.chapter),...r.history.map(h=>h.e)];
 const a=trial?projectYear(r):null,b=trial?projectYear(r,true):null;
 return `<div class="minicharts">${keys.map(k=>`<article><strong>${metric.find(m=>m[0]===k)[1]} · ${pct(r.e[k])}</strong>${chart(previous,k,a?.path.map(e=>e[k]),true,b?.path.map(e=>e[k]))}</article>`).join('')}</div>`;
}
function librarySearch(query){
 const needle=query.toLowerCase().trim();
 let count=0;
 for(const el of document.querySelectorAll('#dialog-body details')){
  el.hidden=!el.textContent.toLowerCase().includes(needle);
  if(!el.hidden)count++;
 }
 $('matches').textContent=count+' cards';
}

// The dial and native slider share one input and the same policy limits.
function dialValue(start,travel,min,max,step){
 return round(clamp(snap(start+travel*(max-min)/160,step),min,max));
}
document.addEventListener('pointerdown',event=>{
 const dial=event.target.closest('.dial');
 if(!dial||event.button!==0||!event.isPrimary)return;
 const field=dial.closest('label').querySelector('input');
 const initialValue=+field.value;
 event.preventDefault();
 field.focus({preventScroll:true});
 dial.setPointerCapture(event.pointerId);
 dial.onpointermove=e=>{
  if(e.pointerId!==event.pointerId)return;
  const travel=e.clientX-event.clientX+event.clientY-e.clientY;
  const next=dialValue(initialValue,travel,+field.min,+field.max,+field.step);
  if(+field.value===next)return;
  field.value=next;
  field.dispatchEvent(new Event('input',{bubbles:true}));
 };
 dial.onlostpointercapture=()=>{
  dial.onpointermove=null;
  field.dispatchEvent(new Event('change',{bubbles:true}));
 };
});

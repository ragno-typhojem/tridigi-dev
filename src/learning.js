let introIndex=0;
const topicIds={1:[8,10,19,14],3:[25,33,28,6],4:[40,44,38,39]};
const topic=r=>datasets.cards[topicIds[r.chapter][r.q]-1];
function cardHTML(c,open=false){
 return `<details class="coach" ${open?'open':''}><summary>${escapeHTML(c.title)}</summary><p>${escapeHTML(c.definition)}</p><p>${escapeHTML(c.why_it_matters)}</p><small>${escapeHTML(c.example)}</small></details>`;
}
function library(){
 $('dialog-title').textContent='Glossary & concept library';
 $('dialog-body').innerHTML=`<label class="searchbox">Find a concept <input id="search-cards" type="search" placeholder="Try inflation or subsidy"><span id="matches" role="status">${datasets.cards.length} cards</span></label><div class="coach"><strong>Model card</strong><p>Metunia uses a simplified quarterly model. The natural unemployment rate is 6%. Households adjust expectations gradually. The forecast holds policy settings constant after your trial and assumes no new shocks after Q4. The shaded area compares two scenarios, without assigning probabilities.</p></div>`+'<div class="concept-grid">'+datasets.cards.map(c=>cardHTML(c)).join('')+'</div>';
 $('reference').showModal();
}
function advisor(r,advice){
 if(guidance(r)==='Guided'||r.advisorUsed)return voice('Dr. Smith',advice);
 return guidance(r)==='Standard'?`<details class="coach"><summary>Ask Dr. Smith</summary>${voice('Dr. Smith',advice)}</details>`:button('Ask Dr. Smith','advisor');
}
function hints(r){
 if(guidance(r)==='Expert')return '';
 return `<details class="coach"><summary>Hint 1 · Think about ${topic(r).title}</summary>${topic(r).definition}</details>`+
 (guidance(r)==='Guided'?`<details class="coach"><summary>Hint 2 · Follow the mechanism</summary>${topic(r).why_it_matters}</details>`:'');
}
function coach(r){
 const guided=guidance(r)==='Guided';
 const tips={0:'Read the news and look for the shock.',1:'Compare the latest figures with your mandate.',2:r.sealed?'Drag a control and compare the trial with holding policy steady.':'Compare your trial with holding policy steady before predicting.',3:'Compare the two arguments. Check your answer for an explanation.',4:'Adjust the levers and check the trade-off before locking your choice.',10:'Choose a statement you can keep.',6:'Compare your predictions with the results.'};
 return (guided&&r.q===0&&tips[r.step]?`<div class="coach"><b>Dr. Smith</b> · ${tips[r.step]}</div>`:'')+
 (r.step===1?cardHTML(topic(r),guided)+(entry().warning&&(r.chapter!==3||r.q!==2||r.e.sub>0)?callout('Market wire · Watch next quarter',entry().warning,'warn'):''):'')+
 (r.step===0&&!r.q?`<h2>New instruments · ${scenario().role}</h2>`+({1:[2],3:[26,27,29],4:[43,50,51]})[r.chapter].map(n=>cardHTML(datasets.cards[n-1],true)).join(''):'');
}
const predictions=[['pred','Inflation','inf'],['jobsPred','Unemployment','jobs'],['gapPred','Output gap','y']];
const direction=d=>d<-.25?0:d>.25?2:1;
function forecastRoom(){
 const r=run();
 return `<div class="forecast-grid"><aside class="forecast-tools"><h3>Trial settings</h3>${sliders(available())}<p id="trial-note"></p><div class="trial-hint">${r.chapter===1?'Rates act with a lag. The model estimates the impact on prices over later quarters.':'Compare the trade-off against leaving instruments unchanged.'}</div>${button('Reset to current','reset-trial','','reset-trial')}</aside><div>${chartPanel(true)}<div id="trials"></div></div></div>
 <div class="forecast-brief" id="forecast-brief" aria-live="polite"></div>
 <div class="bets">${predictions.map(([k,label])=>`<fieldset><legend>${label}</legend>${choices(['Fall','Steady','Rise'],k,r[k])}</fieldset>`).join('')}</div>
 <p class="error" id="error" role="alert"></p>
 ${actions(button('Back to briefing','back-brief'),primary('Lock prediction','forecast'))}`;
}
function untried(r){
 return r.q?[]:({1:['rate'],3:['spend','tax','sub'],4:['omo','rr','fx']})[r.chapter].filter(k=>!r.tried?.includes(k)).map(k=>fields.find(f=>f[0]===k)[1]);
}
function delta(r,k){
 const d=round(r.draft[k]-defaults(r.e)[k]);
 const sign=['rate','tax','rr','fx'].includes(k)?-d:d;
 return `${d>0?'+':''}${d}${['fx','omo'].includes(k)?' bn':' pp'} · ${sign>0?'Expansionary':sign<0?'Contractionary':'Neutral'}`;
}
function paintLevers(r){
 for(const [k] of available()){
  const el=$('delta-'+k);if(!el)continue;
  if(k==='rate'){
   const [lo,hi]=bounds(r.chapter,r.e,k);
   el.closest?.('label').style.setProperty('--angle',(-135+270*(r.draft[k]-lo)/(hi-lo))+'deg');
  }
  const label=delta(r,k);el.textContent=label;
  el.closest?.('label').style.setProperty('--sense',label.includes('Expansionary')?'#216245':label.includes('Contractionary')?'#922f24':'#49546a');
 }
 if(r.step===2)$('trial-note').textContent=untried(r).length?'Try each new lever at least once. You can return to the starting value. Remaining: '+untried(r).join(', '):'Trial complete. Check the differences against holding policy steady.';
}
function reveal(r,h){
 return `<section class="reveal"><h2 id="screen-title" tabindex="-1">What did the economy do?</h2><div class="reels">${predictions.map(([k,label,key])=>{
 const v=h.e[key],change=v-h.before[key],match=h[k]===direction(change);
 return `<div><b><em>${pct(v)}</em></b><small>${label}<br>${signed(change)} pp<br>Your call: ${['fall','steady','rise'][h[k]]}<br>${match?'✓ Match':'Review'}</small></div>`}).join('')}</div></section>`;
}
function pendingText(x){
 const channel={rate:'borrowing costs',spend:'public demand',tax:'tax burden',sub:'energy relief'};
 return `Q${x.due+1} · Earlier policy moves push ${channel[x.key]} ${x.impulse>0?'up':'down'} (${signed(x.impulse)} pp).`;
}
// Expand the supplied assessment format into labelled, keyboard-accessible inputs.
const finalItems=datasets.items.items.filter(i=>i.use==='summative');
function formItems(r){return r.itemIds.map(id=>finalItems.find(i=>i.id===id))}
function reviewFields(p){
 switch(p.type){
 case 'numeric':return p.fields.map(f=>[f.label+' ('+(f.unit||'%')+')',null,v=>Math.abs(+v-f.answer)<=f.tolerance+1e-9]);
 case 'choice':case 'optionBank':return [['',p.options,v=>p.options.some(o=>o.id===v&&(o.correct||o.rubricLevel>=3))]];
 case 'categorize':return p.entries.map(e=>[e.text,p.categories,v=>v===e.correctCategoryId]);
 case 'grid':return p.rows.flatMap(row=>p.columns.map(c=>[row.text+' · '+c.label,c.options,v=>v===p.answerKey[row.id][c.id]]));
 case 'ordering':return p.correctOrder.map((id,i)=>['Step '+(i+1),p.steps,v=>v===id]);
 case 'text':return [];
 }
}
function rotate(a,n){const k=n%a.length;return [...a.slice(k),...a.slice(0,k)]}
function reviewQuestion(r,item,i,caption=null){
 return `<section class="study"><strong>${caption||((i+1)+' / '+r.itemIds.length)} · ${item.objectiveCode}</strong>${voice('Dr. Smith',item.stem)}${item.parts.map((p,j)=>{
 const id=i+'-'+j;
 if(p.type==='text')return `<label>${escapeHTML(p.prompt)}<textarea maxlength="800" data-review="${id}">${escapeHTML(r.responses[id]||'')}</textarea></label>`;
 return (p.prompt?`<p>${escapeHTML(p.prompt)}</p>`:'')+reviewFields(p).map(([label,opts],n)=>{
 const key=id+'-'+n,value=escapeHTML(r.responses[key]??'');
 return `<label>${escapeHTML(label||'Choose an answer')}${opts?`<select data-review="${key}"><option value="">Select…</option>${rotate(opts,r.attempt+(Number(i)||String(i).length)+j+n).map(o=>`<option value="${o.id}" ${o.id===value?'selected':''}>${escapeHTML(o.label||o.text)}</option>`).join('')}</select>`:`<input type="number" step="any" data-review="${key}" value="${value}">`}</label>`;
 }).join('');
 }).join('')}</section>`;
}
function gradeItem(item,i,responses){
 let sum=0,total=0,missing=false;
 for(const [j,p] of item.parts.entries()){
  const fields=reviewFields(p);if(!fields.length)continue;
  const hits=fields.filter(([,opts,check],n)=>{
   const value=responses[i+'-'+j+'-'+n];
   if(value==null||value===''){missing=true;return false}
   return check(value);
  }).length;
  const weight=p.weight??1;
  total+=weight;sum+=weight*(p.type==='ordering'?Number(hits===fields.length):hits/fields.length);
 }
 if(missing)return null;
 return item.scoring.method==='rubric'?Number(sum===total):sum/total;
}
function assessment(){
 if(run().hearingScore==null)return hearing(run());
 const r=run(),i=r.reviewIndex||0;
 return `<progress class="exam-progress" max="${r.itemIds.length}" value="${i}"></progress><p>Chapter score ≥ 60 · Assessment ≥ 70%. Progress is saved after each answer.</p>
 ${reviewQuestion(r,formItems(r)[i],i)}
 <p class="error" id="error" role="alert"></p>${actions(i?button('Previous question','prev-item'):'',primary(i===r.itemIds.length-1?'Submit review':'Next question','assessment'))}`;
}
// The hearing is scored independently of the summative form.
function hearingItems(r){
 const c=r.chapter,record=chapters[c].council_hearing.items;
 const q=c===3?2:0,round=r.history[q],pledge=chapters[c].quarters[q].press_conference[round.press];
 const item=byId(record[0].id),p=extend(c,r.e).at(-1),e=r.e;
 const tight=c===4&&p.inf<0||c===1&&[...r.history.map(h=>h.e),...extend(c,e)].some(v=>v.jobs>7);
 const reserve=c===4&&r.history.some(h=>h.e.cover<5);
 const stress=c===3&&r.history.some(h=>h.e.def>6);
 const rows=c===3?[
 ['Weak demand alongside high energy costs','Overheating without a supply shock'],
 [stress?'Scale back spending early and preserve targeted aid':'Use targeted energy support and modest spending early','Wait until Q4 to offset a Q1 supply shock'],
 ['Aid lowers measured energy costs while spending supports hiring','Spending cuts directly boost hiring'],
 ['Track the deficit against 6% and inflation against 7%','Watch only the policy rate']
 ]:c===1?[
 ['Credit demand followed by an energy shock','A collapse in import demand alone'],
 [tight?'Moderate early hikes to protect jobs':'Act on excess demand before the Q3 shock','Try to reverse Q3 energy costs in Q4'],
 ['Borrowing costs affect spending with a lag','Interest rates set energy prices immediately'],
 ['Monitor job losses and the 7% unemployment ceiling','Accept unlimited unemployment']
 ]:[
 ['Capital outflows weakened the mark','A stronger mark raised import costs'],
 [tight?'Avoid excessive early rate increases':reserve?'Reduce FX sales and rely more on rates early':'Use an early rate response with limited FX sales','Sell all reserves in Q4'],
 ['A stronger interest differential supports the mark and reduces import pressure','Selling FX replenishes reserves'],
 ['Track five months of cover and avoid projected deflation','Ignore reserves if the mark rises']
 ];
 const stem=`Q4 inflation ${pct(e.inf)}, unemployment ${pct(e.jobs)}, projected inflation ${pct(p.inf)}. ${c===4?'Lowest import cover '+Math.min(...r.history.map(h=>h.e.cover)).toFixed(2)+' months.':c===3?'Peak deficit '+pct(Math.max(...r.history.map(h=>h.e.def)))+'.':''} Explain the shock, your response and the trade-off.`;
 const main={...item,stem,parts:item.parts.map((part,i)=>({...part,prompt:['What was the shock?','What would you do and when?','How does it work?','What limit matters?'][i],options:rows[i].map((text,j)=>({id:String(j),text,correct:j===0}))})),scoring:{method:'partial'}};
 return pledge.promise_remembered?[main,{...byId(record[1].id),stem:'You said “'+pledge.text+'” Which outcome would break that promise?'}]:[main];
}
function hearing(r){
 const i=r.hearingIndex||0,items=hearingItems(r);
 return reviewQuestion(r,items[i],'hearing'+i,'Chapter Review · '+(i+1)+' / '+items.length)+
 `<p id="error" role="alert"></p>`+actions(primary(i+1===items.length?'Begin assessment':'Review your promise','hearing'));
}
function recap(r){
 const sets={
 1:['A1','A2','A4','A5','B5',['Would a larger Q3 hike have stopped the energy price jump?','No. Rates affect demand with a delay.']],
 3:[['How do repeated deficits affect debt when growth is weak?','The debt ratio rises as borrowing accumulates.'],'C6','C3',['What happens when an energy subsidy ends overnight?','Measured inflation jumps as households pay the full price.']],
 4:[['A neighbour cuts rates. What happens to your currency, all else equal?','It tends to appreciate as investors seek the higher relative return.'],['What does a swap line provide?','A temporary foreign currency loan between central banks.'],['A currency falls 10%. Imports account for 40% of spending. Pass-through is 0.5. How much does inflation rise?','Two percentage points.'],'D4',['With open capital flows and an independent policy rate, what must you give up?','A fixed exchange rate.']]
 };
 return `<details class="coach"><summary>Chapter Review · unscored practice</summary>${sets[r.chapter].map((k,i)=>{
 const item=typeof k==='string'?byId('Ch'+r.chapter+'-'+k+'-F'):null;
 return `<details><summary>${escapeHTML(item?item.stem:k[0])}</summary>${voice('Dr. Smith',item?item.feedback.explanation:k[1])}</details>`;
 }).join('')}</details>`;
}

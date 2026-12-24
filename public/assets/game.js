const $ = id => document.getElementById(id);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const round = n => Math.round(n * 100) / 100;
const pct = n => n.toFixed(1) + '%';
const signed = n => (n > 0 ? '+' : '') + n.toFixed(1);
const escapeHTML = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scenarios={
  1:{role:'Central Bank Governor',target:'Inflation below 7% in the Q8 projection',guard:'Unemployment at or below 7% through Q8'},
  3:{role:'Finance Minister',target:'Q4 unemployment at or below 6.7%',guard:'Every quarter: inflation ≤ 7% and deficit ≤ 6% of GDP'},
  4:{role:'Governor and Finance Minister',target:'Inflation below 6% in Q4 and Q8',guard:'At least 5 months of import cover every quarter and Q8 inflation ≥ 0%'}
};
const events = {
 '1-1':['Fiscal advice',['Keep the spending plan','Advise a spending cut']],

 '3-2':["Next year’s budget",['Large · spending +2','Medium · spending +1, subsidy +1','Small · no change']],
 '3-1':['Kestrel Motors strike',['Stay out','Issue a public statement','Mediate a settlement']],
 '4-1':['Regional summit',['Go it alone','Issue a joint statement','Coordinate with Valdora']],
 '4-2':['Market panic',['Manage domestically','Request a Valdora swap line']]
};
const terms = {
 'Inflation':'The rate at which the general price level rises. Demand, production costs, import prices and expectations can all move it.',
 'Policy rate':'The central bank’s benchmark rate. It changes borrowing costs first, with later effects on spending, prices and jobs.',
 'GDP growth':'The change in real output. Growth above trend generally supports employment.',
 'Unemployment':'The share of the labor force without a job. Weak demand can raise unemployment with a delay.',
 'Budget deficit':'Government spending minus revenue, shown as a percentage of GDP. A larger deficit usually adds to debt.',
 'Public debt':'Accumulated government obligations. Deficits and interest costs add to debt, while GDP growth can reduce the debt ratio.',
 'FX reserves':'Foreign currency assets held by the central bank. Selling reserves supports the mark but leaves a smaller buffer.',
 'Open market operations':'Bond purchases add liquidity. Bond sales withdraw liquidity and restrain credit.',
 'Reserve requirement':'The share of deposits banks must hold. Raising it restricts lending.',
 'Stagflation':'Weak output or employment alongside high inflation. A supply shock can push prices up while weakening activity.',
 'Policy trilemma':'An economy cannot simultaneously fix the exchange rate, allow free capital movement, and run an independent monetary policy.',
 'Credibility':'How much the public believes the central bank. It affects inflation expectations and falls when guidance is contradicted.'
};
const fields=[
 ['rate','Policy rate','%','At most 2 percentage points per quarter.'],
 ['omo','Open market operations','','−1 Inject   /   0 Neutral   /   +1 Withdraw. Resets each quarter.'],
 ['rr','Reserve requirement','%','Higher requirements leave less money available for bank loans.'],
 ['fx','Net FX sales',' bn','A negative setting buys reserves. Sales are limited by import cover.'],
 ['spend','Spending adjustment',' pp of GDP','Relative to the baseline spending path.'],
 ['tax','Income tax adjustment',' pp of GDP','Positive values raise revenue and reduce disposable income.'],
 ['sub','Targeted energy subsidy',' pp of GDP','Reduces energy-price pressure and adds a fiscal cost.']
];
const metric = [['inf','Inflation','%'],['jobs','Unemployment','%'],['gdp','GDP growth','%'],['rate','Policy rate','%'],['def','Budget deficit','%'],['debt','Public debt','%'],['fx','FX reserves',' bn'],['mark','Exchange rate',''],['cover','Import cover',' months'],['y','Output gap','%'],['expect','Expected inflation','%']];
const storageKey = 'macrodemy-v3';
const fresh = () => ({schema:2,run:null,history:[]});
let profile = fresh();
try { const data = upgradeProfile(JSON.parse(localStorage.getItem(storageKey))); if (validProfile(data)) profile = data; } catch {}
photoMode=false;
let mapPreview=false, briefLens='indicators';
let page = 'home', chartKey = 'inf', nextFocus = false, storageOK = true;
const run = () => profile.run;
const scenario = () => scenarios[run().chapter];
const entry = () => content[run().chapter].rounds[run().q];
function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(profile));} catch {storageOK = false;}
}
function begin(chapter) {
  const e=initial(chapter), id=Date.now();
  const blueprint=assessmentBlueprint[chapter];
  const offset=id%blueprint.length;
  const itemIds=[...blueprint.slice(offset),...blueprint.slice(0,offset)];
  profile.run={id,version:ENGINE_VERSION,parameters,start:e,attempt:1,responses:{},reviewIndex:0,chapter,q:0,step:-2,e,draft:defaults(e),before:e,history:[],answer:null,pred:null,reason:null,reply:null,press:null,event:null,desk:'monetary',riskOK:false,assessment:[],itemIds,report:null};
  chartKey='inf';mapPreview=false;briefLens='indicators';save();go('game');
}
function guidance(r){return r.chapter===1||r.chapter===3&&r.q===0?'Guided':r.chapter===3?'Standard':'Expert';}
function comparator(c,reference){
 let e=initial(c);
 for(let q=0;q<4;q++){
  const p=defaults(e);
  if(reference&&c===1)p.rate=11;
  if(reference&&c===3){p.spend=1.5;p.sub=1;}
  if(reference&&c===4){p.rate=8;p.fx=Math.min(2,bounds(c,e,'fx')[1]);}
  e=simulate(c,q,e,p,{press:reference&&c===1?0:1,message:reference&&c===1?{stance:"hawkish",guidance:"tight"}:undefined,event:c===1&&q===2?1:0,forecast:true}).e;
 }
 return {e,projection:extend(c,e).at(-1)};
}
function annual(r){
 const c=r.chapter,base=comparator(c,false),ref=comparator(c,true);
 const forward=extend(c,r.e), projection=forward.at(-1);
 const passedMandate=target(c,r.e,projection);
 const guarded=guardrailsHeld(c,r.history,forward);
 const key=c===3?'jobs':'inf';
 const progressAt=(actual,hold,reference)=>Math.abs(hold[key]-reference[key])<1e-8?0:clamp((hold[key]-actual[key])/(hold[key]-reference[key]),0,1);
 const progress=(35*progressAt(r.e,base.e,ref.e)+25*progressAt(projection,base.projection,ref.projection))/60;
 const main=c===1?35:30,statements=c===1?25:30;
 const breakdown=[
 ['Main target',Math.round(main*progress),main],
 ['Guardrails',guarded?15:0,15],
 ['Quarter challenges',Math.round(15*r.history.filter((h,i)=>h.correct&&(c!==4||i!==2)).length/(c===4?3:4)),15],
 ['Chapter Review & statements',Math.round(statements*(r.hearingScore??0)),statements],
 ['Credibility',Math.round(r.e.cred/10),10]
 ];
 
 const subtotal=breakdown.reduce((n,row)=>n+row[1],0);
 if((!passedMandate||!guarded)&&subtotal>59)breakdown.push(['Mission limit',59-subtotal,0]);
 const msi=Math.round(r.history.reduce((n,h,i)=>n+stability(h.e,c)*[.2,.2,.25,.35][i],0));
 const learning=Math.round(100*r.history.reduce((n,h)=>n+Number(h.correct)+predictions.filter(([k,,key])=>h[k]===direction(h.e[key]-h.before[key])).length,0)/16);
 return {breakdown,msi,learning,score:Math.max(0,breakdown.reduce((a,row)=>a+row[1],0)),base:base.e,ref:ref.e,projection,passedMandate,guarded};
}
const button=(label,action,value='',classes='')=>`<button type="button" class="${classes}" data-action="${action}" data-value="${value}">${label}</button>`;
const callout=(title,body,kind='')=>`<section class="callout ${kind}"><strong>${title}</strong><p>${body}</p></section>`;
const actions=(...buttons)=>`<div class="actions">${buttons.join('')}</div>`;
const title=(label,heading,body='')=>`<div class="eyebrow">${label}</div><h1 tabindex="-1" id="screen-title">${heading}</h1>${body?`<p class="lede">${body}</p>`:''}`;
const primary=(label,action,value='')=>button(label,action,value,'primary');
function go(view) {
 const r=run();
 const cue=view==='home'?'back':view!=='game'?'next':r.step===6&&!r.revealed?'reels':r.step===0&&!r.mailRead?'paper':r.step===10?'press':r.step===9&&!r.reportRead&&r.report?.passed?'award':'next';
 sound(cue);page=view;nextFocus=true;render();}
function render() {

  if(document.body){
   document.body.dataset.view=page;
   document.body.dataset.chapter=page==='game'?String(run().chapter):'';
  }
  $('app').innerHTML=page==='home'?startScreen():page==='cabinet'?cabinet():page==='orientation'?orientation():page==='chapters'?chapterSelect():game();
  if(document.body)arrangeFrame();
  document.body?.classList.toggle('in-office',page==='game');
  $('save-status').textContent=!storageOK?'Saving unavailable':run()?'Local save active':'Offline simulation';
  if(page==='game'&&run().step===6&&!mapPreview)animateFigures();
  if(nextFocus) {($('screen-title')||document.querySelector('.desk .primary'))?.focus({preventScroll:true});window.scrollTo(0,0);nextFocus=false;}
  if(page==='game' && !mapPreview && run().step===2) updatePreview();
  if(page==='game'&&!mapPreview&&[2,4].includes(run().step))paintLevers(run());
  if(page==='game' && !mapPreview && run().step===4) updateRisk();
}
function chapterSelect(){return startScreen()}
function choices(options,name,value=null) {
  return options.map((o,i)=>`<label class="option ${name==='challenge'&&guidance(run())==='Guided'&&i===entry().quiz[2]?'recommended':''}"><input name="${name}" type="radio" value="${i}" ${value===i?'checked':''}><span>${escapeHTML(o)}</span></label>`).join('');
}
function questions(items,prefix,answers=[]) {
  return items.map(([prompt,options],i)=>`${hints(r)}<fieldset><legend>${escapeHTML(prompt)}</legend>${choices(options,prefix+i,answers[i])}</fieldset>`).join('');
}
function allAnswers(prefix,n) {
  return Array.from({length:n},(_,i)=>Number(document.querySelector(`input[name="${prefix+i}"]:checked`)?.value ?? -1));
}
function error(message) {
 if(document.body && run()?.step===2 && $('app').classList.contains('compact')){
   const tabs=document.querySelector('.forecast-switch');
   if(tabs)tabs.children[predictions.some(([k])=>run()[k]==null)?2:0].click();
 }
 sound('error');$('error').textContent=message;}
function chart(history,key,forecast,showLimits=true,baseline=[]) {
  const r=run(), m=metric.find(row=>row[0]===key), unit=m[2]||'';
  const values=history.map(e=>e[key]), future=forecast??[];
  const threshold=showLimits?({1:{inf:7,jobs:7},3:{inf:7,jobs:6.7,def:6},4:{inf:6,cover:5}}[r.chapter][key]):undefined;
  const sample=[...values,...future,...baseline,...(threshold===undefined?[]:[threshold])];
  const lo=Math.floor(Math.min(...sample)-.3),hi=Math.ceil(Math.max(...sample)+.3);
  const x=i=>48+i*368/Math.max(4,values.length+future.length-1);
  const y=v=>114-(v-lo)/(hi-lo)*91;
  const point=(v,i)=>`${x(i)},${y(v)}`;
  const points=values.map(point);
  const forward=[points.at(-1),...future.map((v,i)=>point(v,values.length+i))];
  const limits=threshold===undefined?'':`<line class="limit" x1="48" x2="440" y1="${y(threshold)}" y2="${y(threshold)}"/><text x="446" y="${y(threshold)+4}">${threshold}${unit}</text>`;
  const accessible=`${m[1]} history: ${values.map(v=>v.toFixed(1)+unit).join(', ')}${future.length?'; forecast: '+future.map(v=>v.toFixed(1)+unit).join(', '):''}`;
  return `<svg class="plot" viewBox="0 0 492 148" role="img" aria-label="${accessible}">
   ${[lo,(lo+hi)/2,hi].map(v=>`<line x1="48" x2="440" y1="${y(v)}" y2="${y(v)}"/><text x="5" y="${y(v)+4}">${Number(v.toFixed(1))}${unit}</text>`).join('')}
   ${limits}${future.length?`<polygon fill="#b3914b" opacity=".22" points="${[...forward,...baseline.map((v,i)=>point(v,values.length+i)).reverse()].join(' ')}"/><polyline class="hold-path"  points="${[points.at(-1),...baseline.map((v,i)=>point(v,values.length+i))].join(' ')}"/><polyline class="projection" points="${forward.join(' ')}"/>`:''}
   <polyline points="${points.join(' ')}"/>${values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4"/>`).join('')}
   ${future.map((v,i)=>`<circle class="forecast-dot" cx="${x(values.length+i)}" cy="${y(v)}" r="4"/>`).join('')}
   ${Array.from({length:values.length+future.length},(_,i)=>`<text text-anchor="middle" x="${x(i)}" y="139">${i===0?'Start':'Q'+i}${i>=values.length?' est.':''}</text>`).join('')}</svg>`;
}
function chartPanel(withForecast=false) {
  const r=run(), keys=metric.filter(m=>r.chapter===4 || !['fx','mark','cover'].includes(m[0]));
  return `<section class="chart-panel"><div class="chart-head"><h2>${withForecast?'Policy forecast':'Indicator history'}</h2><label class="sr-only" for="chart-key">Indicator</label><select id="chart-key">${keys.map(([key,name])=>`<option value="${key}" ${key===chartKey?'selected':''}>${name}</option>`).join('')}</select></div>
   <div id="plot">${withForecast?'':chart([initial(r.chapter),...r.history.map(h=>h.e)],chartKey)}</div>${withForecast?'<p class="muted" id="range-description" aria-live="polite"></p>':''}</section>`;
}

function game() {
 const r=run(), step=r.step;
 const interlude=mapPreview?'':presentation(r);
 const onMap=mapPreview||step===-2||step===11;
 const stop=stations.find(x=>x[2]===step)||(step===6?stations[5]:null);
 const headings={[-1]:r.introRead?'The Mandate':'Prologue',0:entry().title,1:'The economy at a glance',2:'Try the levers, then make your prediction',3:r.chapter===3?'The Fiscal Briefing':'The Monetary Committee',4:r.chapter===1?'The Monetary Desk':r.chapter===3?'The Fiscal Desk':'Set Economic Policy',6:'What happened in Quarter '+(r.q+1),8:'Chapter Review',9:'Annual Report · Year One',10:'The cameras are waiting'};
 const bodies={[-1]:mandate,0:opening,1:briefScreen,2:forecastRoom,3:committee,4:decision,6:outcome,8:assessment,9:report,10:pressScreen};
 const tips=interlude||onMap?'':coach(r);
 const main=onMap?atlas():rail(r)+room(r,interlude||`${title(stop?`Quarter ${r.q+1} · ${stop[1]}`:'Chapter '+roman[r.chapter],headings[step])}${bodies[step]()}${tips?`<details class="notes" ${guidance(r)==='Guided'&&r.step===0?'open':''}><summary>Dr. Smith · Notes</summary>${tips}</details>`:''}${practice(r)}`);
 return `<div class="office ${onMap?'map-office':''}">${main}${ledgerPanel()}</div>`;
}
function mandate() {
 const r=run();
 const body=`Your mandate: ${scenario().target}. Guardrail: ${scenario().guard}.`;
 if(!r.introRead){
  const stories=content[r.chapter].stories.filter(t=>!t.startsWith('Variant'));
  const index=Math.min(r.prologueIndex||0,stories.length-1);
  const text=escapeHTML(stories[index]);
  const titles=r.chapter===1?["The Governor resigns","Your appointment","The mandate"]:r.chapter===3?["The crisis","The challenge","Your appointment"]:["The shock","The challenge","Your appointment"];
  return `<section class="prologue-story"><article class="prologue-paper"><small>VOL. I · NO. ${index+1} <span>ONE MARK</span></small><div class="paper-masthead">The Metunia<br>Ledger</div><hr><small>PROLOGUE · SPECIAL EDITION</small><h2>${escapeHTML(titles[index]||'The year ahead')}</h2><div class="paper-city"></div><p>${text}</p></article><article class="prologue-card"><small>PROLOGUE · ${index+1} / ${stories.length}</small><h2>${escapeHTML(titles[index]||'The year ahead')}</h2><p>${text}</p><div class="story-dots" aria-label="Story progress">${stories.map((_,i)=>`<span class="${i===index?'current':''}"></span>`).join('')}</div></article></section><div class="prologue-steps">${stories.map((_,i)=>`<div class="${i===index?'current':''}"><b>${i+1}</b><span>${escapeHTML(titles[i]||'The year ahead')}</span></div>`).join('')}</div>${actions(button('Skip prologue','show-letter'),index?button('Previous','story-back'):'',primary(index===stories.length-1?'Open the mandate letter':'Next',index===stories.length-1?'show-letter':'story-next'))}`;
 }
 return `<article class="mandate-letter"><div class="letterhead"><span class="seal" aria-hidden="true">M</span><div><strong>Economic Development Council</strong><small>Republic of Metunia · Year One</small></div></div><p><strong>Dear ${r.chapter===1?'Governor':'Minister'},</strong></p><p>${escapeHTML(body)}</p>
 <dl><div><dt>Year-end target</dt><dd>${scenario().target}</dd></div><div><dt>Guardrail</dt><dd>${scenario().guard}</dd></div></dl><p>The Chapter Review will compare your decisions, forecasts and results.</p><p class="signature">With confidence,<br>Chair Varga</p></article>
 ${actions(button('Back to map','mandate-map'),primary('I accept the mandate','advance'))}`;
}
function quarterBrief(r) {
  if (r.chapter===1&&r.q===1) return `Loans and investment are reacting to the first policy decision. Current inflation is ${pct(r.e.inf)} and growth is ${pct(r.e.gdp)}.`;
  if (r.chapter===1&&r.q===3) return `The government wants a year-end decision. Inflation is ${pct(r.e.inf)}, unemployment is ${pct(r.e.jobs)}, and Jean has announced a cut in income tax.`;
  return entry().story;
}
function opening() {
  const r=run(), arriving=r.e.pipeline.filter(e=>e.due===r.q);
  const mood=r.e.approval<40?'Unrest':r.e.y<-.5?'Sluggish':r.e.inf>9?'Clouds':'Calm';
  return `<section class="opening-weather"><img src="assets/art/part${mood}.png" alt=""><div><strong>${({Unrest:'Public unrest',Sluggish:'Sluggish economy',Clouds:'Clouds gathering',Calm:'Calm conditions'})[mood]}</strong><small>Quarter ${r.q+1} · Economic climate</small></div></section>
   <article class="dispatch"><div class="paper-name">The Metunia Ledger</div><div class="paper-rule">QUARTER ${r.q+1} · YEAR ONE · NEWS FLASH <span>ONE MARK</span></div><p>${escapeHTML(entry().title)}</p></article><div class="opening-city" aria-hidden="true"></div>
   <div class="opening-context">${callout('Where we stand',escapeHTML(quarterBrief(r)))}${callout('Arriving this quarter',arriving.length?arriving.map(pendingText).join('<br>'):'No earlier policy adjustments are scheduled to arrive this quarter.')}</div>
   ${r.q>0?`<p class="follow-up">Last quarter in the Ledger <strong>${escapeHTML(r.history.at(-1).headline||'The quarter closed')}</strong></p>`:''}
   ${events[`${r.chapter}-${r.q}`] && r.q>0?callout('Special briefing',`The briefing includes <strong>${events[`${r.chapter}-${r.q}`][0].toLowerCase()}</strong> on the decision agenda.`,'warn'):''}
   ${actions([1,4].includes(r.chapter)&&r.q===2?button('Read the extra edition','crisis'):'',primary('Go to briefing','advance'))}`;
}

function sliders(list){
 const r=run();
 return `<div class="sliders">${list.map(([k,label,unit,desc])=>{
  const [low,high,step]=bounds(r.chapter,r.e,k);
  return `<label class="slider instrument-${k}" for="lever-${k}"><span><strong>${label}</strong><output id="value-${k}">${r.draft[k]}${unit}</output></span>${k==='rate'?'<span class="dial" aria-hidden="true"></span>':''}<input id="lever-${k}"  type="range" min="${low}" max="${high}" step="${step}" value="${r.draft[k]}" data-lever="${k}" data-unit="${unit}"><span class="delta" id="delta-${k}"></span><small>${desc}</small></label>`;
 }).join('')}</div>`;
}
const available=()=>fields.filter(([k])=>chapterTools[run().chapter].includes(k));
const fiscalFields=()=>available().filter(([k])=>['spend','tax','sub'].includes(k));
const monetaryFields=()=>available().filter(([k])=>['rate','omo','rr'].includes(k));
function updatePreview() {
  const r=run();
  const {path,e:year,extended}=projectYear(r);
  const hold=projectYear(r,true);
  $('trials').innerHTML=tinyCharts(r,['inf','jobs','y'].filter(k=>k!==chartKey),true);
  $('plot').innerHTML=chart([initial(r.chapter),...r.history.map(h=>h.e)],chartKey,[...path,...extended].map(e=>e[chartKey]),true,[...hold.path,...hold.extended].map(e=>e[chartKey]));
  const unit=metric.find(m=>m[0]===chartKey)[2];
  $('forecast-brief').innerHTML=`<div><small>Q4 projected inflation</small><strong>${pct(year.inf)}</strong></div><div><small>Q4 unemployment</small><strong>${pct(year.jobs)}</strong></div><div><small>Q8 projected inflation</small><strong>${pct(extended.at(-1).inf)}</strong></div>`;
  $('range-description').textContent=`Q4: trial ${year[chartKey].toFixed(1)}${unit}, hold ${hold.e[chartKey].toFixed(1)}${unit}. Burgundy = trial; gray = hold. Q5–Q8 assume scheduled shocks end.`;
}
function voice(who,s) {
  const role=who==='Dr. Smith'?'Chief Economist':who==='David'?'Price stability':who==='Lauren'?'Jobs and growth':who==='Jean'||who==='Minister Jean'?'Finance Ministry':'Committee guest';
  return `<article class="voice"><div class="avatar" aria-hidden="true">${portrait(who)}</div><div><strong>${escapeHTML(who)}</strong> <small>${role}</small><p>“${escapeHTML(s)}”</p></div></article>`;
}
function explainAnswer(r){
 const [,opts,key,why]=entry().quiz;
 return callout(r.answer===key?'Correct':'Review · '+escapeHTML(opts[key]),escapeHTML(why))+cardHTML(topic(r));
}
function committee() {
  const r=run(), item=entry(), [prompt,opts]=item.quiz;
  const voices=item.dialogue.filter(([who])=>who!=='Dr. Smith');
  if(r.chapter!==3&&!voices.some(([who])=>who==='David')) voices.push(['David','Keep inflation expectations anchored. Watch how today’s decision affects the next quarter.']);
  if(r.chapter!==3&&!voices.some(([who])=>who==='Lauren')) voices.push(['Lauren','Keep the cost to jobs and output in view while you decide.']);
  const advice=item.dialogue.find(([who])=>who==='Dr. Smith')?.[1]||'Use the forecast to compare your policy with the opening conditions.';
  return `<section class="committee-board"><div class="meeting-art" role="img" aria-label="The committee meeting"></div><div class="voices">${voices.map(([who,s])=>voice(who,s)).join('')}${advisor(r,advice)}</div></section>
   ${item.minister?`<fieldset><legend>Minister Jean · ${escapeHTML(item.minister[0])}</legend>${choices(item.minister[1],'reply',r.reply)}</fieldset>`:''}
   ${hints(r)}<fieldset><legend>${escapeHTML(prompt)}</legend>${choices(opts,'challenge',r.answer)}</fieldset><div id="why" aria-live="polite">${r.answer!=null?explainAnswer(r):''}</div><p class="error" id="error" role="alert"></p>
   ${actions(button('Back to forecast','back-forecast'),primary('Go to the decision','committee'))}`;
}
function decision() {
  const r=run(), final=r.chapter!==4||r.desk==='fiscal', event=events[`${r.chapter}-${r.q}`];

  const levers=r.chapter===4?(final?fiscalFields():monetaryFields()):available();
  return `<div class="decision-grid"><section class="decision-control">
   <div class="decision-heading">${r.chapter===4?(final?'Fiscal Desk · Finance Minister':'Monetary Desk · Governor'):r.chapter===3?'Fiscal Desk · Finance Minister':'Monetary Desk · Governor'}</div>
   ${sliders(levers)}${r.chapter===4&&!final?exchangeBlock(r):''}${levers.some(row=>row[0]==='rate')?'<div id="stance"></div>':''}
   ${final?`<fieldset><legend>What is your main policy objective?</legend>${choices(['Contain price pressure','Protect output and employment','Limit financial or fiscal risk'],'reason',r.reason)}</fieldset>`:''}
   </section><aside class="decision-context">
   ${event&&final?`<fieldset><legend>${event[0]}</legend>${choices(r.chapter===4&&r.q===2&&!r.e.coordinated?event[1].slice(0,1):event[1],'event',r.event)}${r.chapter===4&&r.q===2&&!r.e.coordinated?'<p>A swap line requires coordination at the Q2 summit.</p>':''}</fieldset>`:''}
   ${r.chapter===3?callout('Central Bank · Read only',`Current policy rate: ${pct(r.e.rate)}. The independent central bank follows its policy rule.`):''}
   ${r.chapter===4&&final?callout('Monetary settings confirmed',`Rate ${pct(r.draft.rate)} · OMO ${r.draft.omo} · Required reserves ${r.draft.rr}% · FX sales ${r.draft.fx} bn`):''}
   ${r.chapter===1?jeanPanel(r):''}
   <section class="tool-list"><h3>Your tools</h3>${fields.map(([k,label])=>`<div><span class="${chapterTools[r.chapter].includes(k)?'available':'locked'}"></span><span>${label}<small>${chapterTools[r.chapter].includes(k)?'Available':'Not available in this chapter'}</small></span></div>`).join('')}</section>
   </aside></div>
   <div id="risk"></div><p class="error" id="error" role="alert"></p>${actions(r.chapter===4&&final?button('Back to monetary desk','back-monetary'):button('Back to committee','back-committee'),primary(final?'Seal the decision':'Confirm monetary policy','decision'))}`;
}
function pressScreen() {
  return `<div class="cameras" role="img" aria-label="Press conference"></div><p>Choose what you will tell the public. Markets remember commitments.</p><fieldset><legend>Public statement</legend>${entry().press.map(([line,headline],i)=>`<label class="option statement"><input type="radio" name="press" value="${i}" ${run().press===i?'checked':''}><span>${escapeHTML(line)}${chapters[run().chapter].quarters[run().q].press_conference[i].promise_remembered?'<b> · Promise</b>':''}</span><aside>The Metunia Ledger<br><strong>${escapeHTML(headline)}</strong></aside></label>`).join('')}</fieldset>
   <p class="error" id="error" role="alert"></p>${actions(button('Back to decision','back-decision'),primary('Publish statement and close quarter','publish'))}`;
}
function commit() {
  const r=run();
  let result;
  try {result=simulate(r.chapter,r.q,r.e,r.draft,{press:r.press,event:r.event??0,reply:r.reply??1});}
  catch(err){error(err.message);return;}
  r.before=r.e;r.e=result.e;
  r.endReason=dismissal(r.chapter,r.e);r.ended=Boolean(r.endReason);
  r.history.push({inputs:result.inputs,headline:ledger(r),street:streetVoice(r),pressHeadline:entry().press[r.press][1],gapPred:r.gapPred,jobsPred:r.jobsPred,before:r.before,e:r.e,policy:{...r.draft},press:r.press,event:r.event,reply:r.reply,causes:result.causes,correct:r.answer===entry().quiz[2],pred:r.pred,reason:r.reason});
  setStep(6);
}
function ledger(r) {
  const change=r.e.rate-r.before.rate, q=r.q;
  if(r.chapter===1) return selectedNews(r).headline;
  if(r.chapter===3) {
    if(q===1) return ['Strike drags on, output falls','Governor: wages must not chase prices','Governor brokers deal at Kestrel'][r.event];
    if(q===3) return !target(3,r.e)?'Unemployment still above 6.7%':guard(3,r.e)?'Metunia escapes stagflation':'Prices and budgets remain under pressure';
    return r.e.spend>0?'Policy Board backs spending to protect jobs':'Policy Board contains budget spending';
  }
  if(q===1) return ['Metunia goes its own way','Joint statement steadies the mark','Metunia and Valdora act together'][r.event];
  if(q===2&&r.event===1&&r.e.coordinated) return 'Valdora lends a hand';
  if(r.e.cover<5) return 'Reserves below the mandate target';
  if(r.e.mark<r.before.mark) return 'The mark finds its feet';
  return r.draft.fx?'Bank sells reserves to support the mark':'Mark slides and import prices rise';
}
function streetVoice(r) {
  const {e,before}=r;
  if(r.chapter===1){const voice=selectedNews(r).street_voice;return [voice.speaker,voice.quote];}
  if(r.chapter===3&&r.q===1) return r.event===2?['Kestrel Motors worker','We’re back on the line.']:['Kestrel Motors supplier','Orders are still slow while the strike goes on.'];
  if(r.chapter===4&&e.mark>before.mark) return ['Coffee shop owner','The next shipment will cost us more. I’m working out what that means for the menu.'];
  if(e.rate>before.rate) return ['Aylin, bakery owner','I’ve put the new oven on hold. The loan quote came back higher.'];
  if(e.jobs>before.jobs+.12) return ['Kestrel Motors worker','I’d take a full shift if they had one to offer.'];
  if(e.inf<before.inf-.2) return ['Market shopper','The prices are still high, but they’re climbing less quickly.'];
  return ['Market shopper','I’m watching what the next grocery trip costs.'];
}
function outcome() {
  const r=run(), h=r.history.at(-1), d=r.e.inf-r.before.inf, observed=d<-.25?0:d>.25?2:1;
  const headline=ledger(r), [speaker,quote]=streetVoice(r), m=metric.filter(([k])=>r.chapter===4||!['fx','mark','cover'].includes(k));
  const objective=[['Contain price pressure',r.e.inf<r.before.inf,'inflation fell'],['Protect output and employment',r.e.jobs<=r.before.jobs||r.e.gdp>=r.before.gdp,'growth rose or unemployment held steady or fell'],['Limit financial or fiscal risk',guard(r.chapter,r.e)&&r.e.def<=r.before.def+.5,'the guardrail held and the deficit increased by no more than half a point']][h.reason];
  const feedback=entry().quiz[3]||`Correct answer: ${entry().quiz[1][entry().quiz[2]]}.`;
  const pipeline=r.e.pipeline;
  return `<div class="debrief-columns"><div class="table-wrap"><table><thead><tr><th>Indicator</th><th>Before</th><th>After</th><th>Change</th></tr></thead><tbody>${m.filter(([k])=>['inf','jobs','y','rate',...(r.chapter===3?['def']:r.chapter===4?['cover']:[])].includes(k)).map(([k,label,u])=>`<tr><th scope="row">${label}</th><td>${r.before[k].toFixed(1)}${u}</td><td>${r.e[k].toFixed(1)}${u}</td><td class="${Math.abs(r.e[k]-r.before[k])>=.5?'changed':''}">${signed(r.e[k]-r.before[k])}</td></tr>`).join('')}</tbody></table></div><div>${callout('Why did it change?',h.causes.slice(-3).map(escapeHTML).join('<br>'))}${callout('Your prediction',`You expected inflation to ${['fall','stay roughly steady','rise'][h.pred]}. It ${['fell','stayed roughly steady','rose'][observed]} (${signed(d)} points).`)}</div></div>
   ${callout('Policy pipeline',pipeline.map(pendingText).join(' · ')||'No rate effects are waiting.')}
   <div class="debrief-news"><article class="dispatch evening"><div class="paper-name">The Metunia Ledger</div><div class="paper-rule">EVENING EDITION <span>QUARTER ${r.q+1}</span></div><h2>${escapeHTML(headline)}</h2><p>${escapeHTML(entry().press[r.press][1])}</p></article><blockquote class="street"><p>“${escapeHTML(quote)}”</p><cite>${escapeHTML(speaker)}</cite></blockquote></div>
   <details class="coach result-detail"><summary>Full indicator changes, policy analysis &amp; learning</summary>
   <div class="table-wrap"><table><thead><tr><th>Indicator</th><th>Before</th><th>After</th><th>Change</th></tr></thead><tbody>${m.map(([k,label,u])=>`<tr><th>${label}</th><td>${r.before[k].toFixed(1)}${u}</td><td>${r.e[k].toFixed(1)}${u}</td><td>${signed(r.e[k]-r.before[k])}</td></tr>`).join('')}</tbody></table></div>
   <div class="pulse"><div><small>Public approval</small><strong>${Math.round(r.e.approval)}/100</strong><span>${signed(r.e.approval-r.before.approval)} this quarter</span></div><div><small>Bank credibility</small><strong>${Math.round(r.e.cred)}/100</strong><span>${signed(r.e.cred-r.before.cred)} this quarter</span></div></div>
   
   ${callout('Market wire',`Quarterly GDP growth ${pct(r.e.quarterGrowth??100*(r.e.output/r.before.output-1))} · Annualised growth ${pct(r.e.gdp)}. The policy rate closed at ${r.e.rate.toFixed(2)}%.`)}
   ${r.chapter===4?callout('The Valdora Herald',`The mark ${r.e.dep>=0?'depreciated':'appreciated'} by ${pct(Math.abs(r.e.dep))}. Net FX sales were ${h.policy.fx} bn, leaving ${r.e.cover.toFixed(2)} months of imports.`):''}
   
   ${callout('Your policy objective',`${objective[0]}. In this quarter, ${objective[1]?'the indicators moved in line with this objective':'the indicators showed a trade-off'}. Check whether ${objective[2]}.`)}
   
   ${callout(h.correct?'Committee answer · Correct':'Committee answer · Review',escapeHTML(feedback))}
   ${cardHTML(topic(r))}${callout('Detailed causes',h.causes.map(escapeHTML).join('<br>'))}
   </details><fieldset><legend>What best explains the difference between your forecast and the result?</legend>${choices(['Delayed policy effects','A supply or market shock','Interaction between policies','Changing expectations','The results matched my predictions'],'reflection',h.reflection)}</fieldset>
   <p class="error" role="alert" id="error"></p>
   ${callout('Mandate',scenario().target)}
   ${callout(guard(r.chapter,r.e)?'Guardrail held':'Guardrail breached',scenario().guard,guard(r.chapter,r.e)?'':'warn')}
   
   ${r.ended?callout('Term ended early',escapeHTML(r.endReason||'An institutional limit was reached.'),'warn')+actions(primary('Replay chapter','replay'),button('Chapter selection','chapters')):actions(primary('Return to the year map','next-quarter'))}`;
}

function report() {
  const r=run(),s=r.report;
  return `<div class="report-top"><section class="report-score"><small>CHAPTER SCORE</small><strong>${s.score}<small> / 100</small></strong><div class="stars" aria-label="${s.stars} out of 3 stars">${'★'.repeat(s.stars)+'☆'.repeat(3-s.stars)}</div>${s.breakdown.map(([label,score,max])=>`<p>${label} · ${score} / ${max}${max>0?`<meter min="0" max="${max}" value="${score}"></meter>`:''}</p>`).join('')}<p>Assessment ${s.assessment}% · MSI ${s.msi}/100</p></section>${chartPanel()}</div>
   <div class="report-bottom"><section class="table-wrap"><table><thead><tr><th>Indicator</th><th>Start</th><th>End</th></tr></thead><tbody>${metric.filter(([key])=>r.chapter===4||!['fx','cover','mark'].includes(key)).map(([key,label,unit])=>`<tr><th>${label}</th><td>${r.start[key].toFixed(1)}${unit}</td><td>${r.e[key].toFixed(1)}${unit}</td></tr>`).join('')}</tbody></table></section><div>   ${callout(s.passedMandate?'Mandate achieved':'Mandate missed',scenario().target+(s.passed?'. Both pass thresholds met.':'. Pass requires a Chapter Score of 60 and an Assessment Score of at least 70%.'))}
   ${callout('Annual scorecard',`${scenario().target} · ${s.passedMandate?'met':'missed'}. Q4 unemployment ${pct(r.e.jobs)}, Q4 inflation ${pct(r.e.inf)}, Q8 inflation ${pct(s.projection.inf)}. Guardrails ${s.guarded?'held':'breached'}. ${!s.guarded||!s.passedMandate?'Maximum score 59.':''}`)}
   ${callout('Learning progress · '+s.learning+'%',`Quarter predictions and challenges are tracked separately. Assessment ${s.assessment>=70?'passed':'needs review'}. Gameplay ${s.score>=60?'passed':'needs another run'}.`)}
   ${callout('Try next time',!s.guarded?scenario().guard+' — test a smaller move in the forecast first.':s.passedMandate?'Compare a later policy move with your first intervention.':r.chapter===3?'Compare a targeted subsidy with broad spending.':'Compare an earlier rate adjustment with waiting until Q3.')}
   </div></div>
<details class="coach annual-details"><summary>Year in headlines, comparison and learning review</summary>   <section class="yearbook"><h2>Your year in headlines</h2><ol>${r.history.map((h,i)=>`<li><span>Q${i+1}</span><strong>${escapeHTML(h.headline||'Quarter closed')}</strong><small>Rate ${pct(h.e.rate)} · Inflation ${pct(h.e.inf)} · Approval ${Math.round(h.e.approval)}/100</small><p>${escapeHTML(h.causes.at(-1))}</p></li>`).join('')}</ol></section>
   <div class="table-wrap"><table><thead><tr><th>Score component</th><th>Points</th></tr></thead><tbody>${s.breakdown.map(([label,score,max])=>`<tr><th scope="row">${label}</th><td>${score} / ${max}</td></tr>`).join('')}</tbody></table></div>
   <div class="table-wrap"><table><thead><tr><th>Year-end comparison</th><th>Inflation</th><th>Unemployment</th><th>FX reserves</th></tr></thead><tbody>${[['Your policy',r.e],['Do nothing',s.base],['Reference policy',s.ref]].map(([label,e])=>`<tr><th scope="row">${label}</th><td>${pct(e.inf)}</td><td>${pct(e.jobs)}</td><td>${e.fx.toFixed(1)} bn</td></tr>`).join('')}</tbody></table></div>
   ${callout('Q8 outlook',`Projected inflation ${pct(s.projection.inf)}. Projected unemployment ${pct(s.projection.jobs)}.`)}
   <details class="coach"><summary>Review learning objectives</summary>${formItems(r).map((item,i)=>`<p><b>${item.objectiveCode} · ${Math.round(100*r.assessment[i])}%</b> ${s.assessment>=70?escapeHTML(item.feedback.explanation):escapeHTML(datasets.items.objectives.find(o=>o.code===item.objectiveCode)?.text||item.stem)}</p>`).join('')}</details>
   ${recap(r)}${alternativePlan(r)}
</details>   ${actions(primary('Chapter selection','chapters'),button('Replay chapter','replay'),s.assessment<70?button('Retake assessment','retake'):'')}`;
}
function starsFor(score){return score>=90?3:score>=75?2:score>=60?1:0}
function finish() {
  const r=run(), s=annual(r);
  s.assessment=Math.round(100*r.assessment.reduce((a,b)=>a+b,0)/r.assessment.length);
  s.passed=s.score>=60&&s.assessment>=70;
  s.stars=starsFor(s.score);
  r.reportRead=false;r.report=s;
  profile.history=profile.history.filter(h=>h.id!==r.id);
  profile.history.push({practice:r.practice,parameters,version:ENGINE_VERSION,start:r.start,rounds:r.history,learning:s.learning,id:r.id,chapter:r.chapter,score:s.score,assessment:s.assessment,passed:s.passed});
  setStep(9);
}
function setStep(step) {mapPreview=false;run().step=step;save();go('game');}
function updateRisk() {
  const r=run();syncFX(r);
  const reasons=policyWarnings(r.chapter,r.e,r.draft,r.event);
  if($('stance'))$('stance').innerHTML=stance(r);
  $('risk').innerHTML=reasons.length?callout('Policy risk',reasons.join(' '),'warn')+`<label class="option"><input type="checkbox" id="accept-risk" ${r.riskOK?'checked':''}>Proceed with these risks</label>`:'';
}
function termDialog(term) {
  const list=term?[term]:Object.keys(terms);
  $('dialog-title').textContent=term||'Concept cards';
  $('dialog-body').innerHTML=list.map(k=>`<div class="concept">${term?'':`<h3>${escapeHTML(k)}</h3>`}<p>${escapeHTML(terms[k])}</p></div>`).join('');
  $('reference').showModal();
}
document.addEventListener('input',ev=>{
  const node=ev.target,k=node.dataset.lever;
  if(node.id==='search-cards'){librarySearch(node.value);return}
  if(node.dataset.review!=null){run().responses[node.dataset.review]=node.value;save();return}
  if(!k||page!=='game')return;
  run().draft[k]=Number(node.value);run().riskOK=false;
  $('value-'+k).textContent=node.value+node.dataset.unit;
  sound('lever',(+node.value-node.min)/(node.max-node.min)||0);
  if(run().step===2){run().tried=[...new Set([...(run().tried||[]),k])];updatePreview();}
  if(page==='game'&&!mapPreview&&[2,4].includes(run().step))paintLevers(run());
  if(run().step===4) updateRisk();
});
document.addEventListener('change',ev=>{
  const n=ev.target, r=run();
  if(n.dataset?.review!=null){r.responses[n.dataset.review]=n.value;save();sound('pick');return}
  if(n.dataset?.lever){save();return}
  if(n.id==='chart-key') {chartKey=n.value;if(r.step===2)updatePreview();else $('plot').innerHTML=chart([initial(r.chapter),...r.history.map(h=>h.e)],chartKey);return;}
  if(page!=='game')return;
  const key={pred:'pred',jobsPred:'jobsPred',gapPred:'gapPred',challenge:'answer',reply:'reply',event:'event',reason:'reason',press:'press'}[n.name];
  if(n.name==='reflection'){r.history.at(-1).reflection=Number(n.value);save();sound('pick');return}
  if(key) {sound('pick');r[key]=Number(n.value);if(key==='event'){r.riskOK=false;updateRisk();}}
  if(n.name==='fx-choice'){
   r.draft.fx=Number(n.value);r.riskOK=false;sound('lever');updateRisk();save();
  }
  if(key==='reply'&&r.chapter===1&&r.q===2){r.event=[1,2,0][r.reply];r.riskOK=false;updateRisk()}
  if(key==='answer')$('why').innerHTML=explainAnswer(r);
  if(key==='event'&&r.chapter===3&&r.q===2){
   for(const k of ['spend','sub','tax']){
    const [lo,hi]=bounds(3,r.e,k);
    const v=clamp(r.e[k]+(k==='spend'?[2,1,0][r.event]:k==='sub'&&r.event===1?1:0),lo,hi);
    r.draft[k]=v;$('lever-'+k).value=v;$('value-'+k).textContent=v+' pp of GDP';
   }
   paintLevers(r);updateRisk();
  }
  if(n.id==='accept-risk')r.riskOK=n.checked;
  if(key||n.id==='accept-risk')save();
});
document.addEventListener('click',ev=>{
  const control=ev.target.closest('button[data-action]');
  if(!control)return;
  const {action,value}=control.dataset, r=run();
  if($('side-sheet')?.open)$('side-sheet').close();
  switch(action) {
    case 'panel':panelView(value);break;
    case 'practice':gradePractice(r,value);break;
    case 'compare-plan':comparePlan(r);break;
    case 'story-next':r.prologueIndex=(r.prologueIndex||0)+1;save();render();break;
    case 'story-back':r.prologueIndex=Math.max(0,(r.prologueIndex||0)-1);save();render();break;
    case 'show-letter':r.introRead=true;setStep(-1);break;
    case 'new-run':if(!r||r.ended||r.step===9||confirm('Start over? This will replace the current year.'))begin(Number(value));break;
    case 'cabinet':go('cabinet');break;
    case 'read-post':r.mailRead=true;save();sound('seal');nextFocus=true;render();break;
    case 'explain-result':r.revealed=true;save();sound('paper');nextFocus=true;render();break;
    case 'read-report':r.reportRead=true;save();sound('paper');nextFocus=true;render();break;
    case 'home':mapPreview=false;save();go('home');break;
    case 'home-play':if(r){mapPreview=false;go('game');}else go('chapters');break;
    case 'orientation':introIndex=0;go('orientation');break;
    case 'intro-next':if(introIndex===3)go('chapters');else{introIndex++;go('orientation')}break;
    case 'intro-back':if(!introIndex)go('home');else{introIndex--;go('orientation')}break;
    case 'advisor':if(!r.advisorUsed&&confirm('Unlock advice for this chapter?')){r.advisorUsed=true;save();sound('pick');render()}break;
    case 'history':showHistory();break;
    case 'open-mandate':if(mapPreview){mapPreview=false;go('game');}else setStep(-1);break;
    case 'mandate-map':setStep(-2);break;
    case 'show-map':mapPreview=true;go('game');break;
    case 'close-map':mapPreview=false;go('game');break;
    case 'last-edition':sound('paper');showEdition(r.history.at(-1));break;
    case 'lens':briefLens=value;render();document.querySelector(`[data-value="${value}"]`)?.focus();break;
    case 'crisis':sound('paper');showCrisis();break;
    case 'report-to-press':setStep(10);break;
    case 'reset-trial':if(r.step===2){r.draft=defaults(r.e);save();render()}break;
    case 'back-brief':setStep(1);break;
    case 'back-forecast':setStep(2);break;
    case 'back-committee':r.desk='monetary';setStep(3);break;

    case 'chapters':go('chapters');break;
    case 'resume':mapPreview=false;chartKey='inf';go('game');break;
    case 'glossary':sound('pick');library();break;
    case 'term':termDialog(value);break;
    case 'cloud':cloudDialog();break;
    case 'select':{
      const chapter=Number(value);
      if(!scenarios[chapter])break;
      if(r?.chapter===chapter){mapPreview=false;go('game');}
      else if(!r||r.step===9||r.ended||confirm('Replace the active run with this scenario? Completed scores will be kept.'))begin(chapter);
      break;
    }
    case 'advance':setStep(r.step+1);break;
    case 'forecast':if(predictions.some(([k])=>r[k]==null))error('Choose all three directions.');else if(untried(r).length)error('Try the remaining instruments before continuing.');else{r.sealed=true;setStep(3)}break;
    case 'committee':if(r.answer===null)error('Answer the committee challenge.');else setStep(4);break;
    case 'decision':{
      const final=r.chapter!==4||r.desk==='fiscal';
      if(entry().jean&&r.reply===null){error('Reply to Minister Jean.');break}
      if(final&&(r.reason===null||events[`${r.chapter}-${r.q}`]&&r.event===null&&!(r.chapter===1&&r.q===1))){error('Select your policy objective and any event response.');break;}
      if(policyWarnings(r.chapter,r.e,r.draft,r.event).length&&!r.riskOK){error('Acknowledge the policy risks or adjust the settings.');break;}
      if(!final){r.desk='fiscal';setStep(4);}else setStep(10);
      break;
    }
    case 'back-monetary':r.desk='monetary';r.riskOK=false;setStep(4);break;
    case 'back-decision':setStep(4);break;
    case 'publish':if(r.press===null)error('Select a public statement.');else commit();break;
    case 'next-quarter':if(!r.ended)setStep(11);break;
    case 'map-continue':
      if(mapPreview){mapPreview=false;go('game');break;}
      if(r.step===-2){setStep(-1);break;}
      if(r.step!==11){go('game');break;}
      if(r.q===3){setStep(8);break;}
      r.q++;briefLens='indicators';Object.assign(r,{draft:defaults(r.e),answer:null,pred:null,reason:null,reply:null,press:null,event:null,sealed:false,mailRead:false,revealed:false,jobsPred:null,gapPred:null,desk:'monetary',riskOK:false});setStep(0);break;
    case 'hearing':{
      const items=hearingItems(r),i=r.hearingIndex||0;
      const score=gradeItem(items[i],'hearing'+i,r.responses);
      if(score==null){error('Answer each part first.');break;}
      if(i===0&&items.length===2){r.hearingMain=score;r.hearingIndex=1}
      else r.hearingScore=i===0?score:(4*r.hearingMain+score)/5;
      setStep(8);break;
    }
    case 'prev-item':r.reviewIndex=Math.max(0,r.reviewIndex-1);setStep(8);break;
    case 'assessment':{
      const i=r.reviewIndex,grade=gradeItem(formItems(r)[i],i,r.responses);
      if(grade==null){error('Complete each required field.');break}
      r.assessment[i]=grade;
      if(i+1===r.itemIds.length)finish();
      else{r.reviewIndex++;setStep(8)}
      break;
    }
    case 'retake':
      r.assessment=[];r.responses=Object.fromEntries(Object.entries(r.responses).filter(([key])=>key.startsWith('practice')));r.reviewIndex=0;r.attempt++;r.itemIds=rotate(r.itemIds,3);setStep(8);break;
    case 'replay':begin(r.chapter);break;
    case 'reset':if(confirm('Delete all Macrodemy progress on this browser?')){profile=fresh();photoMode=false;save();go('home');}break;
  }
});
render();

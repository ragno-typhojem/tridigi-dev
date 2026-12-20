const $ = id => document.getElementById(id);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const round = n => Math.round(n * 100) / 100;
const pct = n => n.toFixed(1) + '%';
const signed = n => (n > 0 ? '+' : '') + n.toFixed(1);
const escapeHTML = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scenarios={
  1:{role:'Central Bank Governor',target:'Inflation below 7% in the Q8 projection',guard:'Unemployment at or below 7% through Q8'},
  3:{role:'Finance Minister',target:'Q4 unemployment below 7%, inflation at or below 7% each quarter',guard:'Deficit at or below 6% of GDP every quarter'},
  4:{role:'Governor and Finance Minister',target:'Inflation below 6% in Q4 and Q8',guard:'At least four months of import cover'}
};
const events = {
 '1-0':['Fiscal advice',['Keep the spending plan','Advise a spending cut']],
 '1-2':['Energy support advice',['No support','Targeted household vouchers','Universal price cap']],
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
 ['fx','Net FX sales',' bn','A negative setting buys reserves. Sales are limited by import cover.'],
 ['spend','Spending adjustment',' pp of GDP','Relative to the baseline spending path.'],
 ['tax','Income tax adjustment',' pp of GDP','Positive values raise revenue and reduce disposable income.'],
 ['sub','Targeted energy subsidy',' pp of GDP','Reduces energy-price pressure and adds a fiscal cost.']
];
const metric = [['inf','Inflation','%'],['jobs','Unemployment','%'],['gdp','GDP growth','%'],['rate','Policy rate','%'],['def','Budget deficit','%'],['debt','Public debt','%'],['fx','FX reserves',' bn'],['mark','Exchange rate',''],['cover','Import cover',' months'],['y','Output gap','%']];
const storageKey = 'macrodemy-v3';
const fresh = () => ({schema:2,run:null,history:[]});
let profile = fresh();
try { const data = JSON.parse(localStorage.getItem(storageKey)); if (validProfile(data)) profile = data; } catch {}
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
  profile.run={id,version:ENGINE_VERSION,start:e,attempt:1,responses:{},reviewIndex:0,chapter,q:0,step:-2,e,draft:defaults(e),before:e,history:[],answer:null,pred:null,reason:null,reply:null,press:null,event:null,desk:'monetary',riskOK:false,assessment:[],itemIds,report:null};
  chartKey='inf';mapPreview=false;briefLens='indicators';save();go('game');
}
function guidance(r){return r.chapter===1||r.chapter===3&&r.q===0?'Guided':r.chapter===3?'Standard':'Expert';}
function comparator(c,reference){
 let e=initial(c);
 for(let q=0;q<4;q++){
  const p=defaults(e);
  if(reference&&c===1)p.rate=12;
  if(reference&&c===3)p.sub=1;
  if(reference&&c===4){p.rate=8;p.fx=Math.min(2,bounds(c,e,'fx')[1]);}
  e=simulate(c,q,e,p,{press:reference?0:1,event:reference&&c===1&&q===2?1:0,forecast:true}).e;
 }
 return {e,projection:extend(c,e).at(-1)};
}
function annual(r){
 const c=r.chapter,base=comparator(c,false),ref=comparator(c,true);
 const forward=extend(c,r.e), projection=forward.at(-1);
 const passedMandate=target(c,r.e,projection)&&(c!==3||r.history.every(h=>h.e.inf<=7));
 const guarded=r.history.every(h=>guard(c,h.e))&&(c!==1||forward.every(e=>guard(c,e)));
 const measure=(e,q8)=>c===1?q8.inf:c===3?e.jobs+Math.max(0,e.inf-8)+Math.max(0,e.def-6):Math.max(e.inf,q8.inf);
 const baseline=measure(base.e,base.projection), benchmark=measure(ref.e,ref.projection);
 const progress=clamp((baseline-measure(r.e,projection))/Math.max(.5,baseline-benchmark),0,1);
 const main=c===1?35:30,statements=c===1?25:30;
 const breakdown=[
 ['Main target',passedMandate?main:Math.round((main-1)*progress),main],
 ['Guardrails',guarded?15:0,15],
 ['Quarter challenges',Math.round(15*r.history.filter(h=>h.correct).length/4),15],
 ['Statements & commitments',Math.round(statements*r.history.reduce((n,h)=>n+h.e.communication,0)/4),statements],
 ['Credibility',Math.round(r.e.cred/10),10]
 ];
 if(r.advisorUsed)breakdown.push(['Advisor access',-10,0]);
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
  if(document.body)document.body.dataset.view=page;
  $('app').innerHTML=page==='home'?startScreen():page==='cabinet'?cabinet():page==='orientation'?orientation():page==='chapters'?chapterSelect():game();
  document.body?.classList.toggle('in-office',page==='game');
  $('save-status').textContent=!storageOK?'Saving unavailable':run()?'Local save active':'Offline simulation';
  if(nextFocus) {$('screen-title')?.focus({preventScroll:true});window.scrollTo(0,0);nextFocus=false;}
  if(page==='game' && !mapPreview && run().step===2&&run().sealed) updatePreview();
  if(page==='game'&&!mapPreview&&[2,4].includes(run().step))paintLevers(run());
  if(page==='game' && !mapPreview && run().step===4) updateRisk();
}
function chapterSelect() {
  const themes=['Monetary policy','Monetary policy','Fiscal policy','Integrated policy','Integrated policy','Integrated policy'];
  const summaries=['Cool a credit boom before an energy shock tests the bank.','Restore growth after a downturn and a bank run.','Adjust spending, income tax and subsidies while the central bank sets rates independently.','Manage capital flight, imported inflation and a limited reserve buffer.','Stabilize debt as a rating downgrade pushes yields higher.','Manage inflation, jobs and debt under election pressure.'];
  return `<section class="wide">${title('SCENARIOS','Choose where to serve','Four quarters per chapter. Each scenario starts with its own economy.')}
   <div class="chapter-grid">${Object.values(content).map((c,i)=>{
    const n=i+1,active=Boolean(scenarios[n]),last=profile.history.filter(h=>h.chapter===n).at(-1);
    return `<article class="panel chapter chapter-${n} ${active?'':'locked'}"><div class="chapter-body"><div class="chapter-top"><span class="eyebrow">CHAPTER ${n}</span><span class="tag">${last?.passed?'Passed':active?'Playable':'Locked'}</span></div><h2>${c.title}</h2><div class="theme">${themes[i]}</div><p>${summaries[i]}</p>${active?button(run()?.chapter===n?'Resume chapter':'Open scenario','select',n,'chapter-button'):'<span class="muted">Planned scenario</span>'}</div></article>`;
   }).join('')}</div></section>`;
}
function choices(options,name,value=null) {
  return options.map((o,i)=>`<label class="option ${name==='challenge'&&guidance(run())==='Guided'&&i===entry().quiz[2]?'recommended':''}"><input name="${name}" type="radio" value="${i}" ${value===i?'checked':''}><span>${escapeHTML(o)}</span></label>`).join('');
}
function questions(items,prefix,answers=[]) {
  return items.map(([prompt,options],i)=>`${hints(r)}<fieldset><legend>${escapeHTML(prompt)}</legend>${choices(options,prefix+i,answers[i])}</fieldset>`).join('');
}
function allAnswers(prefix,n) {
  return Array.from({length:n},(_,i)=>Number(document.querySelector(`input[name="${prefix+i}"]:checked`)?.value ?? -1));
}
function error(message) {sound('error');$('error').textContent=message;}
function chart(history,key,forecast,showLimits=true,baseline=[]) {
  const r=run(), m=metric.find(row=>row[0]===key), unit=m[2]||'';
  const values=history.map(e=>e[key]), future=forecast??[];
  const threshold=showLimits?({1:{inf:7,jobs:7},3:{inf:7,jobs:7,def:6},4:{inf:6,cover:4}}[r.chapter][key]):undefined;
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
 const headings={[-1]:'The Mandate',0:entry().title,1:'Economic Briefing',2:'Research & Forecast',3:r.chapter===3?'The Fiscal Briefing':'The Monetary Committee',4:r.chapter===1?'Set Monetary Policy':r.chapter===3?'Set Fiscal Policy':'Set Economic Policy',6:'Press Coverage',8:'Chapter Review',9:'Chapter Review',10:'The Printing Press'};
 const bodies={[-1]:mandate,0:opening,1:briefScreen,2:forecastRoom,3:committee,4:decision,6:outcome,8:assessment,9:report,10:pressScreen};
 return `<div class="office ${onMap?'map-office':''}">${onMap?(mapPreview?`<div class="map-preview">${atlas()}</div>`:atlas()):journeyRail(r)+`<section class="office-stage" aria-labelledby="screen-title">
 ${interlude||`${title(stop?`Quarter ${r.q+1} · Stop ${stations.indexOf(stop)+1} of 6 · ${stop[1]}`:'Chapter '+roman[r.chapter]+' · '+content[r.chapter].title,headings[step])}
 ${coach(r)}${bodies[step]()}`}
 </section>`}${ledgerPanel()}</div>`;
}
function mandate() {
 const r=run();
 const body=`Your mandate: ${scenario().target}. Guardrail: ${scenario().guard}.`;
 return `<section class="prologue">${content[r.chapter].stories.filter(t=>!t.startsWith('Variant')).map((t,i)=>`<article class="coach"><b>0${i+1}</b> · ${escapeHTML(t)}</article>`).join('')}</section><article class="mandate-letter"><div class="letterhead"><span class="seal" aria-hidden="true">M</span><div><strong>Economic Development Council</strong><small>Republic of Metunia · Year One</small></div></div><p><strong>Dear ${r.chapter===1?'Governor':'Minister'},</strong></p><p>${escapeHTML(body)}</p>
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
  return `<article class="dispatch"><div class="paper-name">The Metunia Ledger</div><div class="paper-rule">MORNING EDITION <span>QUARTER ${r.q+1}</span></div><p>${escapeHTML(quarterBrief(r))}</p>${sceneArt({1:'market',3:'factory',4:'port'}[r.chapter],'dispatch-scene')}</article>${r.q>0?`<p class="follow-up">Last quarter in the Ledger <strong>${escapeHTML(r.history.at(-1).headline||'The quarter closed')}</strong></p>`:''}
   ${events[`${r.chapter}-${r.q}`] && r.q>0?callout('Special briefing',`The briefing includes <strong>${events[`${r.chapter}-${r.q}`][0].toLowerCase()}</strong> to the decision agenda.`,'warn'):''}
   ${callout('Policy pipeline',arriving.length?`${arriving.length} earlier policy impulse${arriving.length===1?' reaches':'s reach'} the economy this quarter. See the estimated combined impact in Forecast.`:'No earlier policy adjustments are scheduled to arrive this quarter.')}
   ${actions(r.chapter===1&&r.q===2?button('Read the extra edition','crisis'):'',primary('Enter the Library','advance'))}`;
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
const monetaryFields=()=>available().filter(([k])=>['rate','fx'].includes(k));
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
  const role=who==='Dr. Smith'?'Economic advisor':who==='David'?'Price stability':who==='Lauren'?'Jobs and growth':who==='Jean'||who==='Minister Jean'?'Finance Ministry':'Committee guest';
  return `<article class="voice"><div class="avatar" aria-hidden="true">${['David','Lauren','Dr. Smith'].includes(who)?`<img alt="" src="assets/art/${who==='Dr. Smith'?'smith':who.toLowerCase()}.png">`:escapeHTML(who[0])}</div><div><strong>${escapeHTML(who)}</strong> <small>${role}</small><p>“${escapeHTML(s)}”</p></div></article>`;
}
function explainAnswer(r){
 const [,opts,key,why]=entry().quiz;
 return callout(r.answer===key?'Correct':'Review · '+escapeHTML(opts[key]),escapeHTML(why))+cardHTML(topic(r));
}
function committee() {
  const r=run(), item=entry(), [prompt,opts]=item.quiz;
  const voices=item.dialogue.filter(([who])=>who!=='Dr. Smith');
  if(!voices.some(([who])=>who==='David')) voices.push(['David','Keep inflation expectations anchored. Watch how today’s decision affects the next quarter.']);
  if(!voices.some(([who])=>who==='Lauren')) voices.push(['Lauren','Keep the cost to jobs and output in view while you decide.']);
  const advice=item.dialogue.find(([who])=>who==='Dr. Smith')?.[1]||'Use the forecast to compare your policy with the opening conditions.';
  return `<img class="meeting" src="assets/art/committee.png" alt=""><div class="voices">${voices.map(([who,s])=>voice(who,s)).join('')}</div>
   ${advisor(r,advice)}
   ${item.minister?`<fieldset><legend>Minister Jean · ${escapeHTML(item.minister[0])}</legend>${choices(item.minister[1],'reply',r.reply)}</fieldset>`:''}
   ${hints(r)}<fieldset><legend>${escapeHTML(prompt)}</legend>${choices(opts,'challenge',r.answer)}</fieldset><div id="why" aria-live="polite">${r.answer!=null?explainAnswer(r):''}</div><p class="error" id="error" role="alert"></p>
   ${actions(button('Back to forecast','back-forecast'),primary('Open the Vault','committee'))}`;
}
function decision() {
  const r=run(), final=r.chapter!==4||r.desk==='fiscal', event=events[`${r.chapter}-${r.q}`];

  const levers=r.chapter===4?(final?fiscalFields():monetaryFields()):available();
  return `<p class="lede">${r.chapter===4?(final?'Finance Minister · Fiscal Desk':'Governor · Monetary Desk'):'Confirm the settings you want to put into effect this quarter.'}</p>
   ${r.chapter===3?callout('Independent central bank',`Policy rate is read-only. Taylor rule: 3 + expected inflation + 0.5 × (inflation − 3) + 0.5 × output gap, rounded to 0.25, with a maximum move of 1 point per quarter. Current rate: ${pct(r.e.rate)}.`):''}
   ${r.chapter===4&&final?`<p class="muted">Monetary settings confirmed · Rate ${pct(r.draft.rate)}, FX sales ${r.draft.fx} bn.</p>`:''}
   ${sliders(levers)}${levers.some(row=>row[0]==='rate')?'<div id=stance></div>':''}
   ${event&&final?`<fieldset><legend>${event[0]}</legend>${choices(event[1],'event',r.event)}</fieldset>`:''}
   ${final?`<fieldset><legend>What is your main policy objective?</legend>${choices(['Contain price pressure','Protect output and employment','Limit financial or fiscal risk'],'reason',r.reason)}</fieldset>`:''}
   <div id="risk"></div><p class="error" id="error" role="alert"></p>${actions(button('Back to committee','back-committee'),primary(final?'Turn the key':'Confirm monetary policy','decision'))}`;
}
function pressScreen() {
  return `<div class="cameras"><img src="assets/art/press.png" alt="Press conference"></div><p>Choose what you will tell the public. Markets remember commitments.</p><fieldset><legend>Public statement</legend>${entry().press.map(([line,headline],i)=>`<label class="option statement"><input type="radio" name="press" value="${i}" ${run().press===i?'checked':''}><span>${escapeHTML(line)}${chapters[run().chapter].quarters[run().q].press_conference[i].promise_remembered?'<b> · Promise</b>':''}</span><aside>The Metunia Ledger<br><strong>${escapeHTML(headline)}</strong></aside></label>`).join('')}</fieldset>
   <p class="error" id="error" role="alert"></p>${actions(button('Back to the Vault','back-decision'),primary('Publish statement and close quarter','publish'))}`;
}
function commit() {
  const r=run();
  let result;
  try {result=simulate(r.chapter,r.q,r.e,r.draft,{press:r.press,event:r.event??0,reply:r.reply??1});}
  catch(err){error(err.message);return;}
  r.before=r.e;r.e=result.e;
  r.ended=(r.chapter!==3&&r.e.cred<=25)||(r.chapter!==1&&r.e.approval<=25)||r.e.debt>=150;
  r.history.push({headline:ledger(r),street:streetVoice(r),pressHeadline:entry().press[r.press][1],gapPred:r.gapPred,jobsPred:r.jobsPred,before:r.before,e:r.e,policy:{...r.draft},press:r.press,event:r.event,reply:r.reply,causes:result.causes,correct:r.answer===entry().quiz[2],pred:r.pred,reason:r.reason});
  setStep(6);
}
function ledger(r) {
  const change=r.e.rate-r.before.rate, q=r.q;
  if(r.chapter===1) return selectedNews(r).headline;
  if(r.chapter===3) {
    if(q===1) return ['Strike drags on, output falls','Governor: wages must not chase prices','Governor brokers deal at Kestrel'][r.event];
    if(q===3) return target(3,r.e)?'Metunia escapes stagflation':'Prices and jobs remain under pressure';
    return r.e.spend>0?'Policy Board backs spending to protect jobs':'Policy Board contains budget spending';
  }
  if(q===1) return ['Metunia goes its own way','Joint statement steadies the mark','Metunia and Valdora act together'][r.event];
  if(q===2&&r.event===1) return 'Valdora lends a hand';
  if(r.e.cover<4) return 'Reserves below the mandate target';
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
  return `<article class="dispatch"><div class="paper-name">The Metunia Ledger</div><div class="paper-rule">EVENING EDITION <span>QUARTER ${r.q+1}</span></div><h2>${escapeHTML(headline)}</h2><p>${escapeHTML(entry().press[r.press][1])}</p></article><blockquote class="street"><p>“${escapeHTML(quote)}”</p><cite>${escapeHTML(speaker)}</cite></blockquote>
   <div class="pulse"><div><small>Public approval</small><strong>${Math.round(r.e.approval)}/100</strong><span>${signed(r.e.approval-r.before.approval)} this quarter</span></div><div><small>Bank credibility</small><strong>${Math.round(r.e.cred)}/100</strong><span>${signed(r.e.cred-r.before.cred)} this quarter</span></div></div>
   <div class="table-wrap"><table><thead><tr><th>Indicator</th><th>Before</th><th>After</th><th>Change</th></tr></thead><tbody>${m.map(([k,label,u])=>`<tr><th scope="row">${label}</th><td>${r.before[k].toFixed(1)}${u}</td><td>${r.e[k].toFixed(1)}${u}</td><td class="${Math.abs(r.e[k]-r.before[k])>=.5?'changed':''}">${signed(r.e[k]-r.before[k])}</td></tr>`).join('')}</tbody></table></div>
   ${callout('Why did it change?',h.causes.map(escapeHTML).join(' '))}
   ${callout('Your policy objective',`${objective[0]}. In this quarter, ${objective[1]?'the indicators moved in line with this objective':'the indicators showed a trade-off'}. Check whether ${objective[2]}.`)}
   ${callout('Your prediction',`You expected inflation to ${['fall','stay roughly steady','rise'][h.pred]}. It ${['fell','stayed roughly steady','rose'][observed]} (${signed(d)} points).`)}
   ${callout(h.correct?'Committee answer · Correct':'Committee answer · Review',escapeHTML(feedback))}
   ${cardHTML(topic(r))}
   <fieldset><legend>What best explains the difference between your forecast and the result?</legend>${choices(['Delayed policy effects','A supply or market shock','Interaction between policies','Changing expectations','The results matched my predictions'],'reflection',h.reflection)}</fieldset>
   <p class="error" role="alert" id="error"></p>
   ${callout('Mandate',scenario().target)}
   ${callout(guard(r.chapter,r.e)?'Guardrail held':'Guardrail breached',scenario().guard,guard(r.chapter,r.e)?'':'warn')}
   ${callout('Policy pipeline',pipeline.map(pendingText).join(' · ')||'No rate effects are waiting.')}
   ${r.ended?callout('Term ended early','An institutional limit was reached: credibility or approval at 25 or below, or debt at 150% of GDP or above.','warn')+actions(primary('Replay chapter','replay'),button('Chapter selection','chapters')):actions(primary('Return to the year map','next-quarter'))}`;
}

function report() {
  const r=run(),s=r.report;
  return `<article class="dispatch council-edition"><div class="paper-name">The Metunia Ledger</div><div class="paper-rule">CHAPTER REVIEW <span>YEAR ONE</span></div><h2>${s.passed?'Chapter complete':'Review your term'}</h2></article>
   <div class="scorecards"><div><span>Chapter score</span><strong>${s.score}/100</strong></div><div><span>Assessment</span><strong>${s.assessment}%</strong></div><div><span>Macro Stability Index</span><strong>${s.msi}/100</strong></div></div>
   <p aria-label="${s.stars} out of 3 stars" class="stars">${'★'.repeat(s.stars)+'☆'.repeat(3-s.stars)}</p>
   ${callout(s.passedMandate?'Mandate achieved':'Mandate missed',scenario().target+(s.passed?'. Both pass thresholds met.':'. Pass requires a Chapter Score of 60 and an Assessment Score of at least 70%.'))}
   ${callout('Annual scorecard',`Q4 inflation ${pct(r.e.inf)} · ${Math.abs(r.e.inf-3)<=1.5?'inside':'outside'} the long-run 3 ± 1.5% band. Unemployment ${pct(r.e.jobs)} · ${r.e.jobs<=7?'within':'above'} 7%. Guardrails ${s.guarded?'held':'breached'}.`)}
   ${callout('Learning progress · '+s.learning+'%',`Quarter predictions and challenges are tracked separately. Assessment ${s.assessment>=70?'passed':'needs review'}. Gameplay ${s.score>=60?'passed':'needs another run'}.`)}
   ${callout('Try next time',!s.guarded?scenario().guard+' — test a smaller move in the forecast first.':s.passedMandate?'Compare a later policy move with your first intervention.':r.chapter===3?'Compare a targeted subsidy with broad spending.':'Compare an earlier rate adjustment with waiting until Q3.')}
   ${chartPanel()}
   <section class="yearbook"><h2>Your year in headlines</h2><ol>${r.history.map((h,i)=>`<li><span>Q${i+1}</span><strong>${escapeHTML(h.headline||'Quarter closed')}</strong><small>Rate ${pct(h.e.rate)} · Inflation ${pct(h.e.inf)} · Approval ${Math.round(h.e.approval)}/100</small><p>${escapeHTML(h.causes.at(-1))}</p></li>`).join('')}</ol></section>
   <div class="table-wrap"><table><thead><tr><th>Score component</th><th>Points</th></tr></thead><tbody>${s.breakdown.map(([label,score,max])=>`<tr><th scope="row">${label}</th><td>${score} / ${max}</td></tr>`).join('')}</tbody></table></div>
   <div class="table-wrap"><table><thead><tr><th>Year-end comparison</th><th>Inflation</th><th>Unemployment</th><th>FX reserves</th></tr></thead><tbody>${[['Your policy',r.e],['Do nothing',s.base],['Reference policy',s.ref]].map(([label,e])=>`<tr><th scope="row">${label}</th><td>${pct(e.inf)}</td><td>${pct(e.jobs)}</td><td>${e.fx.toFixed(1)} bn</td></tr>`).join('')}</tbody></table></div>
   ${callout('Q8 outlook',`Projected inflation ${pct(s.projection.inf)}. Projected unemployment ${pct(s.projection.jobs)}.`)}
   <details class="coach"><summary>Review learning objectives</summary>${formItems(r).map((item,i)=>`<p><b>${item.objectiveCode} · ${Math.round(100*r.assessment[i])}%</b> ${s.assessment>=70?escapeHTML(item.feedback.explanation):escapeHTML(datasets.items.objectives.find(o=>o.code===item.objectiveCode)?.text||item.stem)}</p>`).join('')}</details>
   ${actions(primary('Chapter selection','chapters'),button('Replay chapter','replay'),s.assessment<70?button('Retake assessment','retake'):'')}`;
}
function finish() {
  const r=run(), s=annual(r);
  s.assessment=Math.round(100*r.assessment.reduce((a,b)=>a+b,0)/r.assessment.length);
  s.passed=s.score>=60&&s.assessment>=70;
  s.stars=s.score>=90?3:s.score>=75?2:s.score>=60?1:0;
  r.reportRead=false;r.report=s;
  profile.history=profile.history.filter(h=>h.id!==r.id);
  profile.history.push({version:ENGINE_VERSION,start:r.start,rounds:r.history,learning:s.learning,id:r.id,chapter:r.chapter,score:s.score,assessment:s.assessment,passed:s.passed});
  setStep(9);
}
function setStep(step) {mapPreview=false;run().step=step;save();go('game');}
function updateRisk() {
  const r=run();
  const reasons=[];
  if((r.chapter!==3&&Math.abs(r.draft.rate-r.e.rate)>=1)||(r.draft.rate-r.e.rate)*r.e.lastMove<0) reasons.push('This rate move is large and could put pressure on jobs or prices.');
  if(r.chapter===4&&r.e.fx-r.draft.fx<=.08*r.e.usd&&r.event!==1) reasons.push('This reserve sale could breach your reserve floor.');
  if(r.chapter>=3&&r.draft.spend>=2&&r.draft.tax<=0) reasons.push('This spending and tax mix could widen the deficit sharply.');
  if(r.chapter===1&&r.e.promise&&r.draft.rate<r.e.rate) reasons.push('A rate cut would contradict your no-cuts promise.');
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
  switch(action) {
    case 'cabinet':go('cabinet');break;
    case 'read-post':r.mailRead=true;save();sound('seal');nextFocus=true;render();break;
    case 'explain-result':r.revealed=true;save();sound('paper');nextFocus=true;render();break;
    case 'read-report':r.reportRead=true;save();sound('paper');nextFocus=true;render();break;
    case 'home':mapPreview=false;save();go('home');break;
    case 'home-play':if(r){mapPreview=false;go('game');}else go('chapters');break;
    case 'orientation':introIndex=0;go('orientation');break;
    case 'intro-next':if(introIndex===3)go('chapters');else{introIndex++;go('orientation')}break;
    case 'intro-back':if(!introIndex)go('home');else{introIndex--;go('orientation')}break;
    case 'advisor':if(!r.advisorUsed&&confirm('Unlock advice for this chapter? 10 points will be deducted once.')){r.advisorUsed=true;save();sound('pick');render()}break;
    case 'history':showHistory();break;
    case 'open-mandate':if(mapPreview){mapPreview=false;go('game');}else setStep(-1);break;
    case 'mandate-map':setStep(-2);break;
    case 'show-map':mapPreview=true;go('game');break;
    case 'close-map':mapPreview=false;go('game');break;
    case 'last-edition':showEdition(r.history.at(-1));break;
    case 'lens':briefLens=value;render();document.querySelector(`[data-value="${value}"]`)?.focus();break;
    case 'crisis':showCrisis();break;
    case 'report-to-press':setStep(10);break;
    case 'back-brief':setStep(1);break;
    case 'back-forecast':setStep(2);break;
    case 'back-committee':setStep(3);break;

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
    case 'seal':
      if(predictions.some(([k])=>r[k]==null))error('Choose all three directions.');
      else{r.sealed=true;setStep(2)}break;
    case 'forecast':if(untried(r).length)error('Try the remaining instruments before continuing.');else setStep(3);break;
    case 'committee':if(r.answer===null||entry().minister&&r.reply===null)error('Answer the challenge and any question from Minister Jean.');else setStep(4);break;
    case 'decision':{
      const final=r.chapter!==4||r.desk==='fiscal';
      if(final&&(r.reason===null||events[`${r.chapter}-${r.q}`]&&r.event===null)){error('Select your policy objective and any event response.');break;}
      if($('accept-risk')&&!r.riskOK){error('Acknowledge the policy risks or adjust the settings.');break;}
      if(!final){r.desk='fiscal';setStep(4);}else setStep(10);
      break;
    }
    case 'back-decision':r.desk='monetary';setStep(4);break;
    case 'publish':if(r.press===null)error('Select a public statement.');else commit();break;
    case 'next-quarter':if(r.history.at(-1).reflection==null)error('Choose your reflection before moving on.');else if(!r.ended)setStep(11);break;
    case 'map-continue':
      if(mapPreview){mapPreview=false;go('game');break;}
      if(r.step===-2){setStep(-1);break;}
      if(r.step!==11){go('game');break;}
      if(r.q===3){setStep(8);break;}
      r.q++;briefLens='indicators';Object.assign(r,{draft:defaults(r.e),answer:null,pred:null,reason:null,reply:null,press:null,event:null,sealed:false,mailRead:false,revealed:false,jobsPred:null,gapPred:null,desk:'monetary',riskOK:false});setStep(0);break;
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
      r.assessment=[];r.responses={};r.reviewIndex=0;r.attempt++;r.itemIds=rotate(r.itemIds,3);setStep(8);break;
    case 'replay':begin(r.chapter);break;
    case 'reset':if(confirm('Delete all Macrodemy progress on this browser?')){profile=fresh();photoMode=false;save();go('home');}break;
  }
});
render();

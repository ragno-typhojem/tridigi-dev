function orientation() {
 return `<section class="wide narrow">${title('Orientation','Your first year','You are the new Governor of the Central Bank of Metunia. The Council has asked you to bring inflation down while protecting jobs.')}
 <div class="orientation-list">${stations.map(([label,place,step,icon],i)=>`<article>${landmark(icon)}<div><h2>${place}</h2><p>${['Read the indicators and check what is driving inflation.','Try a rate and make a prediction before you commit.','Hear the advisors, talk to Jean and answer the committee’s question.','Set policy within your mandate and acknowledge risky moves.','See how the economy responds and which effects are still on the way.','Make a public statement and read the national reaction.'][i]}</p></div></article>`).join('')}</div>
 ${actions(primary('Choose a chapter','chapters'),button('Back to title','home'))}</section>`;
}
function showHistory() {
 $('dialog-title').textContent='Progress & reports';
 $('dialog-body').innerHTML=`<ul>${profile.history.map(h=>`<li>${content[h.chapter].title} · ${h.score}/100 · assessment ${h.assessment}%</li>`).join('')}</ul>`;
 $('reference').showModal();
}
function showEdition(h) {
 if(!h)return;
 $('dialog-title').textContent='The Metunia Ledger';
 $('dialog-body').innerHTML=`<article class="dispatch"><div class="paper-rule">ARCHIVE EDITION</div><h2>${escapeHTML(h.headline)}</h2>${h.pressHeadline?`<p>${escapeHTML(h.pressHeadline)}</p>`:''}${h.street?`<blockquote><p>“${escapeHTML(h.street[1])}”</p><cite>${escapeHTML(h.street[0])}</cite></blockquote>`:''}</article>`;
 $('reference').showModal();
}
function stance(r) {
 const real=r.draft.rate-r.e.expect;
 const status=real>3.5?'Contractionary':real<2.5?'Expansionary':'Near neutral';
 const rotation=clamp((real-3)*12,-76,76);
 return `<div class="stance"><svg viewBox="0 0 180 98" role="img" aria-label="${status} policy stance"><path d="M21 80A69 69 0 0 1 55 20" stroke="#365945" fill="none" stroke-width="15"/><path d="M55 20a69 69 0 0 1 70 0" stroke="#be8b2a" fill="none" stroke-width="15"/><path d="M125 20a69 69 0 0 1 34 60" stroke="#822b24" fill="none" stroke-width="15"/><path d="M90 80V28" transform="rotate(${rotation} 90 80)" stroke="#422b23" stroke-width="4"/><circle cx="90" cy="80" r="7" fill="#cda156" stroke="#5d3f2d" stroke-width="2"/></svg><div><small>Real policy stance</small><strong>${status}</strong><p>${pct(r.draft.rate)} rate − ${pct(r.e.expect)} expected inflation = ${pct(real)} real rate. The reference neutral rate is 3%.</p></div></div>`;
}
const lenses={
 adas:['AD–AS','Price level','Real output','SRAS','AD','AD′','A demand expansion shifts AD right. A cost shock shifts short-run supply left, putting upward pressure on prices as output falls.'],
 phillips:['Phillips curve','Inflation','Unemployment','SRPC','SRPC′','Natural rate','Higher expected inflation shifts the short-run curve up. Along a given curve, weaker demand tends to reduce inflation and raise unemployment.'],
 islm:['IS–LM','Interest rate','Real output','LM','IS','LM′','Monetary tightening moves LM up or left in this schematic. At the new intersection the interest rate is higher and output lower.']
};
function curve(lens) {
 const [name,y,x,a,b,c,caption]=lenses[lens];
 const paths={
   adas:['M63 146Q148 132 238 46','M65 49Q147 129 235 151','M114 43Q198 108 261 128'],
   phillips:['M65 65Q109 125 244 138','M65 42Q118 98 244 116','M162 35V155'],
   islm:['M60 145 242 50','M60 51 243 145','M60 118 225 35']
 }[lens];
 const positions={adas:[[241,45],[226,151],[249,120]],phillips:[[243,145],[240,112],[167,44]],islm:[[240,57],[243,147],[212,32]]}[lens];
 return `<div class="lens-content"><svg viewBox="0 0 310 194" role="img" aria-label="${name} conceptual diagram. ${caption}"><path d="M50 30v126h233" fill="none" stroke="#70543d" stroke-width="2"/><text x="50" y="21">${y}</text><text x="210" y="180">${x}</text>${paths.map((d,i)=>`<path d="${d}" fill="none" stroke="${['#506b59','#8c3027','#987134'][i]}" stroke-width="2.5" ${i===2?'stroke-dasharray="5 4"':''}/><text x="${positions[i][0]}" y="${positions[i][1]}">${[a,b,c][i]}</text>`).join('')}</svg><div><h2>${name}</h2><p>${caption}</p><small>Conceptual diagram</small></div></div>`;
}
function briefScreen() {
 const r=run();
 const advice=r.chapter===3?'The bank sets rates independently. Compare the fiscal tools with the deficit and unemployment targets.':entry().dialogue.find(([who])=>who==='Dr. Smith')?.[1]||'Check the mandate against the latest indicators.';
 return `<p class="lede">Read the evidence before you decide.</p>${guidance(r)==='Guided'?voice('Dr. Smith',advice):guidance(r)==='Standard'?`<details><summary>Ask Dr. Smith</summary>${voice('Dr. Smith',advice)}</details>`:''}
 <div class="lens-tabs" role="group" aria-label="Briefing lenses">${[['indicators','Indicator graphs'],...Object.entries(lenses).map(([key,val])=>[key,val[0]])].map(([key,label])=>`<button type="button" data-action="lens" data-value="${key}" aria-pressed="${key===briefLens}">${label}</button>`).join('')}</div>
 <div class="lens-page">${briefLens==='indicators'?chartPanel():curve(briefLens)}</div>
 ${actions(primary('On to the Observatory','advance'))}`;
}
function projectYear(r,hold=false) {
 let e=r.e;
 const path=[];
 for(let q=r.q;q<4;q++){
   const policy=q===r.q&&!hold?r.draft:defaults(e);
   e=simulate(r.chapter,q,e,policy,{forecast:true,event:q===r.q?(r.event??0):0,reply:q===r.q?(r.reply??1):1}).e;
   path.push(e);
 }
 return {e,path,extended:extend(r.chapter,e)};
}
function forecastRoom() {
 const r=run();
 const goal=r.prophecy??(r.chapter===1?7:r.chapter===3?8:6);
 return `<p class="lede">Try a policy, then record where you think inflation will land by Q4.</p>
 <div class="forecast-grid">${chartPanel(true)}<aside class="forecast-tools">${sliders(available())}</aside></div>
 <div class="forecast-brief" id="forecast-brief" aria-live="polite"></div>
 <label class="slider prophecy" for="prophecy"><span><strong>Your Q4 inflation forecast</strong><output id="prophecy-value">${pct(goal)}</output></span><input id="prophecy" type="range" min="0" max="24" step=".1" value="${goal}"><small>Use the slider or arrow keys. We’ll revisit your forecast at the Counting House.</small></label>
 <fieldset><legend>What do you expect inflation to do this quarter?</legend>${choices(['Fall','Stay roughly steady','Rise'],'prediction',r.pred)}</fieldset><p class="error" id="error" role="alert"></p>
 ${actions(button('Back to the Library','back-brief'),primary('Seal forecast and go to the briefing panel','forecast'))}`;
}
function quarterlyReport() {
 const r=run(), hasResult=r.history.length>r.q;
 const base=hasResult?r.before:r.e;
 const estimated=hasResult?{e:r.e,causes:r.history.at(-1).causes}:simulate(r.chapter,r.q,r.e,r.draft,{event:r.event??0,reply:r.reply??1});
 const {e,causes}=estimated;
 const change=e.inf-base.inf;
 const observed=change<-.25?0:change>.25?2:1;
 const labels=['fall','stay roughly steady','rise'];
 return `<p class="lede">What moved, why it moved, and what reaches the economy next.</p>
 <div class="report-metrics">${[['Inflation',pct(base.inf),pct(e.inf)],['Unemployment',pct(base.jobs),pct(e.jobs)],['GDP growth',pct(base.gdp),pct(e.gdp)],['Stability',stability(base),stability(e)]].map(([label,before,after])=>`<div><small>${label}</small><strong>${before} <span aria-label="to">→</span> ${after}</strong></div>`).join('')}</div>
 <div class="report-plots">${[['inf','Inflation'],['jobs','Unemployment']].map(([key,name])=>`<section><h2>${name} · The trend</h2>${chart([initial(r.chapter),...r.history.slice(0,r.q).map(x=>x.e),e],key)}</section>`).join('')}</div>
 ${callout('Why did it move?',causes.map(escapeHTML).join(' '))}
 ${callout('Your forecast',`You expected inflation to ${labels[r.pred]}. The current estimate is that it will ${labels[observed]}.${Number.isFinite(r.prophecy)?` Your recorded Q4 forecast is ${pct(r.prophecy)}.`:''}`)}
 ${callout(r.answer===entry().quiz[2]?'Committee answer · Correct':'Committee answer · Review',escapeHTML(entry().quiz[3]||entry().quiz[1][entry().quiz[2]]))}
 <div class="report-trust">${confidenceMeter('Credibility',e.cred,`${signed(e.cred-base.cred)} pts before your statement`)}${confidenceMeter('Public approval',e.approval,`${signed(e.approval-base.approval)} pts before your statement`,'approval')}</div>
 ${actions(button('Back to the Vault','back-decision'),primary('To the Printing Press','report-to-press'))}`;
}
function showCrisis() {
 $('dialog-title').textContent='Extra edition · The Metunia Ledger';
 $('dialog-body').innerHTML=`<div class="dispatch"><div class="paper-rule">EXTRA <span>QUARTER 3</span></div><h2>Energy prices soar</h2><p>World energy prices rose 40%. Finance Minister Jean is asking how Metunia should cushion the blow to households.</p>${sceneArt('market','dispatch-scene')}</div>`;
 $('reference').showModal();
}

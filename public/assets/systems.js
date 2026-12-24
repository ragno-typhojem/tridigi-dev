function showHistory() {
 $('dialog-title').textContent='Progress & reports';
 $('dialog-body').innerHTML=`<ul>${profile.history.map(h=>`<li>${content[h.chapter].title} · ${h.score}/100 · assessment ${h.assessment}% · Learning ${h.learning??'—'}% · ${Object.keys(h.practice||{}).length} practice cases
 ${h.rounds?`<details><summary>Review decisions · ${escapeHTML(h.version)}</summary>${h.rounds.map((x,i)=>`<p>Q${i+1} · ${escapeHTML(x.headline)}<br>${chapterTools[h.chapter].map(k=>fields.find(f=>f[0]===k)[1]+' '+Number(x.policy[k]??(k==='rr'?10:0)).toFixed(2)).join(' · ')}<br>Inflation ${pct(x.e.inf)} · Jobs (unemployment) ${pct(x.e.jobs)}<br>${escapeHTML(x.causes.join(' '))}</p>`).join('')}</details>`:''}</li>`).join('')}</ul>`;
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
 const advice=entry().dialogue.find(([who])=>who==='Dr. Smith')?.[1]||'Check the mandate against the latest indicators.';
 return `
 <div class="lens-tabs" role="group" aria-label="Briefing lenses">${[['indicators','Indicator graphs'],...Object.entries(lenses).map(([key,val])=>[key,val[0]])].map(([key,label])=>`<button type="button" data-action="lens" data-value="${key}" aria-pressed="${key===briefLens}">${label}</button>`).join('')}</div>
 <div class="lens-page">${briefLens==='indicators'?tinyCharts(r,['inf','jobs','gdp','expect'])+'<details><summary>Indicator detail</summary>'+chartPanel()+'</details>':curve(briefLens)}</div>
 <div class="brief-context">${advisor(r,advice)}<section class="read-only"><h3>${r.chapter===3?'Monetary desk · Read only':'Fiscal desk · '+(r.chapter===4?'Current settings':'Read only')}</h3>${r.chapter===3?`<p>Policy rate <strong>${pct(r.e.rate)}</strong></p><p>Expected inflation <strong>${pct(r.e.expect)}</strong></p>`:`<p>Government spending <strong>${signed(r.e.spend)} pp</strong></p><p>Income tax adjustment <strong>${signed(r.e.tax)} pp</strong></p><p>Energy subsidy <strong>${signed(r.e.sub)} pp</strong></p>`}</section></div>
 ${actions(primary('Go to forecast','advance'))}`;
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
function showCrisis() {
 $('dialog-title').textContent='Extra edition · The Metunia Ledger';
 $('dialog-body').innerHTML=run().chapter===4?`<div class="dispatch"><div class="paper-rule">EXTRA · THE VALDORA HERALD</div><h2>Investors rush to sell the mark</h2><p>Importers face higher costs. Selling reserves can slow the fall, but reduces the buffer available for imports. ${run().e.coordinated?'Your summit agreement makes a swap line available.':'No swap line was agreed at the summit.'}</p>${sceneArt('port','dispatch-scene')}</div>`:`<div class="dispatch"><div class="paper-rule">EXTRA <span>QUARTER 3</span></div><h2>Energy prices soar</h2><p>World energy prices rose 40%. Finance Minister Jean is asking how Metunia should cushion the blow to households.</p>${sceneArt('market','dispatch-scene')}</div>`;
 $('reference').showModal();
}

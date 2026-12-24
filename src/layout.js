function fitFrame(){
 const app=document.getElementById('app');
 if(!document.body||!app)return;
 app.classList.toggle('compact',document.documentElement.clientWidth<1050);
}
function switchPane(btn){
 const box=btn.closest('[data-panes]');
 box.querySelectorAll(':scope > nav > button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 box.querySelectorAll(':scope > [data-section]').forEach(s=>s.hidden=s.dataset.section!==btn.dataset.tab);
}
function paneTabs(root,groups){
 const used=groups.filter(([,nodes])=>nodes.length);
 if(used.length<2)return;
 const box=document.createElement('div'),nav=document.createElement('nav');
 box.dataset.panes='';box.append(nav);
 used[0][1][0].before(box);
 used.forEach(([name,nodes],i)=>{
   const tab=document.createElement('button'),part=document.createElement('div');
   tab.type='button';tab.textContent=name;tab.dataset.tab=i;
   tab.setAttribute('aria-pressed',String(i===0));
   tab.onclick=()=>{switchPane(tab);root.closest('.office-stage').scrollTop=0};
   nav.append(tab);part.dataset.section=i;part.hidden=i!==0;
   part.append(...nodes);box.append(part);
 });
}
function layoutSections(desk,stage){
 const tools=stage.querySelector('.forecast-tools .sliders');
 if(tools&&tools.children.length>4){
   const list=[...tools.children];
   paneTabs(tools,[['Monetary',list.slice(0,4)],['Fiscal',list.slice(4)]]);
 }
 const grid=stage.querySelector('.forecast-grid');
 if(grid){
   const nav=document.createElement('nav');
   nav.className='forecast-switch';
   grid.before(nav);
   ['Levers','Charts','Predictions'].forEach((text,i)=>{
     const b=document.createElement('button');
     b.type='button';b.textContent=text;
     b.onclick=()=>{
       stage.dataset.viewTab=String(i);
       for(const child of nav.children)child.setAttribute('aria-pressed',String(child===b));
       stage.scrollTop=0;
     };
     nav.append(b);
   });
   nav.firstChild.onclick();
 }
 for(const select of stage.querySelectorAll('.study select')){
   const copy=document.createElement('span');copy.className='answer-copy';
   select.after(copy);
   const show=()=>{
     const opt=select.selectedOptions[0];
     copy.textContent=select.value&&opt&&opt.text.length>60?opt.text:'';
     copy.hidden=!copy.textContent;
   };
   show();select.addEventListener('change',show);
 }

}
function arrangeFrame(){
 const desk=document.querySelector('#app .desk');
 const stage=desk?.querySelector('.office-stage');
 const buttons=stage?.querySelector(':scope > .actions:last-of-type')||stage?.querySelector(':scope > .actions');
 if(buttons){
  const foot=document.createElement('footer');
  const error=stage.querySelector(':scope > #error');
  if(error)foot.append(error);
  foot.append(buttons);
  desk.append(foot);
  layoutSections(desk,stage);
 }
 fitFrame();
}
function panelView(name){
 const popup=$('side-sheet');
 const source=document.querySelector('#app .'+name);
 if(!source)return;
 popup.className=name==='road'?'left-sheet':'right-sheet';
 popup.querySelector('section').replaceChildren(source.cloneNode(true));
 popup.showModal();
 popup.scrollTop=0;
}
window.addEventListener?.('resize',fitFrame);
function portrait(name){
 const key=({'Dr. Smith':'DrSmith',David:'David',Lauren:'Lauren',Jean:'Jean','Minister Jean':'Jean',Player:'Governoryou',FinanceMinister:'FinanceMinister',Bothdesks:'Bothdesks','Chair Varga':'ElenaVarga'})[name]||['ClaraLind','ElsaMarek','ElenaVarga'].find(x=>name.replaceAll(' ','').startsWith(x));
 const original=['DrSmith','David','Lauren','Jean','ElenaVarga','Governoryou','ClaraLind','ElsaMarek','FinanceMinister','Bothdesks'].includes(key);
 return key?`<span class="portrait ${original?'original-portrait':''}" aria-hidden="true"><img src="assets/art/${original?'avatar':'part'}${key}.png" alt=""></span>`:`<span class="portrait initial">${escapeHTML(name[0])}</span>`;
}
function startScreen(){
 const r=run(),desc=['Inflation at 12%. Bring it below 7% without breaking jobs.','A new crisis awaits.','Prices up, jobs down. Balance the budget.','Capital flees. Defend the mark.','Sealed until Chapter IV.','The final year.'];
 return `<section class="home-frame" aria-label="Macrodemy"><aside class="home-brand"><span class="brand-seal">M</span><small>An economic policy simulation</small><h1>Macrodemy</h1><p>Steer the Republic of Metunia through six crises — and learn why every number moves.</p><div class="home-buttons">${primary('Start a new year','orientation')}${r?button('Continue · Chapter '+roman[r.chapter]+' · Q'+(r.q+1),'resume'):''}${button('Glossary & Library','glossary')}${button('Trophy cabinet','cabinet')}${button('Cloud saves','cloud')}${profile.history.length?button('Progress & reports','history'):''}</div><img src="assets/art/skyline.png" alt="" class="home-skyline">${button('Delete all data','reset','','reset-button')}</aside><section class="home-chapters"><div class="eyebrow">The chapters</div><h2>Choose where to serve</h2><p>Each chapter starts a new year. Decisions carry over between quarters.</p><div class="chapter-cards">${[1,2,3,4,5,6].map(c=>{const playable=[1,3,4].includes(c);return `<article class="chapter-card ${playable?'':'unavailable'}"><small>Chapter ${roman[c]}</small><h3>${content[c].title}</h3><b>${({1:'Monetary Desk',3:'Fiscal Desk',4:'Both desks'})[c]||'Planned scenario'}</b><p>${desc[c-1]}</p>${playable?button(r?.chapter===c?'Continue →':'Begin chapter →','select',c,'chapter-open'):'<span class="locked-label">Locked · Planned chapter</span>'}</article>`}).join('')}</div></section></section>`;
}
function orientation(){
 const s=datasets.orientation.orientation.screens[introIndex],last=introIndex===3;
 const card=(title,copy,icon)=>`<article class="intro-card">${icon?`<img class="pillar-icon" src="assets/art/${icon}.png" alt="">`: ''}<h3>${title}</h3><p>${copy}</p></article>`;
 const body=introIndex===0?`<p class="intro-lead">${s.lead}</p><article class="intro-advisor">${portrait('Dr. Smith')}<div><b>Dr. Smith · Your advisor</b><p>${s.advisor.quote}</p></div></article><div class="intro-grid">${s.pillars.map((p,i)=>card(p.title,p.text,['welcomeCalls','welcomeEconomy','welcomeLearn'][i])).join('')}</div><section class="career-strip"><small>Your career · 6 chapters</small><div>${[1,2,3,4,5,6].map(i=>`<span><b>${roman[i]}</b> ${content[i].title}</span>`).join('')}</div></section>`:introIndex===1?`<div class="country-layout"><figure><img src="assets/art/country-full.png" alt="Map of Metunia"><figcaption>${s.note}</figcaption></figure><section><article class="country-flag"><img src="assets/art/flag.png" alt="Flag of Metunia"><div><b>Republic of Metunia</b>${s.map.facts.map(t=>`<p>${t}</p>`).join('')}</div></article><article class="country-authorities"><h3>Who runs what</h3>${s.whoRunsWhat.items.map((p,i)=>`<div><span>${['▥','⚖','M'][i]}</span><section><strong>${p.title}</strong><p>${p.text.replace('at the hearing','in Chapter Review')}</p></section></div>`).join('')}</article><article class="country-crisis"><b>${s.rightNow.label}</b><p>${s.rightNow.text}</p></article></section></div><div class="intro-cast"><small>You’ll meet</small>${[['Dr. Smith','Adviser'],['David','Hawk'],['Lauren','Dove'],['Jean','Finance Minister'],['Chair Varga','Chair']].map(([name,role])=>`<div>${portrait(name)}<b>${name}</b><small>${role}</small></div>`).join('')}</div>`:introIndex===2?`<div class="how-layout"><img src="assets/art/quarter-diagram.png" alt="Diagram of the road, desk, lever, economic ledger and trust indicators"><ol>${s.callouts.map(p=>`<li><b>${p.number}</b><div><strong>${p.title}</strong><p>${p.text}</p></div></li>`).join('')}</ol></div><div class="steps-grid">${s.steps.map(p=>`<article><b>${p.number}</b><strong>${p.title}</strong><small>${p.text}</small></article>`).join('')}</div><div class="intro-tips">${s.tips.map(p=>`<article><strong>${p.title}</strong><p>${p.text}</p></article>`).join('')}</div>`:`<p class="intro-lead guidance-notice">Guidance fades automatically as you progress through the chapters.</p><div class="intro-grid">${s.levels.map((l,i)=>`<article class="intro-card guidance"><small>${['Chapter I','Chapter III','Chapter IV'][i]}</small><h3>${l.title}</h3><p>${l.subtitle}</p><ul>${l.features.map(t=>'<li>'+t.replace(' — but costs points',' on request').replace('Highest score multiplier','Full scoring applies')+'</li>').join('')}</ul><span class="guidance-status">${['Active in Chapter I','Help steps back in Chapter III','Available in Chapter IV'][i]}</span></article>`).join('')}</div>`;
 return `<section class="intro-frame orientation-${introIndex}" aria-label="Orientation"><header class="intro-nav"><b><span class="brand-seal">M</span> Macrodemy</b><span>Orientation · ${introIndex+1} of 4</span>${button('Menu','home')}</header><div class="intro-body"><div class="eyebrow">Orientation · ${introIndex+1} of 4</div><h1>${s.title}</h1>${body}</div><footer class="intro-footer">${button(introIndex?'Back':'Skip orientation',introIndex?'intro-back':'chapters')}<span class="intro-dots" aria-label="Step ${introIndex+1} of 4">${[0,1,2,3].map(i=>`<i class="${i===introIndex?'current':''}"></i>`).join('')}</span>${primary(['Meet Metunia','How a quarter works','How help works','Choose chapter'][introIndex],'intro-next')}</footer></section>`;
}
function rail(r){
 const step=[0,1,2,3,4,10,6].indexOf(r.step),routeName=['Opening','Briefing','Forecast','Committee','Decision','Press','Debrief'][step]||'Overview',index=stability(r.e,r.chapter),role=({1:'The Governor',3:'The Finance Minister',4:'Governor & Minister'})[r.chapter];
 return `<aside class="road"><div class="road-brand"><span class="brand-seal">M</span> Macrodemy</div><section class="player"><div class="player-head">${portrait(r.chapter===3?'FinanceMinister':r.chapter===4?'Bothdesks':'Player')}<div><small>Player · You</small><b>${role}</b></div></div><div class="msi"><small>Macro Stability Index <b>${Math.round(index)}</b></small><meter min="0" max="100" value="${index}"></meter></div><div class="chapter-tag">Ch ${roman[r.chapter]} · ${content[r.chapter].title}</div><div class="player-results"><span><b>${r.report?r.report.score:'—'}</b><small>CH. SCORE</small></span><span><b>★ ${r.report?r.report.stars:'—'}/3</b><small>STARS</small></span></div></section><p class="goal">${scenario().target}. ${scenario().guard}.</p><div class="year-phases"><small>The year · Quarter ${r.q+1} of 4</small><div>${[0,1,2,3].map(i=>`<span class="${i===r.q?'current':i<r.q?'done':''}">Q${i+1}</span>`).join('')}</div></div><h3>Quarter ${r.q+1} · The loop</h3><img class="quarter-route" src="assets/art/route${routeName}.png" alt="" aria-hidden="true"><ol class="loop sr-only">${['Opening',...stations.map(s=>s[0])].map((label,i)=>`<li class="${i===step?'current':i<step?'done':''}"><i>${i<step?'✓':i+1}</i><span>${label}<small>${['News arrives','Read the board','Predict','Hear advice','Set policy','Explain it','See why'][i]}</small></span></li>`).join('')}</ol>${button('THE CHAPTER ROAD · Map →','show-map','','road-button')}</aside>`;
}
function room(r,body){
 return `<section class="desk stage${r.step}"><header><b>Chapter ${roman[r.chapter]} · Q${r.q+1} · ${({[-1]:'Mandate',0:'Opening',1:'Briefing',2:'Forecast',3:'Committee',4:'Decision',6:'Debrief',8:'Chapter Review',9:'Chapter Review',10:'Press'})[r.step]}</b><nav>${button('Road','panel','road','compact-only')+button('Ledger','panel','ledger-panel','compact-only')+button('Glossary','glossary')+button('Menu','home')}</nav></header><section class="office-stage">${body}</section></section>`;
}
function atlas(){
 const r=run(),next=mapPreview?'close-map':r.step===-2?'open-mandate':'map-continue',q=r.q+(r.step===11?1:0);
 return `<section class="route"><header><h1>Chapter ${roman[r.chapter]} · ${content[r.chapter].title}</h1><nav>${button('Ledger','panel','ledger-panel','compact-only')}${button('Menu','home')}</nav></header><div class="map-art"><img src="assets/art/map.png" alt="The year road">${[[190,250],[364,451],[507,342],[700,535],[524,694],[895,774]].map(([x,y],i)=>`<b style="left:${x/1140*100}%;top:${y/960*100}%" class="${i===(r.step===-2?0:q+1)?'here':''}">${['Mandate','Q1','Q2','Q3','Q4','Chapter Review'][i]}</b>`).join('')}</div><footer>${primary(mapPreview?'Return to current stop':r.step===-2?'Read the mandate':q===4?'Chapter Review':'Begin Quarter '+(q+1),next)}</footer></section>`;
}

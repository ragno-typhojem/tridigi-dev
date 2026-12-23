// The frame has its own containing block so browser zoom and fractional
// device pixels never change the layout of the printed controls.
function fitFrame(){
 const app=document.getElementById('app');
 if(!app)return;
 const host=app.parentElement;
 const w=document.documentElement.clientWidth,h=window.innerHeight;
 const small=Math.min(w/1440,h/960)<.67;
 const single=small&&app.querySelector('.desk'), map=small&&app.querySelector('.route');
 const width=single?892:map?1140:1440;
 const scale=single?Math.min(w/width,h/510):Math.min(w/width,h/960);
 const height=single?Math.floor(h/scale):960;
 app.classList.toggle('compact',!!(single||map));
 app.style.setProperty('--room-height',height+'px');
 if(host.id==='viewport'){
   host.style.width=Math.floor(width*scale)+'px';
   host.style.height=Math.floor(height*scale)+'px';
   app.style.transform='scale('+scale+')';
 }else app.style.zoom=scale;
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
 const sections=[...stage.children].filter(x=>!x.matches('h1,.eyebrow,.error,.actions'));
 const groups=[];
 function group(name,from,to){
   const i=from?sections.findIndex(el=>el.matches(from)):0;
   const j=to?sections.findIndex(el=>el.matches(to)):sections.length;
   if(i>=0&&j>i)groups.push([name,sections.slice(i,j)]);
 }
 if(stage.querySelector('.evening')){
   group('News',null,'.table-wrap');group('Indicators','.table-wrap','.callout');
   group('Analysis','.callout','fieldset');group('Reflection','fieldset');
 }else if(stage.querySelector('.yearbook')){
   group('Summary',null,'.chart-panel');group('History','.chart-panel','.yearbook');
   group('Headlines','.yearbook','.table-wrap');group('Score','.table-wrap','details');group('Review','details');
 }
 if(groups.flatMap(g=>g[1]).length===sections.length)paneTabs(stage,groups);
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
function spot(label,action,x,y,w,h,style='',value=''){
 return `<button type="button" class="spot ${style}" data-action="${action}" data-value="${value}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${label}</button>`;
}
function startScreen(){
 const r=run();
 return `<section class="frame cover" aria-label="Macrodemy">
 ${spot('Start a new year','orientation',56,378,331,72,'start')}
 ${spot(r?'Continue · Chapter '+roman[r.chapter]+' · Q'+(r.q+1):'Trophy cabinet',r?'resume':'cabinet',56,462,408,42,'again')}
 ${spot('Glossary & Library','glossary',56,516,408,44,'outline')}
 ${spot(r?'Trophy cabinet':'Cloud saves',r?'cabinet':'cloud',56,572,408,44,'outline')}
 ${profile.history.length?spot('Progress & reports','history',56,628,408,44,'outline'):''}
 ${spot('Delete all data','reset',56,864,170,42,'hit')}
 <div class="caption">Each chapter begins a new year. Decisions carry over from one quarter to the next.</div>
 ${[[1,584,211,274],[3,1123,211,274],[4,584,501,236]].map(([c,x,y,h])=>spot('<span>'+content[c].title+'</span>'+(r?.chapter===c?'Continue':'Begin chapter')+'  →','select',x,y,254,h,'play',c)).join('')}
 <span class="hidden-copy">Planned scenario II · Planned scenario V · Planned scenario VI</span></section>`;
}
function orientation(){
 const last=introIndex===3;
 return `<section class="frame" aria-label="Orientation" style="background-image:url(assets/art/intro${[57,59,61,1][introIndex]}.png)">
 <span class="hidden-copy">${escapeHTML(datasets.orientation.orientation.screens[introIndex].title)}</span>
 ${spot('Menu','home',1320,8,90,48,'hit')}
 ${spot(introIndex?'Back':'Skip orientation',introIndex?'intro-back':'chapters',60,last?740:875,150,62,'hit')}
 ${last?`<div class="help-note">Guidance fades automatically as you progress through the chapters.</div><div class="expert-note">Advice available on request</div><div class="score-note">Full scoring applies</div><div class="expert-tag">Chapter IV</div>`:''}
 ${spot(last?'Choose chapter':'Next','intro-next',last?1026:1010,last?747:870,last?292:370,56,last?'paper':'hit')}</section>`;
}
function rail(r){
 const step=({0:'Opening',1:'Briefing',2:'Forecast',3:'Committee',4:'Decision',10:'Press',6:'Debrief'})[r.step]||'Overview';
 const role=({1:'Governor',3:'FinanceMinister',4:'Bothdesks'})[r.chapter];
 const index=stability(r.e,r.chapter);
 return `<aside class="road" style="background-image:url(assets/art/rail${step}.png)">
 <div class="player" style="background-image:url(assets/art/part${role}.png)"><div>Macro Stability Index　${Math.round(index)}<meter min="0" max="100" value="${index}"></meter></div><b>${r.report?r.report.score+' / 100':'Q'+(r.q+1)+' · Year 1'}</b></div>
 <div class="goal">${scenario().target}. ${scenario().guard}.</div>
 <img src="assets/art/partQ${r.q+1}.png" alt="Quarter ${r.q+1}">
 <strong>Quarter ${r.q+1} · The loop</strong>${spot('The chapter road<br>Mandate · Q1 · Q2 · Q3 · Q4<br>Chapter Review →','show-map',20,874,207,72,'paper')}</aside>`;
}
function room(r,body){
 return `<section class="desk stage${r.step}"><header><b>Chapter ${roman[r.chapter]} · ${content[r.chapter].title}</b>${button('Road','panel','road','compact-only')+button('Ledger','panel','ledger-panel','compact-only')+button('Glossary','glossary') + button('Menu','home')}</header><section class="office-stage">${body}</section></section>`;
}
function atlas(){
 const r=run(),next=mapPreview?'close-map':r.step===-2?'open-mandate':'map-continue';
 const q=r.q+(r.step===11?1:0);
 return `<section class="route"><h1>Chapter ${roman[r.chapter]} · ${content[r.chapter].title}</h1>${spot('Ledger','panel',884,20,112,42,'paper compact-only')}${spot('Menu','home',1010,20,104,42,'paper')}
 ${[[190,250],[364,451],[507,342],[700,535],[524,694],[895,774]].map(([x,y],i)=>`<b style="left:${x}px;top:${y}px" class="${i===(r.step===-2?0:q+1)?'here':''}">${['Mandate','Q1','Q2','Q3','Q4','Chapter Review'][i]}</b>`).join('')}
 ${spot(mapPreview?'Return to current stop':r.step===-2?'Read the mandate':q===4?'Chapter Review':'Begin Quarter '+(q+1),next,785,868,312,60,'paper')}</section>`;
}

// Coordinates are in the design file's 1440 × 960 frame.
function fitFrame(){
 if(!document.body)return;
 const scale=Math.min(document.documentElement.clientWidth/1440,Math.max(.7,window.innerHeight/960));
 $('app').style.zoom=scale;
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
 return `<section class="desk stage${r.step}"><header><b>Chapter ${roman[r.chapter]} · ${content[r.chapter].title}</b>${button('Glossary','glossary') + button('Menu','home')}</header><section class="office-stage">${body}</section></section>`;
}
function atlas(){
 const r=run(),next=mapPreview?'close-map':r.step===-2?'open-mandate':'map-continue';
 const q=r.q+(r.step===11?1:0);
 return `<section class="route"><h1>Chapter ${roman[r.chapter]} · ${content[r.chapter].title}</h1>${spot('Menu','home',1010,20,104,42,'paper')}
 ${[[190,250],[364,451],[507,342],[700,535],[524,694],[895,774]].map(([x,y],i)=>`<b style="left:${x}px;top:${y}px" class="${i===(r.step===-2?0:q+1)?'here':''}">${['Mandate','Q1','Q2','Q3','Q4','Chapter Review'][i]}</b>`).join('')}
 ${spot(mapPreview?'Return to current stop':r.step===-2?'Read the mandate':q===4?'Chapter Review':'Begin Quarter '+(q+1),next,785,868,312,60,'paper')}</section>`;
}

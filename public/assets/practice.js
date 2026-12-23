// The chapter script determines where each exercise belongs. Cases are hypothetical.
const practiceBank=datasets.items.items.filter(i=>i.use==='formative');
function practiceItems(r){
 const location={0:'opening',1:'briefing',2:'forecast',3:'committee',4:'decision',6:'outcome',10:'pressConference'}[r.step];
 if(location==="committee"||!location||r.step===2&&!r.sealed||r.chapter===4&&r.step===4&&r.desk==='fiscal')return [];
 const ids=chapters[r.chapter].quarters[r.q].assessment_items.map(i=>i.id);
 if(r.chapter===3&&r.step===6&&r.e.def>r.before.def&&r.e.jobs>r.before.jobs&&['spend','tax','sub'].every(k=>r.e[k]===r.before[k]))ids.push('Ch3-C4-F');
 return practiceBank.filter(item=>ids.includes(item.id)&&item.placement.loopStep===location).map(item=>{
  if(item.id!=='Ch3-C4-F')return item;
  return {...item,stem:item.stem.replace('{deficit_prev}',r.before.def.toFixed(2)).replace('{deficit_now}',r.e.def.toFixed(2)).replace('{u_prev}',r.before.jobs.toFixed(2)).replace('{u_now}',r.e.jobs.toFixed(2))};
 });
}
function practice(r){
 const items=practiceItems(r);
 if(!items.length)return '';
 return `<details class="coach"><summary>Practice cases · ${items.length} · optional</summary><p>These exercises use their own figures. Check your reasoning before continuing.</p>
 ${items.map((item,i)=>{
  const key='practice'+r.q+'_'+item.id;
  return `<div class="exercise">${reviewQuestion(r,item,key,'Case '+(i+1))}
  ${button('Check answer','practice',item.id)}<div id="${key}" role="status">${r.practice?.[key]!=null?feedbackFor(item,r.practice[key],key,r):''}</div></div>`;
 }).join('')}</details>`;
}
function feedbackFor(item,grade,key,r){
 const parts=item.parts.map((p,j)=>{
  if(p.type!=='optionBank')return '';
  const option=p.options.find(o=>o.id===r.responses[key+'-'+j+'-0']);
  return `<li>${escapeHTML(p.prompt)} · ${option?.rubricLevel??0}/4</li>`;
 }).join('');
 return `<p><strong>${grade===1?'Correct':grade===0?'Try again':'Partly correct'} · ${Math.round(grade*100)}%</strong></p>${parts?`<ol>${parts}</ol><p>Each criterion needs 3/4. Identify the problem, select a tool, trace its effect and name the trade-off.</p>`:escapeHTML(item.feedback.explanation)}`;
}
function gradePractice(r,id){
 const item=practiceItems(r).find(v=>v.id===id);if(!item)return;
 const key='practice'+r.q+'_'+id,grade=gradeItem(item,key,r.responses);
 if(grade==null){$(key).textContent='Complete the required fields.';sound('error');return}
 r.practice??={};r.practice[key]=grade;save();sound(grade===1?'next':'pick');
 $(key).innerHTML=feedbackFor(item,grade,key,r);
}
function alternativePlan(r){
 const s=r.report;
 if(s.passedMandate&&s.guarded)return '';
 return `<section class="study"><h2>Try a different Q4 decision</h2>
 <p>${!s.passedMandate?scenario().target:scenario().guard}. Earlier quarters remain fixed. A year-long breach cannot be erased.</p>
 <label>Alternative instrument<select id="retry-tool">${available().map(([k,label])=>`<option value="${k}">${label}</option>`).join('')}</select></label>
 <label>Change from your decision<select id="retry-direction"><option value="1">Increase one step</option><option value="-1">Decrease one step</option></select></label>
 ${button('Compare with my decision','compare-plan')}<div id="comparison" role="status"></div></section>`;
}
function comparePlan(r){
 const h=r.history[3],k=$('retry-tool').value;
 if(!chapterTools[r.chapter].includes(k))return;
 const [lo,hi,step]=bounds(r.chapter,h.before,k);
 const p={...defaults(h.before),...h.policy};
 const value=p[k]+step*Number($('retry-direction').value);
 if(value<lo||value>hi){$('comparison').textContent='That change is outside the permitted range. Try the other direction.';return}
 p[k]=value;
 const result=simulate(r.chapter,3,h.before,p,{event:h.event??0,reply:h.reply??1,press:h.press});
 const e=result.e,end=extend(r.chapter,e).at(-1);
 $('comparison').innerHTML=`<p>Q4 inflation ${pct(e.inf)} (${signed(e.inf-h.e.inf)} pp), unemployment ${pct(e.jobs)} (${signed(e.jobs-h.e.jobs)} pp). Q8 inflation ${pct(end.inf)} vs ${pct(r.report.projection.inf)}.</p><p>${scenario().guard} · Q4 ${guard(r.chapter,e)?'within limit':'outside limit'}.</p><p>${escapeHTML(result.causes.find(x=>x.startsWith('Largest'))||'')}</p>`;
}

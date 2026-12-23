function jeanPanel(r){
 const talk=entry().jean;
 const status=r.q===0?'The spending plan is unchanged.':r.q===1?'Jean proposes 1 bn of support for small businesses.':r.q===2?(r.e.cutAdvice?'Jean accepted your advice to reduce spending.':'Small-business support continues.'):'Jean has announced a half-point tax cut.';
 return callout('Finance Ministry · View only',status+' '+(r.q===1?'Previous deficit '+pct(r.history[0].before.def)+' → ':'')+'Current deficit '+pct(r.e.def)+' of GDP. Debt '+pct(r.e.debt)+'.')+
 (talk?voice('Jean',talk.prompt)+`<fieldset><legend>Reply to Minister Jean</legend>${choices(talk.options.map(o=>o.text),'reply',r.reply)}</fieldset>`:'');
}
function exchangeBlock(r){
 const [lo,hi]=bounds(4,r.e,'fx');
 const options=[0,2,4,...Array.from({length:17},(_,i)=>i*.5-4).filter(v=>![0,2,4].includes(v))];
 return `<fieldset><legend>Foreign exchange intervention</legend>
 <p>Reserves ${r.e.fx.toFixed(2)} bn · ${r.e.cover.toFixed(2)} months. Target 5 months. The trading floor of 3 months allows sales up to ${hi} bn.</p>
 <div class="fx-grid">${options.slice(0,3).map(v=>`<label class="option"><input type="radio" name="fx-choice" value="${v}" ${r.draft.fx===v?'checked':''} ${v>hi?'disabled':''}>${v?'Sell '+v+' bn':'None'}</label>`).join('')}</div>
 <label>Custom trade <select id="fx-custom" name="fx-choice">${options.filter(v=>v>=lo).sort((a,b)=>a-b).map(v=>`<option value="${v}" ${v===r.draft.fx?'selected':''} ${v>hi?'disabled':''}>${v===0?'None':(v>0?'Sell ':'Buy ')+Math.abs(v)+' bn'}</option>`).join('')}</select></label>
 <p id="fx-note" aria-live="polite"></p></fieldset>`;
}
function syncFX(r){
 if(!$('fx-custom')||r.chapter!==4||r.step!==4||r.desk==='fiscal')return;
 $('fx-custom').value=String(r.draft.fx);
 document.querySelectorAll?.('input[name="fx-choice"]').forEach(el=>el.checked=Number(el.value)===r.draft.fx);
 $('fx-note').textContent='Reserves immediately after the trade: '+(r.e.fx-r.draft.fx).toFixed(2)+' bn before growth and swap flows.';
}
function animateFigures(){
 if(!window.requestAnimationFrame||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const r=run();
 const metrics=[['approval',0],['cred',0],['inf',1],['jobs',1],['gdp',1],['rate',2],['expect',1],['y',1]];
 const figures=[...document.querySelectorAll('.pulse strong,.ledger-main strong,.ledger-indicators strong')];
 if(!r.revealed)metrics.splice(0,2);
 metrics.forEach(([key,places],i)=>{
  const el=figures[i];if(!el)return;
  const text=el.textContent,from=r.before[key],to=r.e[key],start=performance.now();
  const frame=t=>{
   if(!el.isConnected)return;
   const percent=clamp((t-start)/470,0,1);
   el.textContent=percent===1?text:text.replace(/-?\d+(?:\.\d+)?/,(from+(to-from)*(1-(1-percent)**3)).toFixed(places));
   if(percent<1)window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
 });
}
// A separate quiet, looping chamber score. Each note has a short felt-piano attack.
function installMusic(){
 const button=document.getElementById('music');
 if(!button?.addEventListener)return;
 let ctx,master,timer,playing=false,bar=0,preferred=false;
 try{preferred=localStorage.getItem('metunia.music')==='on'}catch{}
 function paint(){
  button.textContent=playing?'Music on':'Music off';
  button.setAttribute('aria-pressed',String(playing));
 }
 function measure(){
  if(!playing)return;
  const chord=[[50,57,65,69],[46,53,62,65],[48,55,64,67],[45,52,61,64],[50,57,65,72],[43,50,58,65],[46,53,62,69],[45,52,61,67]][bar++%8];
  [0,2,1,3,2,1].forEach((index,i)=>{
   const t=ctx.currentTime+i*.55,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.frequency.value=440*2**((chord[index]-69)/12);
   osc.type=i?'sine':'triangle';
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(i?.13:.17,t+.035);
   gain.gain.exponentialRampToValueAtTime(.0001,t+2.8);
   osc.connect(gain).connect(master);osc.start(t);osc.stop(t+2.81);
  });
 }
 function toggle(){
  if(!window.AudioContext){button.textContent='Music unavailable';return}
  if(!ctx){ctx=new window.AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}
  ctx.resume().catch(()=>{});
  playing=!playing;preferred=playing;
  master.gain.setTargetAtTime(playing?.115:0,ctx.currentTime,.22);
  if(playing){measure();timer=setInterval(measure,3300)}else clearInterval(timer);
  try{localStorage.setItem('metunia.music',playing?'on':'off')}catch{}
  paint();
 }
 button.addEventListener('click',toggle);
 if(preferred)document.addEventListener('click',e=>{if(e.target!==button&&!playing)toggle()},{once:true,capture:true});
 paint();
}
installMusic();

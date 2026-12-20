// Short, locally synthesized cues. No downloads or autoplay.
const sound=(()=>{
 let ctx,bus,enabled=true,last=-1;
 try{enabled=localStorage.getItem('metunia.sound')!=='off'}catch{}
 function note(hz,duration,level,delay=0,tail=hz){
  const start=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type='sine';
  osc.frequency.setValueAtTime(hz,start);
  osc.frequency.exponentialRampToValueAtTime(tail,start+duration);
  env.gain.setValueAtTime(0,start);
  env.gain.linearRampToValueAtTime(level,start+.004);
  env.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(env).connect(bus);osc.start(start);osc.stop(start+duration+.01);
 }
 // Filtered noise gives paper and ratchets different attacks.
 let grain;
 function texture(hz,length,level,delay=0){
  if(!grain){
   grain=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.4),ctx.sampleRate);
   const data=grain.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  const t=ctx.currentTime+delay,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
  src.buffer=grain;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.9;
  env.gain.setValueAtTime(0,t);
  env.gain.linearRampToValueAtTime(level,t+length*.12);
  env.gain.exponentialRampToValueAtTime(.0001,t+length);
  src.connect(filter).connect(env).connect(bus);
  src.start(t);src.stop(t+length);
 }
 function play(kind,pos=.5){
  if(!enabled||!window.AudioContext)return;
  try{
   if(!ctx){ctx=new window.AudioContext();bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(kind==='lever'){
    if(ctx.currentTime-last<.045)return;
    last=ctx.currentTime;texture(1950+pos*800,.027,.26);
    note(295+pos*280,.048,.16,0,122);return;
   }
   if(kind==='reels'){
    for(const delay of [.39,.52,.65]){
     texture(1700,.042,.33,delay);note(215,.078,.24,delay,85);
    }
    return;
   }
   if(kind==='paper'){texture(1220,.24,.34);texture(2300,.17,.2,.086);return}
   if(kind==='press'){texture(2800,.07,.29);texture(970,.1,.27,.072);note(345,.09,.1,.07,130);return}
   if(kind==='next'||kind==='back'||kind==='pick'){
    texture(1350,.046,.23);note(kind==='back'?268:390,.068,.11,0,182);
    if(kind==='next')note(590,.12,.048,.04);
    return;
   }
   if(kind==='error'){note(210,.19,.22,0,132);return}
   if(kind==='seal'){texture(820,.12,.6);note(155,.18,.55,0,58);note(900,.045,.12)}
   const motif={seal:[392],award:[392,494,587,784]}[kind];
   motif?.forEach((hz,i)=>{const t=i*.134;note(hz,.42,.17,t);note(hz*2.01,.13,.038,t)});
  }catch{} // Audio failure must never block a decision.
 }
 const toggle=document.getElementById('sound');
 function paint(){toggle.textContent=enabled?'Sound on':'Sound off';toggle.setAttribute?.('aria-pressed',String(enabled))}
 paint();
 toggle.addEventListener?.('click',()=>{
  enabled=!enabled;paint();if(bus)bus.gain.value=enabled?.42:0;
  try{localStorage.setItem('metunia.sound',enabled?'on':'off')}catch{}
  play('next');
 });
 return play;
})();

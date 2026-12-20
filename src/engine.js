// Integrated Design Document v0.2, §§6, 7 and 8. All rates are annual %.
const ENGINE_VERSION='0.2-web.2';
const weights={rate:[.1,.3,.3,.2,.1],spend:[.5,.3,.2],tax:[.2,.4,.25,.15],sub:[1]};
const snap=(n,step)=>Math.round(n/step)*step;
const chapterTools={1:['rate'],3:['spend','tax','sub'],4:['rate','fx','spend','tax','sub']};
const initialEconomies={
  1:{inf:12,core:11,expect:10,jobs:4.6,gdp:4,y:3.5,rate:10,debt:55,cred:50,approval:55},
  3:{inf:8,core:6.5,expect:6,jobs:7,gdp:1,y:-2.5,rate:9,debt:60,cred:45,approval:55},
  4:{inf:4.5,core:3.5,expect:4,jobs:6,gdp:4,y:0,rate:6,debt:55,cred:55,approval:60}
};
function initial(c){
 const start=initialEconomies[c];
 return {...start,spend:0,tax:0,sub:0,fx:c===4?35:30,net:c===4?29:30,mark:c===4?23:20,dep:.25,dep2:.25,reer:100,reer2:100,cds:c===4?320:250,cover:c===4?8.05:6,usd:c===4?4000/23:200,price:1,pot:100,output:100+start.y,y2:start.y,avgRate:({1:9,3:8.5,4:6})[c],primary:-.55,def:3.55,disc:({1:45,3:50,4:40})[c],shock:0,lags:{rate:{effective:start.rate,changes:[]}},pipeline:[],commitments:[],nx:-1,lastMove:0,forward:'neutral',promise:false,kept:0,broken:0};
}
function defaults(e){return {rate:e.rate,spend:e.spend,tax:e.tax,sub:e.sub,fx:0};}
function bounds(c,e,key){
 const limits={rate:[0,50,.25,2],spend:[-5,5,.5,2],tax:[-5,5,.5,2],sub:[0,3,.5,1],fx:[-4,4,.5,4]};
 const [min,max,step,delta]=limits[key];
 if(key==='fx') return [min,Math.min(max,Math.floor(Math.max(0,e.fx-.075*e.usd)/step)*step),step];
 return [Math.max(min,e[key]-delta),Math.min(max,e[key]+delta),step];
}
function validatePolicy(c,e,policy){
 for(const [key,value] of Object.entries(policy)){
   if(!chapterTools[c].includes(key)){
     if(value!==defaults(e)[key]) throw Object.assign(new RangeError('Inactive instrument: '+key),{code:'INACTIVE_INSTRUMENT'});
     continue;
   }
   const [lo,hi,step]=bounds(c,e,key);
   if(!Number.isFinite(value)||value<lo||value>hi||Math.abs(value-snap(value,step))>1e-8)throw Object.assign(new RangeError('Invalid policy setting: '+key),{code:key==='fx'&&value>hi?'FX_FLOOR':key.toUpperCase()+'_STEP'});
 }
}
function stepEconomy(c,q,prev,decision,options={}){
 const {press=1,event=0,reply=1,extension=false}=options;
 const p={...defaults(prev),...decision};
 validatePolicy(c,prev,p);
 const external=c===4, fiscal=c!==1, causes=[];
 const e={...prev,lags:{}};
 if(c===3) p.rate=clamp(snap(3+prev.expect+.5*(prev.inf-3)+.5*prev.y,.25),Math.max(0,prev.rate-1),Math.min(50,prev.rate+1));
 const move=p.rate-prev.rate;
 if(c===1&&!extension){
   if(q===0&&event===1&&prev.approval>=40)e.cutAdvice=true;
   if(q===1)p.spend=e.cutAdvice?-1:.5;
   if(q===2){
     const support=prev.approval>=40?event:2;
     p.sub=[0,.5,1][support];e.cap=support===2;
     causes.push(['Jean kept subsidies unchanged.','Jean approved targeted energy support.','Jean applied a universal energy price cap.'][support]);
   }
   if(q===3)p.tax=-.5;
 }
 const message=extension?null:chapters[c].quarters[q].press_conference[press];
 const stance=({hawkish:'tight',dovish:'easing'})[message?.stance]||'neutral';
 const follow=prev.forward==='tight'?(move<0?-1:1):prev.forward==='easing'?(move>0?-1:1):0;
 const fit=stance==='tight'?(prev.inf>4?1:prev.inf<3?-1:0):stance==='easing'?(prev.inf>4?-1:prev.y< -1?1:0):0;
 const consistency=c===3?0:clamp(follow+fit,-1,1);
 const reversal=move*prev.lastMove<0?1:0;
 const pressure=prev.inf>4?clamp(p.rate-prev.expect-3,-2,2):0;
 const penalty=move<0&&prev.inf>4&&(prev.approval<40||prev.disc>60)?1:0;
 const anchor=Math.min(1,.15+.75*prev.cred/100+.1*(stance==='neutral'?.5:1)*Math.max(0,consistency));
 const desiredExpectation=anchor*3+(1-anchor)*prev.inf;
 e.expect=clamp(prev.expect+clamp((.1+.5*prev.cred/100)*(desiredExpectation-prev.expect),-5,5),0,80);
 const credTarget=60-2*Math.abs(prev.inf-3)+5*consistency-6*penalty-3*reversal+4*pressure;
 e.cred=clamp(prev.cred+clamp(.25*(credTarget-prev.cred),-8,8),0,100);
 e.forward=({tight:'tight',easing_possible:'easing'})[message?.guidance]||'neutral';
 e.lastMove=move||prev.lastMove;
 let nx=-1,flow=2.5,dep=.25,demand=0;
 if(external){
   const swap=!extension&&q===2&&event===1;
   if(swap)causes.push('The swap line added 5 bn to reserves.');
   const risk=extension?0:[2,2,4,0][q]-(q===1?[0,.3,.6][event]:0)-(swap?1:0);
   const differential=p.rate-e.expect-(5-2+prev.cds/100);
   flow=2.5+.4*(differential+1)-risk-.1*(prev.reer-100);
   nx=-1-.05*(prev.reer2-100)-.1*prev.y-.03*(prev.dep-.25);
   const intervention=clamp((prev.cover-3)/3,0,1)*p.fx/2;
   dep=clamp(.25-3*(flow+nx-1.5+intervention),-15,15);
   e.mark=prev.mark*(1+dep/100);
   const reserveGrowth=(1.04*1.02)**.25;
   e.fx=prev.fx*reserveGrowth-p.fx+(swap?5:0);e.net=prev.net*reserveGrowth-p.fx+(swap?5:0);
   e.usd=200*(prev.output/100)*prev.price*20/e.mark;
   e.cover=e.fx/(.30*e.usd/12);
   const cdsTarget=250+3*Math.max(0,prev.debt-50)+40*Math.max(0,6-e.cover)+2*(60-e.cred)+30*risk+10*Math.max(0,-1-nx);
   e.cds=clamp(prev.cds+clamp(.4*(cdsTarget-prev.cds),-150,150),50,1500);
   if(p.fx)causes.push(`FX intervention used ${signed(p.fx)} bn in net sales. Import cover is ${e.cover.toFixed(1)} months.`);
 }
 if(!extension&&c===3&&q===1){demand=[-.35,0,.35][event];causes.push(event===2?'Mediation reduced the strike’s drag on demand.':'The strike affected activity this quarter.');}
 if(c===3&&!extension&&q===2&&prev.strikeUnresolved){demand-=.35;causes.push('The unresolved strike reduced demand again.');}
 if(c===3&&q===1)e.strikeUnresolved=event===0;
 const pipeline=[];
 for(const [key,w] of Object.entries(weights)){
   const prior=prev.lags[key]??{effective:prev[key],changes:[]};
   const changes=[p[key]-prev[key],...prior.changes].slice(0,w.length);
   const released=w.reduce((sum,fraction,i)=>sum+fraction*(changes[i]??0),0);
   e.lags[key]={effective:prior.effective+released,changes};
   for(let shift=1;shift<w.length;shift++){
     const impulse=w.slice(shift).reduce((sum,fraction,i)=>sum+fraction*(changes[i]??0),0);
     if(Math.abs(impulse)>.001)pipeline.push({key,due:q+shift,impulse});
   }
 }
 const effective=key=>e.lags[key].effective;
 const supply=extension?0:c===1?(q>=2?3:0):c===3?2:0;
 e.shock=supply-effective('sub');
 const impulse=clamp(1-.15*prev.y,.5,1.5)*(.4*effective('spend')-.25*effective('tax')+.1*effective('sub'));
 const demandTerms={
   'carried momentum':.6*prev.y,
   'real funding conditions':-clamp(.48*(effective('rate')-prev.expect-3),-2,2),
   'fiscal policy':impulse,
   'external trade':clamp(nx+1,-1.5,1.5),
   'risk premium':-.2*(e.cds-250)/100*(external?1:0),
   'public confidence':-.02*Math.max(0,prev.disc-50),
   'supply pressure':-.15*Math.max(0,e.shock),
   'capital flows':.4*Math.min(0,flow-2.5),
   'quarter event':demand
 };
 e.y=clamp(Object.values(demandTerms).reduce((a,b)=>a+b,0),-8,8);e.y2=prev.y;
 e.pot=prev.pot*1.04**.25;e.output=e.pot*(1+e.y/100);
 e.gdp=((e.output/prev.output)**4-1)*100;
 e.jobs=clamp(prev.jobs+.5*(6-.4*e.y-prev.jobs),2,30);
 e.dep=dep;e.dep2=prev.dep;
 e.core=.5*prev.core+.5*e.expect+.3*(prev.y+prev.y2)/2+.2*(prev.dep2-.25)+.2*prev.shock;
 const fxPass=.6*(.6*(dep-.25)+.4*(prev.dep-.25));
 e.inf=clamp(e.core+e.shock+fxPass,-2,80);
 e.price=prev.price*(1+e.inf/400);
 e.reer=external?prev.reer*(1-dep/100+(e.inf-2)/400):100;e.reer2=prev.reer;
 const revenue=28+effective('tax')+.3*e.y;
 e.primary=revenue-(17+effective('spend')+effective('sub')+8+.2*(e.jobs-6)+3.55);
 e.avgRate=prev.avgRate+.15*(p.rate+.5*(e.cds-250)/100-prev.avgRate);
 e.def=e.avgRate*prev.debt/100-e.primary;
 const nominal=((1+e.gdp/100)*(1+e.inf/100)-1)*100;
 e.debt=clamp(prev.debt*(1+e.avgRate/400)/(1+nominal/400)-e.primary/4+(external?.3*prev.debt*(dep-.25)/100:0),0,300);
 const discontent=30+3*Math.max(0,e.inf-3)+4*(e.jobs-6)+2*(p.rate-6)+4*Math.max(0,effective('tax'))+3*Math.max(0,-(effective('spend')+effective('sub')))-2*effective('sub');
 e.disc=clamp(prev.disc+clamp(.35*(discontent-prev.disc),-8,8),0,100);
 const approval=70-.5*Math.max(0,prev.disc-50)-3*Math.max(0,-e.y-2)-(dep>5.25?8:0);
 e.approval=clamp(prev.approval+clamp(.3*(approval-prev.approval),-8,8),0,100);
 Object.assign(e,{rate:p.rate,spend:p.spend,tax:p.tax,sub:p.sub,pipeline});
 e.nx=nx;
 e.communication=consistency<0?0:1;
 e.commitments=[];
 for(const pledge of prev.commitments||[]){
   const failed=pledge.kind==='deficit'?e.def>6:pledge.kind==='jobs'?q===3&&e.jobs>=pledge.base:
    pledge.kind==='currency'?dep>5.25&&move<=0&&p.fx<=0:move<0;
   if(failed){
    e.broken++;e.communication=0;
    e.cred=Math.max(prev.cred-8,0,e.cred-3);
    causes.push('Broken commitment: '+pledge.text);
   }else if(q===3)e.kept++;
   else e.commitments.push(pledge);
 }
 if(message?.promise_remembered){
  const kind=c===3?(q===2?'jobs':'deficit'):c===4?'currency':'rate';
  if(q<3)e.commitments.push({kind,text:message.text,base:e.jobs});
  else causes.push('On record for next year: '+message.text);
 }
 e.promise=e.commitments.length>0;
 e.guidance=e.commitments.map(x=>x.text).join(' ');
 const channels=Object.entries(demandTerms).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,2);
 causes.push(`Largest output-gap contributions: ${channels.map(([name,value])=>name+' '+signed(value)+' pp').join('; ')}.`);
 causes.push(`Inflation was ${pct(e.inf)}: ${pct(e.core)} core, ${signed(e.shock)} pp supply shock and ${signed(fxPass)} pp exchange-rate pass-through.`);
 return {e,causes,demandTerms};
}
function simulate(c,q,prev,p,options={}){
 const result=stepEconomy(c,q,prev,p,options);
 if(options.forecast||options.extension)return result;
 const hold=stepEconomy(c,q,prev,defaults(prev),options).e;
 result.causes.push(`Compared with holding the instrument settings this quarter, inflation was ${signed(result.e.inf-hold.inf)} pp and the output gap ${signed(result.e.y-hold.y)} pp.`);
 return result;
}
function extend(c,state){
 const path=[];
 for(let q=4;q<8;q++){state=simulate(c,q,state,defaults(state),{extension:true,forecast:true}).e;path.push(state);}
 return path;
}
function guard(c,e){return c===1?e.jobs<=7:c===3?e.def<=6:e.cover>=4;}
function target(c,e,projection=e){return c===1?projection.inf<7:c===3?e.jobs<7&&e.inf<=7:e.inf<6&&projection.inf<6;}
function stability(e,c=run()?.chapter??1){
 const scores=[1-Math.abs(e.inf-3)/5,1-Math.abs(e.y)/4,1-Math.abs(e.jobs-6)/4];
 if(c>1)scores.push((Math.max(0,1-Math.max(0,e.debt-50)/50)+Math.max(0,1-Math.max(0,-.55-e.primary)/4))/2);
 if(c===4)scores.push((clamp((e.cover-3)/3,0,1)+Math.max(0,1-Math.max(0,e.cds-250)/500))/2);
 return Math.round(100*scores.reduce((sum,v)=>sum+Math.max(0,v),0)/scores.length);
}

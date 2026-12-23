const byId=id=>datasets.items.items.find(item=>item.id===id);
function committeeItem(ref){
 if(!ref.id||!byId(ref.id))return ref;
 const item=byId(ref.id),p=item.parts[0];
 if(p.type==='grid'){
  const options=['Up / Up / Up','Up / Down / Up','Down / Down / Up','Up / Up / Down'].map((text,id)=>({text,id}));
  return {prompt:item.stem+' Import prices / inflation / net exports',options,correct:0,why:item.feedback.explanation};
 }
 return {prompt:item.stem,options:p.options,correct:p.options.find(o=>o.correct).id,why:item.feedback.explanation};
}
const chapters={1:chapterOne,3:datasets['chapter-three'],4:datasets['chapter-four']};
for(const [id,ch] of Object.entries(chapters)){
 content[id]={title:ch.title,stories:ch.opening_cards,rounds:ch.quarters.map((q,i)=>{
  const a=q.advisors||{}, question=committeeItem(q.question);
  const opts=question.options.slice();
  opts.push(...opts.splice(0,(Number(id)+i)%opts.length));
  return {jean:q.talk_to_minister,title:q.title,story:id==='4'&&i===1?'At the regional summit, central banks discuss a joint response to capital flight.':q.situation,warning:q.warning?.text,
   dialogue:[...(q.voices||[]).map(v=>[v.speaker,v.line]),['David',a.david],['Lauren',a.lauren],['Dr. Smith',a.dr_smith?.text]].filter(v=>v[1]),
   quiz:[question.prompt,opts.map(o=>o.text),opts.findIndex(o=>o.id===question.correct),question.why],
   press:q.press_conference.map(o=>[o.text,o.headline])};
 })};
}
function selectedNews(r){
 const move=r.e.rate-r.before.rate;
 const key=[move>=1.5?'big_hike':move>0?'small_hike':'no_change',
 move>0?'hike_again':move<0?'cut':'hold',
 r.e.cap?'universal_price_cap':r.e.support===1?'targeted_support':'no_support',
 move>0?'hike':move<0?'cut':'hold'][r.q];
 const news=chapterOne.quarters[r.q].outcomes;
 return news.find(o=>o.choice===key)||news[0];
}

const asQuiz = ({prompt,options,correct,why}) => [prompt,options.map(o=>o.text),options.findIndex(o=>o.id===correct),why];
content[1]={
 title:chapterOne.title,stories:chapterOne.opening_cards,
 rounds:chapterOne.quarters.map(q=>({
  title:q.title,story:q.situation,quiz:asQuiz(q.question),
  dialogue:[['Jean',q.minister.line],['David',q.tutorial?'I would use the full two-point increase. Credibility is built on day one.':q.advisors.david],['Lauren',q.advisors.lauren],['Dr. Smith',q.tutorial?'Try a move between one and two points, then check the path through Q8.':q.advisors.dr_smith]],
  minister:[q.talk_to_minister.prompt,q.talk_to_minister.options.map(o=>o.text)],
  press:q.press_conference.map(o=>[o.text,o.headline])
 }))
};
function selectedNews(r) {
 const change=r.e.rate-r.before.rate;
 const key=[
   r.event===1?'advised_spending_cut':change>=2?'big_hike':change>0?'small_hike':'no_change',
   change>0?'hike':change<0?'cut':'hold',
   r.e.cap?'universal_price_cap':r.event===1?'targeted_support':change>=2?'hike_into_shock':'no_support',
   target(1,r.e)?'target_met':change>0?'hike':change<0?'cut':'hold'
 ][r.q];
 return chapterOne.quarters[r.q].outcomes.find(o=>o.choice===key);
}

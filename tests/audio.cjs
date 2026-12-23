// Validate cue scheduling without a physical audio device.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const starts=[];
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
class AudioContext {
 currentTime=0;sampleRate=44100;
 createGain(){return {gain:{...param},connect(n){return n}}}
 createOscillator(){return {...this.createGain(),frequency:param,start(t){starts.push(t)},stop(){}}}
 createBufferSource(){return this.createOscillator()}
 createBiquadFilter(){return {...this.createGain(),frequency:{},Q:{}}}
 createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)}}
}
let toggle;
const context={window:{AudioContext},document:{getElementById:()=>({addEventListener:(k,f)=>toggle=f})}};
vm.runInNewContext(fs.readFileSync('src/feedback.js','utf8')+'\nthis.cue=sound;',context);
for(const cue of ['next','lever','seal','paper','error','press','award','reels']){
 starts.length=0;context.cue(cue);
 assert(starts.length>0&&starts.every(Number.isFinite),cue);
}
assert.deepEqual([...new Set(starts)],[.39,.52,.65]);
toggle();starts.length=0;context.cue('next');assert.equal(starts.length,0);
console.log('Audio schedule and mute checks passed.');
let musicClick,interval,level;
const musicButton={setAttribute(){},addEventListener(type,fn){musicClick=fn}};
class ScoreContext extends AudioContext{
 resume(){return Promise.resolve()}
 createGain(){const node=super.createGain();node.gain.setTargetAtTime=v=>level=v;return node}
}
vm.runInNewContext(fs.readFileSync('src/experience.js','utf8'),{
 window:{AudioContext:ScoreContext},
 document:{addEventListener(){},getElementById:()=>musicButton},
 setInterval(fn){interval=fn;return 1},clearInterval(){interval=null}
});
musicClick();assert.equal(musicButton.textContent,'Music on');assert(level>0);assert.equal(starts.length,6);
interval();assert.equal(starts.length,12);
musicClick();assert.equal(interval,null);assert.equal(level,0);assert.equal(musicButton.textContent,'Music off');
console.log('Music loop and fade targets passed.');

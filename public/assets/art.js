const scenes = {
  bank: ['8/8f','Bank_of_England_Facade.jpg','Bank of England facade','Michael · CC0'],
  market: ['2/27','The_Central_Market_Hall.jpg','Great Market Hall, Budapest','Davidi Vardi · CC BY-SA 4.0'],
  factory: ['2/20','Industrial_production_line_operating_in_a_large_modern_factory.jpg','Industrial production line','Shixart1985 · CC BY 2.0'],
  port: ['7/76','Container_moved_during_port_operations_(9551819).jpg','Port operations, Busan','U.S. Army · public domain in the United States']
};
let photoMode = false;
function repeat(count, draw) { return Array.from({length:count},(_,i)=>draw(i)).join(''); }
function architecture(scene) {
  const bank=scene==='bank', market=scene==='market', port=scene==='port';
  let structures;
  if(bank) {
    const wing=x=>`<rect x="${x}" y="139" width="172" height="153" fill="#b49a79"/><path d="M${x} 142h172m-172 11h172m-172 65h172m-172 10h172m-172 57h172" stroke="#776456" stroke-width="3"/>${repeat(4,i=>`<path d="M${x+13+i*40} 207v-29a12 12 0 0 1 24 0v29z" fill="#514b43" stroke="#d8c3a0" stroke-width="4"/><rect x="${x+15+i*40}" y="242" width="20" height="31" fill="#6d6357" stroke="#d8c3a0" stroke-width="4"/>`) }`;
    structures=`${wing(5)}${wing(543)}
      <rect x="156" y="116" width="408" height="183" fill="#8a7564"/>
      <path d="M147 121 360 45 573 121Z" fill="#cec0a0" stroke="#6f5e4f" stroke-width="4"/>
      <path d="M178 112 360 58 542 112Z" fill="#a58e74" stroke="#e4d4b3" stroke-width="3"/>
      <circle cx="360" cy="90" r="13" fill="none" stroke="#e1cdae" stroke-width="3"/>
      <path d="M150 123h420v15H150z" fill="#e0ceb0"/><path d="M158 141h404v9H158z" fill="#ab9074"/>
      <path d="M326 280v-69a34 34 0 0 1 68 0v69Z" fill="#4d4641" stroke="#d0b794" stroke-width="8"/>
      ${repeat(8,i=>{const x=169+i*52;return `<path d="M${x} 151h31l-4 10-2 103h-19l-2-103z" fill="#d8c3a5" stroke="#7b6859"/><path d="M${x+10} 164v95m5-95v95m5-95v95" stroke="#a28b73"/><path d="M${x} 268h31v11h-31z" fill="#bd9e80"/>`;})}
      ${repeat(5,i=>`<path d="M${154-i*7} ${278+i*5}h${412+i*14}v5h-${412+i*14}z" fill="${i%2?'#987d66':'#bb9f83'}"/>`) }
      <path d="M0 301h720v59H0z" fill="#84786c"/><path d="M329 300 192 360m179-60 137 60M0 318h720m-720 16h720" stroke="#ad9c8a" stroke-width="2"/>`;
  } else if(port) {
    structures=`<path d="M0 214h720v146H0z" fill="#586d69"/>
    ${repeat(19,i=>`<path d="M${(i*47)%700} ${238+(i*17)%110}h${22+i%5*7}" stroke="#9b9e8b" opacity=".55"/>`)}
    <path d="M0 228h455l-86 34H0z" fill="#998e75"/><path d="M98 265h504l-81 43H160z" fill="#433e3c"/><path d="M119 267h472l-57 17H148z" fill="#786e60"/>
    ${repeat(4,i=>`<path d="M${65+i*129} 232V104l39-24 62 15m-62-15-8 151m-31-127 39 48 56-55m0 0v102" stroke="#5d4b39" stroke-width="5" fill="none"/>`)}
    ${repeat(18,i=>`<g transform="translate(${36+i%9*41} ${201-Math.floor(i/9)*22})"><rect width="37" height="19" fill="${['#9d614d','#71837a','#b89968'][i%3]}" stroke="#504537"/><path d="M5 3v13m6-13v13m6-13v13m6-13v13m6-13v13" stroke="#343532" opacity=".35"/></g>`)}
    ${repeat(10,i=>`<rect x="${183+i*32}" y="${243-(i%3)*8}" width="30" height="${22+(i%3)*8}" fill="${['#a76e56','#8a9479','#c5a773'][i%3]}" stroke="#544939"/>`)}`;
  } else if(market) {
    structures=`<path d="M0 360V51L360 7 720 51v309z" fill="#a99073"/><path d="M212 360V130a148 99 0 0 1 296 0v230z" fill="#c9b596"/>
    <path d="M0 360 300 208h120l300 152z" fill="#927a62"/>
    ${repeat(6,i=>{const o=i*27;return `<path d="M${14+o} 252V${85+o*.45} Q360 ${-55+i*24} ${706-o} ${85+o*.45}V252" fill="none" stroke="#5d5145" stroke-width="${6-i*.55}"/>`;})}
    <path d="M360 20v142M0 69l360 91 360-91M0 192l360-31 360 31" stroke="#d9c6a5" stroke-width="3"/>
    ${repeat(12,i=>{const x=i<6?i*43:477+(i-6)*43;const y=248+(i%3)*11;return `<g transform="translate(${x} ${y})"><path d="M-10 0h63l-8 12H-6z" fill="${i%2?'#ad7452':'#e1c198'}"/><rect x="0" y="13" width="44" height="44" fill="#6c5743"/><path d="M0 34h44" stroke="#c2a278" stroke-width="4"/>${repeat(5,k=>`<circle cx="${5+k*8}" cy="${29-k%2*3}" r="4" fill="${['#ad6652','#cab06c','#83876b'][k%3]}"/>`)}</g>`;})}
    ${repeat(8,i=>`<g transform="translate(${284+i*21} ${224+i%3*19})"><circle r="6" fill="#a68164"/><path d="M-9 28v-9a9 9 0 0 1 18 0v9z" fill="${i%2?'#66554a':'#606859'}"/></g>`)}`;
  } else {
    structures=`<path d="M0 238h720v122H0z" fill="#8b7d6d"/><path d="M0 248h720m-720 25h720m-720 32h720m-720 36h720" stroke="#bcab91"/>
    <path d="M26 233v-92l97-42v45l99-45v45l99-45v45l99-45v45h198v89Z" fill="#90765f" stroke="#5d4e42" stroke-width="3"/>
    ${repeat(12,i=>`<path d="M${44+i*43} 169h28v35h-28z" fill="#655c53" stroke="#c5a885" stroke-width="3"/><path d="M${58+i*43} 169v35m-14-18h28" stroke="#b79b79"/>`)}
    <path d="M515 143l5-116h26l6 116m28 0 4-90h22l7 90" fill="#a27b61" stroke="#675449" stroke-width="3"/>
    <path d="M319 233v-63h83v63" fill="#574c43" stroke="#c4a986" stroke-width="6"/>
    <path d="M69 274h91l35 16v16H59v-16z" fill="#a37555" stroke="#52463c" stroke-width="3"/><circle cx="86" cy="307" r="12" fill="#483e36"/><circle cx="168" cy="307" r="12" fill="#483e36"/>`;
  }
  return `<svg viewBox="0 0 720 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="720" height="360" fill="#d8c9aa"/>${repeat(33,i=>`<path d="M0 ${i*7}h720" stroke="#f3e5c8" opacity="${.38-i*.008}"/>`)}${structures}${repeat(45,i=>`<path d="M${(i*37)%720} ${301+i%9*6}l32 12" stroke="#55493e" opacity=".14"/>`)}</svg>`;
}
function sceneArt(scene, size='') {
  const [folder,file,description]=scenes[scene];
  const path=encodeURIComponent(file);
  const source=`https://thumb.wikimedia.org/wikipedia/commons/thumb/${folder}/${path}/960px-${path}`;
  return `<div class="scene-art ${size}" aria-hidden="true">${architecture(scene)}${photoMode?`<img src="${source}" alt="" referrerpolicy="no-referrer" decoding="async" onerror="this.remove()" onload="this.classList.add('loaded')">`:''}</div>`;
}

import {readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
const shell=await read('src/shell.html');
const css=await read('src/game.css');
const order=['content','art','chapter','atlas','systems','assessment','storage','engine','game'];
const chapter=JSON.stringify(JSON.parse(await read('src/chapter-one.json')));
let config=null;
if(process.argv[2]){
  config=JSON.parse(await readFile(process.argv[2],'utf8'));
  for(const field of ['apiKey','authDomain','projectId','appId']){
    if(typeof config[field]!=='string'||!config[field])throw new Error('Missing Firebase field: '+field);
  }
  config=Object.fromEntries(['apiKey','authDomain','projectId','appId','messagingSenderId','storageBucket','measurementId'].filter(k=>typeof config[k]==='string').map(k=>[k,config[k]]));
}
const inlineJSON=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const parts=await Promise.all(order.map(async name=>{
  const code=await read('src/'+name+'.js');
  if(name==='chapter')return 'const chapterOne = '+chapter.replaceAll('<','\\u003c')+';\n'+code;
  if(name==='storage')return code.replace('/* FIREBASE_CONFIG */null',inlineJSON(config));
  return code;
}));
const html=shell.replace('</style>',css+'\n</style>').replace('<script>','<script>\n'+parts.join('\n')+'\n</script>\n</body>\n</html>\n');
await writeFile(new URL('../index.html',import.meta.url),html);

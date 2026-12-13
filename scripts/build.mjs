import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const source=name=>new URL('src/'+name,root);
const output=name=>new URL('public/'+name,root);

let config=null;
if(process.argv[2]){
  config=JSON.parse(await readFile(process.argv[2],'utf8'));
  for(const field of ['apiKey','authDomain','projectId','appId']){
    if(typeof config[field]!=='string'||!config[field])throw new Error('Missing Firebase field: '+field);
  }
  config=Object.fromEntries(['apiKey','authDomain','projectId','appId','messagingSenderId','storageBucket','measurementId'].filter(k=>typeof config[k]==='string').map(k=>[k,config[k]]));
}
const chapter=JSON.parse(await readFile(source('chapter-one.json'),'utf8'));
await mkdir(output('assets/'),{recursive:true});
const assets=['base.css','game.css','content.js','art.js','chapter.js','atlas.js','systems.js','assessment.js','storage.js','engine.js','game.js'];
await Promise.all([
  copyFile(new URL('index.html',root),output('index.html')),
  ...assets.map(name=>copyFile(source(name),output('assets/'+name))),
  writeFile(output('assets/chapter-one.js'),'const chapterOne = '+JSON.stringify(chapter)+';\n'),
  writeFile(output('assets/firebase-config.js'),'const firebaseConfig = '+JSON.stringify(config)+';\n')
]);

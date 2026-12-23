import {cp,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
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
const datasets = {};
for(const name of ['chapter-three','chapter-four','cards','orientation','items']){
 datasets[name]=JSON.parse(await readFile(source(name+'.json'),'utf8'));
}
await mkdir(output('assets/'),{recursive:true});
await cp(source('art'),output('assets/art'),{recursive:true});
const assets=['layout.js','classic.css','edition.css','edition.js','experience.js','practice.js','base.css','game.css','content.js','art.js','chapter.js','atlas.js','systems.js','assessment.js','storage.js','engine.js','feedback.js','learning.js','feedback.css','game.js'];
await Promise.all([
  writeFile(output('index.html'),(await readFile(new URL('index.html',root),'utf8')).replace('<base href="./public/">','')),
  ...assets.map(name=>copyFile(source(name),output('assets/'+name))),
  writeFile(output('assets/datasets.js'),'const datasets = '+JSON.stringify(datasets)+';\n'),
  writeFile(output('assets/chapter-one.js'),'const chapterOne = '+JSON.stringify(chapter)+';\n'),
  writeFile(output('assets/firebase-config.js'),'const firebaseConfig = '+JSON.stringify(config)+';\n')
]);

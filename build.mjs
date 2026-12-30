import {stripTypeScriptTypes} from 'node:module';
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync as copy} from 'node:fs';
import {createHash} from 'node:crypto';
const files=[];
mkdirSync('docs',{recursive:true});
write('docs/.nojekyll','');
function emit(f,s){write('docs/'+f,s);files.push(f)}
for(const f of ['index.html','style.css','scene.svg','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple.png']){
  copy('web/'+f,'docs/'+f);files.push(f)
}
// The two landscapes share geometry so the banner does not jump on theme changes.
const sky=Array.from({length:42},(_,i)=>'<circle fill="#fff3c8" opacity="'+(.55+(i%4)*.1)+'" r="'+(1+i%3*.65)+'" cx="'+(38+i*191%840)+'" cy="'+(10+i*71%100)+'"/>').join('');
const night=read('web/scene.svg','utf8')
  .replace('#9cdedb','#152d48').replace('#ffefbc','#36617a').replace('#ffe0a1','#437479')
  .replace(/<circle cx="488".+/,sky+'<circle cx="479" cy="74" r="60" fill="#c6eafe" opacity=".09"/><path d="M480 32a40 40 0 1 0 38 55a37 37 0 0 1-38-55" fill="#fff5d1"/>')
  .replace('fill="#fff6d8" opacity=".82"','fill="#b0cbdc" opacity=".14"')
  .replace('<path fill="#94c9b6"','<g style="filter:brightness(.55) hue-rotate(38deg)"><path fill="#94c9b6"')
  .replace('</svg>','</g><g fill="#ffdc86"><rect x="563" y="199" width="22" height="22"/><rect x="643" y="199" width="22" height="22"/></g></svg>');
emit('night.svg',night);
const names=['engine','cycles','ledger','kana','progression','cards','study','presentation','bond','goals','trail','lab','gym','drill','goal','feel','marks','parts','gymview','dexview','labview','trailview','save','app'];
const modules=[];
for(const name of names){
  const file='src/'+name+'.ts';
  const js=stripTypeScriptTypes(read(file,'utf8'),{mode:'strip'})
    .replace(/import (\w+) from '\.\.\/(.+\.json)' with \{type:'json'\};/g,
      (_,id,p)=>'const '+id+'='+JSON.stringify(JSON.parse(read(p,'utf8')))+';')
    .replaceAll(".ts';",".js';");
  emit(name+'.js',js);
  modules.push(js);
}
const hash=createHash('sha256');
for(const file of files)hash.update(read('docs/'+file));
hash.update(read('web/sw.js'));
emit('sw.js',read('web/sw.js','utf8').replace('__CACHE__','kotoba-quest-'+hash.digest('hex').slice(0,14))
  .replace('__FILES__',JSON.stringify(['./',...files.map(f=>'./'+f)])));
// Portable no-server edition. Each module has its own lexical scope.
const inline=modules.map((js,i)=>{
  const ids=[...js.matchAll(/export\s+(?:const|function|class)\s+(\w+)/g)].map(x=>x[1]);
  return 'const M_'+names[i]+'=(()=>{'+js.replace(/import\s*\{([^}]+)\}\s*from\s*'\.\/(\w+)\.js';/g,
      (_,names,key)=>'const {'+names.replace(/\s+as\s+/g,':')+'}=M_'+key+';')
    .replace(/export\s*\{tokyoDay\};/g,'').replace(/export\s+/g,'')+'\nreturn {'+ids.join(',')+'}})();';
}).join('\n');
const url=f=>'data:image/svg+xml;base64,'+read('web/'+f).toString('base64');
const page=read('web/index.html','utf8').replace(/<link rel="(manifest|apple-touch-icon)"[^>]+>/g,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('web/style.css','utf8')+'</style>')
  .replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+inline+'</script>')
  .replaceAll('night.svg','data:image/svg+xml;base64,'+Buffer.from(night).toString('base64')).replaceAll('scene.svg',url('scene.svg')).replaceAll('icon.svg',url('icon.svg'));
write('Kotoba-Quest.html',page);
const pack=process.argv.indexOf('--personal');
if(pack>=0){
  const json=JSON.parse(read(process.argv[pack+1],'utf8'));
  if(![151,251].includes(Object.keys(json).length)||Object.entries(json).some(([k,v])=>!/^dex\d{4}$/.test(k)||!/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(v)))throw Error('Invalid local pack');
  if(!page.includes('/*PERSONAL_SPRITES*/'))throw Error('Portable template missing');
  write(process.argv[pack+2],page.replace('/*PERSONAL_SPRITES*/',()=>JSON.stringify(json).slice(1,-1)));
}
console.log('Built '+files.length+' PWA resources and portable HTML');

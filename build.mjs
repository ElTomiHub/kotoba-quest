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
const names=['engine','ledger','kana','progression','study','save','app'];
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
    .replace(/export\s+/g,'')+'\nreturn {'+ids.join(',')+'}})();';
}).join('\n');
const url=f=>'data:image/svg+xml;base64,'+read('web/'+f).toString('base64');
const page=read('web/index.html','utf8').replace(/<link rel="(manifest|apple-touch-icon)"[^>]+>/g,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('web/style.css','utf8')+'</style>')
  .replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+inline+'</script>')
  .replaceAll('scene.svg',url('scene.svg')).replaceAll('icon.svg',url('icon.svg'));
write('Kotoba-Quest-v0.3.1.html',page);
console.log('Built '+files.length+' PWA resources and portable HTML');

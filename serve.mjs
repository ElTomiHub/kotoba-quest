import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
export const serve=(port=4173)=>new Promise((resolve,reject)=>{
  const server=http.createServer(async(req,res)=>{
    const name=(req.url?.split('?')[0]||'/').slice(1)||'index.html';
    if(!/^[a-z0-9.-]+$/i.test(name)){res.writeHead(404).end();return}
    try{
      const data=await readFile(new URL('./docs/'+name,import.meta.url));
      res.writeHead(200,{'Cache-Control':'no-cache','Content-Type':({
        html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',
        svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'
      })[name.split('.').at(-1)]||'application/octet-stream'});res.end(data);
    }catch{res.writeHead(404).end()}
  });server.on('error',reject);server.listen(port,'127.0.0.1',()=>resolve(server));
});
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const server=await serve(Number(process.argv[2]||4173));
  console.log('Kotoba Quest · http://127.0.0.1:'+server.address().port+'/');
}

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
const zip=promisify(gzip),root=path.resolve('dist'),cache=new Map();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.glb':'model/gltf-binary','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.pdf':'application/pdf','.mp4':'video/mp4'};
const server=http.createServer(async(req,res)=>{
 try {
  const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const stat=await fs.stat(file),etag=`"${stat.size}-${stat.mtimeMs}"`;
  const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache',ETag:etag,Vary:'Accept-Encoding'};
  if(req.headers['if-none-match']===etag){res.writeHead(304,headers).end();return;}
  let entry=cache.get(file);
  if(!entry || entry.etag!==etag){entry={etag,data:await fs.readFile(file)};cache.set(file,entry);}
  let data=entry.data;
  if(req.headers.range && file.endsWith('.mp4')) {
    const m=/bytes=(\d+)-(\d*)/.exec(req.headers.range);
    if(m){const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),data.length-1):data.length-1,chunk=data.subarray(start,end+1);res.writeHead(206,{...headers,'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':chunk.length}).end(req.method==='HEAD'?undefined:chunk);return;}
  }
  if(file.endsWith('.mp4')) headers['Accept-Ranges']='bytes';
  if(data.length>1024 && /\bgzip\b/.test(req.headers['accept-encoding']||'') && /\.(html|js|css|glb|wasm|svg)$/.test(file)) {
    entry.gzip??=zip(entry.data);
    data=await entry.gzip;headers['Content-Encoding']='gzip';
  }
  headers['Content-Length']=data.length;
  res.writeHead(200,headers).end(req.method==='HEAD'?undefined:data);
 }catch(error){res.writeHead(error.code==='ENOENT'?404:500).end('Not found');}
});
server.listen(4173,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4173'));

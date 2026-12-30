import {join} from 'node:path';
import {pageFor,site,root} from './browser.mjs';
import data from './profile.cjs';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream';
import {once} from 'node:events';
// Serve large GLBs as byte streams. Converting an entire 100 MiB GLB to
// one DevTools protocol response exceeds the message limit on some browsers.
export async function streamedStudio(b,source){
 const files=new Map(Object.keys(data.credits).map(id=>['/model-'+id+'.glb',join(source,(process.env.INPUT_PREFIX||'')+id+'.glb')]));
 for(const name of ['js-data.js','js-flock.js'])files.set('/'+name,join(site,name));
 if(process.env.PBR_ONLY)files.set('/js-flock.js',join(root,'.qa','viewer-pbr.js'));
 const server=createServer((req,res)=>{
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.end('<!doctype html><body style="background:#264556;margin:0"><canvas></canvas>');
  }
  const filename=files.get(req.url);
  if(!filename){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',filename.endsWith('.js')?'text/javascript':'model/gltf-binary');
  pipeline(createReadStream(filename),res,err=>{if(err&&err.code!=='ERR_STREAM_PREMATURE_CLOSE')console.error(err.message)});
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');server.unref();
 const addr='http://127.0.0.1:'+server.address().port+'/';
 const p=await pageFor(b);
 await p.goto(addr);
 for(const name of ['js-data.js','js-flock.js'])await p.addScriptTag({url:addr+name});
 await p.evaluate(()=>{window.studio=Flock.makeStage(document.querySelector('canvas'),{preserve:true})});
 p.once("close",()=>{server.close();server.closeAllConnections()});
 return p;
}

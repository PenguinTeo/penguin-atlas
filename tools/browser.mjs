import {chromium} from 'playwright';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const site=join(root,'atlas');
export const local='http://atlas.test/';
export async function openBrowser(){
 const options={headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-extensions','--no-first-run']};
 if(process.env.CHROME_PATH)options.executablePath=process.env.CHROME_PATH;
 else if(!existsSync(chromium.executablePath()))options.channel='chrome';
 return chromium.launch(options);
}
// Keep tests deterministic. All atlas files, including GLBs, are served
// from the release directory. No analytics, CDN or online API is needed.
export async function pageFor(browser,options={}){
 const {width=1300,height=920,touch=false,base=site,...opts}=options;
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,
   isMobile:touch,hasTouch:touch,reducedMotion:'reduce',...opts});
 p.setDefaultTimeout(16000);
 p.on('pageerror',e=>console.error('Page error:',e.message));
 await p.route(local+'**',async r=>{
   const url=new URL(r.request().url());
   const name=basename(url.pathname)||'index.html';
   if(name==='render.html')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><body style="background:#264556;margin:0"><canvas></canvas>'});
   const file=join(base,name);
   if(!existsSync(file))return r.fulfill({status:404,body:'Not found'});
   await r.fulfill({path:file}).catch(()=>{});
 });
 return p;
}
export async function studio(browser,options={}){
 const p=await pageFor(browser,options);
 await p.goto(local+'render.html');
 await p.addScriptTag({url:local+'js-data.js'});
 await p.addScriptTag({url:local+'js-flock.js'});
 await p.evaluate(()=>{
   window.studio=Flock.makeStage(document.querySelector('canvas'),{preserve:true});
 });
 return p;
}
export async function use(p,id){
 return p.evaluate(async id=>{
  const frame=await window.studio.use(id);
  return {...frame,hero:Flock.defaultYaw(id),side:Flock.sideYaw(id)};
 },id);
}
export async function render(p,width,height,params={}){
 const data=await p.evaluate(([w,h,params])=>{
  const s=window.studio;
  if(s.canvas.width!==w||s.canvas.height!==h)s.resize(w,h);
  s.draw(params);
  return s.canvas.toDataURL('image/png').split(',')[1];
 },[width,height,params]);
 return Buffer.from(data,'base64');
}

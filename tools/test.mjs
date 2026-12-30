// End-to-end tests. TEST_URL can also point at a local single-file release.
// Run without network in offline mode. Redirected test URLs never hit DNS.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
import {pageFor,local,root,openBrowser,site} from './browser.mjs';
import data from './profile.cjs';
import {audit,sha} from './audit.mjs';
const source=process.env.TEST_URL;
const url=source&&!/^https?:|file:/.test(source)?pathToFileURL(resolve(source)).href:source||local;
const dir=resolve(process.env.TEST_DIR||join(root,'.qa','test'));
const offline=url.startsWith('file:');
const folder=join(dir,'downloaded');
await mkdir(folder,{recursive:true});
const claims=['appearance','metrics','scale','ecology','status','notes','model','taxonomy'];
const args=process.argv.slice(2);
const species=data.Atlas.species.filter(b=>!args.length||args.includes(b.slug));
assert(species.length);
const browser=await openBrowser();
const summary={offline,profiles:{},assets:{},downloads:{},errors:[]};
const flush=()=>writeFile(join(dir,'result.json'),JSON.stringify(summary,null,2));
const at=(p,action)=>p.locator('[data-do="'+action+'"]').first();
const act=(p,action)=>at(p,action).click();
const model=(p,key)=>p.locator('#stage [data-do="model:'+key+'"]').first();
const select=(p,key)=>model(p,key).click();
const visible=(p,q)=>p.locator(q).first().waitFor({state:'visible'});
const raf=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
async function press(p,k,val=true){
 assert.equal(await model(p,k).getAttribute('aria-pressed'),String(val),p.url()+' '+k);
}
async function narrow(p){
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(overflow<=1,p.url()+' exceeds viewport by '+overflow+'px');
}
async function load(p,path){
 if(p.url()==='about:blank')await p.goto(url+(path?'#'+path:''),{waitUntil:'load',timeout:60000});
 else await p.evaluate(path=>{location.hash=path},path);
 const page=path.split('/')[0]||'studio';
 await p.waitForFunction(page=>document.body.dataset.page===page,page);
 if(path.startsWith('model/')){
  const id=path.split('/')[1];
  await p.waitForFunction(id=>document.querySelector('.bib-link')?.getAttribute('href')==='#sources/'+id&&
      document.querySelector('#render')?.getAttribute('aria-busy')==='false',id);
 }
 if(path.startsWith('sources/'))await p.waitForFunction(id=>document.querySelector('#cite-id')?.value===id,path.split('/')[1]);
 await raf(p);
}
async function page({width=1366,height=900,touch=false,en=false,noGL=false,fail=false}={}){
 const p=await pageFor(browser,{width,height,touch,acceptDownloads:true});
 p.setDefaultTimeout(Number(process.env.TEST_TIMEOUT)||20000);
 if(offline)await p.context().setOffline(true);
 p.on('pageerror',e=>summary.errors.push([p.url(),String(e)]));
 p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|SHADER ERROR|VALIDATE_STATUS/i.test(m.text()))summary.errors.push([p.url(),m.text().slice(0,360)])});
 p.on('requestfailed',r=>{
  if(r.failure()?.errorText?.includes('ABORTED')||fail||r.url().startsWith('blob:'))return;
  summary.errors.push([p.url(),r.url().slice(0,145),r.failure()?.errorText]);
 });
 p.on('response',r=>{if(r.status()>=400&&!fail)summary.errors.push([p.url(),r.url(),r.status()])});
 await p.addInitScript(({en,noGL})=>{
   if(en)localStorage.setItem('southern-penguins-v1','{"lang":"en"}');
   if(noGL){
     const orig=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(t,...args){
       return /^webgl/.test(t)?null:orig.call(this,t,...args);
     };
   }
 },{en,noGL});
 if(fail&&!offline)await p.route('**/model-king.glb',r=>r.fulfill({contentType:'model/gltf-binary',body:Buffer.alloc(128)}));
 return p;
}
async function photo(p,b,n){
 const ref=b.pics[n];
 await p.locator('.match-panel img').evaluate(img=>img.decode());
 const c=await p.locator('.match-panel .credit a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
 assert.deepEqual(c,[ref.url,ref.licenseUrl]);
 assert.equal(await p.locator('.match-still').getAttribute('href'),'#photo/'+b.slug+'/'+(n+1));
}
async function verifyLinks(p,b){
 const ref=data.FieldEvidence.forBird(b);
 const rows=await p.locator('main .evidence-row').evaluateAll(items=>items.map(n=>[n.dataset.claim,[...n.querySelectorAll('a')].map(a=>a.getAttribute('href')),n.innerText]));
 assert.deepEqual(rows.map(r=>r[0]),claims,b.slug);
 for(const [kind,urls,body] of rows){
   assert(!body.includes('undefined')&&!body.includes('[object Object]'),b.slug+' '+kind);
   assert(urls.length&&urls.every(x=>x.startsWith('https://')),b.slug+' '+kind);
   if(kind==='status'){assert(urls.includes(ref.doi));assert(body.includes(b.status)&&body.includes(String(b.assessment)))}
   if(kind==='model')for(const src of [ref.reference,...data.credits[b.slug].plumageReferences])assert(urls.includes(src),b.slug+' model reference');
   if(kind==='scale')assert(urls.includes(ref.heightSource));
   if(kind==='notes'&&ref.paperDoi)assert(urls.includes(ref.paperDoi));
   if(kind==='taxonomy')assert(body.includes(b.scientific));
 }
 const urls=await p.locator('main .source-photo .credit a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
 assert.deepEqual(urls,Array.from(b.pics,x=>[x.url,x.licenseUrl]).flat());
 assert.equal(await p.locator('#cite-id option').count(),19);
 await narrow(p);
 return rows.length;
}
async function save(p,action,target){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:45000}),act(p,action)]);
 assert.equal(await d.failure(),null);
 await d.saveAs(target);
 return d.suggestedFilename();
}
async function bird(p,b,settings){
 const id=b.slug;
 const {en,noGL,full,touch}=settings;
 const result={};
 await load(p,'model/'+id);
 const mode=await p.locator('#stage').getAttribute('data-mode');
 assert.equal(mode,noGL?'turntable':'webgl',id);
 result.mode=mode;
 assert((await p.title()).includes(en?b.en:b.name),'title '+await p.title());
 await narrow(p);
 if(noGL){
   await p.waitForFunction(()=>!!document.querySelector('#render .model-strip')?.style.backgroundImage);
   assert(await model(p,'spread').isHidden());
   assert(await model(p,'above').isHidden());
   const first=await p.locator('.model-strip').evaluate(n=>n.style.backgroundPosition);
   await select(p,'back');await raf(p);
   const second=await p.locator('.model-strip').evaluate(n=>n.style.backgroundPosition);
   assert.notEqual(first,second,id+' strip');
   await select(p,'head');await press(p,'head');await select(p,'portrait');await press(p,'portrait');
   await select(p,'natural');await press(p,'natural');
   return result;
 }
 await visible(p,'#render canvas');
 const size=await p.locator('#render canvas').evaluate(n=>[n.width,n.height]);
 assert(size[0]>100&&size[1]>100);
 const views=full?['front','side','back','above','portrait','natural','head']:['head'];
 for(const v of views){
   await select(p,v);await press(p,v);await raf(p);
   if(v==='portrait')await p.locator('.study-bird img').first().evaluate(img=>img.decode());
 }
 result.views=views;
 await select(p,'match');await press(p,'match');await photo(p,b,0);
 await select(p,'otherPhoto');await photo(p,b,1);await narrow(p);
 await select(p,'match');await press(p,'match',false);
 result.photos=2;
 await select(p,'spread');await press(p,'spread');await raf(p);
 await select(p,'spread');await press(p,'spread',false);
 result.flippers=true;
 if(full){
   await select(p,'scale');await press(p,'scale');await raf(p);
   await select(p,'scale');await press(p,'scale',false);
   await select(p,'spin');await press(p,'spin');await raf(p);
   await select(p,'spin');await press(p,'spin',false);
   await act(p,'expand');await visible(p,'#stage.expanded');await p.keyboard.press('Escape');
   assert.equal(await p.locator('#stage.expanded').count(),0);
   await select(p,'plus');await select(p,'pan');await press(p,'pan');
   await select(p,'reset');await press(p,'pan',false);await press(p,'natural');
   await p.locator('#render').press('ArrowLeft');await p.locator('#render').press('0');
 }
 if(touch)await model(p,'scale').tap().then(()=>model(p,'scale').tap());
 const links=full?['appearance','metrics','ecology','status','notes','model']:['status'];
 for(const claim of links){
   await act(p,'evidence:'+id+':'+claim);
   await visible(p,'#modal[open] .citations');
   assert.equal(await p.locator('#modal .evidence-row').first().getAttribute('data-claim'),claim);
   await p.keyboard.press('Escape');await p.locator('#modal').waitFor({state:'hidden'});
 }
 await p.locator('.bib-link').click();
 await visible(p,'main .species-bib');
 result.claims=await verifyLinks(p,b);
 if(full){
   await load(p,'materials/'+id);
   const file=join(folder,id+'.glb');
   const name=await save(p,'export-model:'+id,file);assert.equal(name,id+'.glb');
   summary.downloads[id]=await audit(file,id,'download');
 }
 return result;
}
async function explore(p,mode){
 const routes=['home','wall/3d','studio','studio/all','studio/head','photos','photo/king/1','photo/king/2','art','habitats','walk/ice','compare','quiz','journal','booth','sources'];
 for(const route of routes){
   await load(p,route);await narrow(p);
   const page=await p.locator('#main').innerHTML();
   assert(page.length>260,route+' empty');
   if(route==='sources')assert.equal(await p.locator('.species-references a').count(),19);
   if(route==='wall/3d'&&mode==='desktop'){
     const chart=join(dir,'heights.png');
     await save(p,'save-height',chart);
     const meta=await sharp(chart).metadata();
     assert.deepEqual([meta.width,meta.height],[3840,2160]);
     summary.png=[meta.width,meta.height,sha(await readFile(chart))];
   }
 }
 await load(p,'model/king');
 await select(p,'scale');await load(p,'model/little');await press(p,'scale');
 await select(p,'scale');
 // Rapid species changes while the preceding GLBs are still decoding.
 for(const id of ['african','king','emperor','chinstrap','yellow-eyed','little']) {
   await p.evaluate(id=>{location.hash='model/'+id},id);
   await p.waitForFunction(id=>document.querySelector('.bib-link')?.getAttribute('href')==='#sources/'+id,id);
 }
 await visible(p,'#stage[data-mode="webgl"]');
 await visible(p,'#render.ready canvas');
 assert.equal(await p.locator('#render canvas').count(),1);
 await press(p,'natural');
 summary.profiles[mode].routes=routes;
}
async function profiles(name,settings){
 const p=await page(settings);
 const list=summary.profiles[name]={birds:{}};
 const start=Date.now();
 let current='';
 try{
   if(name==='desktop'){
     await load(p,'');
     if(offline)assert.equal(new URL(p.url()).hash,'#studio');
     list.launchMs=Date.now()-start;
   }
   for(const b of species){
     current=b.slug;
     list.birds[b.slug]=await bird(p,b,settings);
     await flush();
     console.log('ok',name,b.slug);
   }
   if(!settings.noGL&&!process.env.SKIP_ROUTES){current='routes';await explore(p,name)}
   list.elapsedMs=Date.now()-start;
 }catch(e){
   console.log('failed',name,current,p.url());
   const failure=join(dir,'failed-'+name+'-'+current+'.jpg');
   await p.screenshot({path:failure,type:'jpeg',quality:91,timeout:5000}).catch(()=>{});
   throw e;
 }finally{await p.close()}
}
try{
 const run=(process.env.PROFILES||'desktop,mobile,small,fallback,failure').split(',');
 for(const b of species)summary.assets[b.slug]=await audit(join(site,'model-'+b.slug+'.glb'),b.slug);
 if(run.includes('desktop'))await profiles('desktop',{width:1440,height:935,full:true});
 if(run.includes('mobile'))await profiles('mobile',{width:390,height:844,touch:true});
 if(run.includes('small'))await profiles('small',{width:320,height:693,en:true,touch:true});
 if(run.includes('fallback'))await profiles('fallback',{width:375,height:812,noGL:true,touch:true});
 if(run.includes('failure')&&!offline){
   const p=await page({fail:true});
   await load(p,'model/king');await visible(p,'#stage[data-mode="turntable"]');
   await p.waitForFunction(()=>!!document.querySelector('.model-strip')?.style.backgroundImage);
   await load(p,'model/emperor');await visible(p,'#stage[data-mode="webgl"]');
   await p.evaluate(()=>document.querySelector('#render canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
   await visible(p,'#stage[data-mode="turntable"]');
   await p.close();summary.recovery={badFile:true,contextLoss:true};
 }
 assert.deepEqual(summary.errors,[]);
 summary.passed=true;
 console.log('verified',species.length,'species,',Object.keys(summary.profiles).join(', '));
}catch(e){
 summary.passed=false;summary.failure=String(e).slice(0,500);throw e;
}finally{
 await flush();await browser.close();
}

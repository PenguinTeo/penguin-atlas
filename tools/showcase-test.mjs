// Exercise the exhibition, both contact sheets, real downloads and keyboard
// routes in a browser. TEST_URL accepts a directory URL or the offline file.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import sharp from 'sharp';
import {pageFor,root,site,openBrowser,local} from './browser.mjs';
import {sha} from './audit.mjs';
import data from './profile.cjs';
const target=process.env.TEST_URL||local;
const address=/^https?:|^file:/.test(target)?target:pathToFileURL(resolve(target)).href;
const offline=address.startsWith('file:');
const out=resolve(process.env.TEST_DIR||join(root,'.qa','showcase'));
await mkdir(out,{recursive:true});
const browser=await openBrowser();
const layout=JSON.parse(await readFile(join(root,'model/group.json'),'utf8'));
const errors=[],checks={};
const inventory=data.Atlas.species;
const two=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(1)))));
const wait=p=>p.waitForSelector('.ex-animal[data-mode=webgl][aria-busy=false]');
const nav=async(p,id)=>{
 await p.evaluate(path=>location.hash=path,id);
 await p.waitForFunction(path=>document.body.dataset.page===path.split('/')[0],id);
 await two(p);
};
async function make(w,h,mode,en=false){
 const p=await pageFor(browser,{width:w,height:h,touch:w<970,reducedMotion:mode,acceptDownloads:true});
 p.setDefaultTimeout(45000);
 if(offline)await p.context().setOffline(true);
 if(en)await p.addInitScript(()=>localStorage.setItem('southern-penguins-v1','{"lang":"en"}'));
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(/shader error|static landscape|validate_status|uncaught|failed to decode downloaded font/i.test(m.text()))errors.push(m.text().slice(0,165))});
 return p;
}
async function narrow(p){
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(overflow<=1,p.url()+' overflows '+overflow);
}
async function save(p,where,name){
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator(where).first().click()]);
 const path=join(out,name);
 await dl.saveAs(path);
 const meta=await sharp(path).metadata();
 return [meta.width,meta.height,sha(await readFile(path))];
}
async function faces(p,square){
 const form=square?'square':'wide',suffix=square?'square':'selfie';
 await nav(p,'home');
 const img=p.locator('.reunion .group-photo>img').first();
 await img.evaluate(async n=>{await n.decode();await document.fonts.ready});
 assert.equal(await img.getAttribute('data-file'),'reunion/'+suffix+'.webp');
 await narrow(p);
 const sheet=layout[form];
 const ids=await img.evaluate((im,o)=>{
   const r=im.getBoundingClientRect();
   return o.scene.map(([id,x,y])=>{
     const point=document.elementFromPoint(r.x+x/o.width*r.width,r.y+y/o.height*r.height);
     const a=point?.closest('.flock-spot');
     return a?.getAttribute('href')||point?.className||null;
   });
 },sheet);
 assert.deepEqual(ids,sheet.scene.map(([id])=>'#photo/'+id),'eye map '+form);
 const base=await save(p,'.group-tools [download]',form+'.webp');
 assert.equal(base[2],sha(await readFile(join(site,'reunion-'+suffix+'.webp'))));
 await p.locator('[data-do="scene-names"]').click();
 await p.waitForSelector('.group-frame.names-on');
 await two(p);
 assert.equal(await p.locator('.group-frame.names-on .flock-spot').count(),19);
 await p.screenshot({path:join(out,form+'-labels.jpg'),quality:93});
 await p.locator('[data-do="scene-names"]').click();
 await p.locator('button.wing-print').click();
 await p.waitForSelector('.print-foot a[href]');
 const card=await save(p,'.print-foot a[href]',form+'-card.png');
 assert.deepEqual(card.slice(0,2),[base[0]+100,base[1]+246]);
 await p.click('[data-lens="plain"]');
 const plain=await save(p,'.print-foot a[href]',form+'-plain.png');
 assert.deepEqual(plain.slice(0,2),base.slice(0,2));
 await p.keyboard.press('Escape');
 if(square){
   await p.click('.group-guide .see-width');
   await img.evaluate(el=>el.decode());
   assert.equal(await img.getAttribute('data-file'),'reunion/selfie.webp');
   await p.click('.group-guide .see-width');
   await img.evaluate(el=>el.decode());
   assert.equal(await img.getAttribute('data-file'),'reunion/square.webp');
 }
 await p.click('.flock-spot[data-bird="little"]');
 await p.waitForSelector('body[data-page=photo]');
 assert(new URL(p.url()).hash==='#photo/little');
 checks[form]={hotspots:ids.length,base,card:card.slice(0,2),plain:plain.slice(0,2)};
 console.log('Verified cover',form,ids.length);
}
async function motion(p){
 await p.goto(address,{timeout:105000});
 await wait(p);await p.waitForSelector('.polar-sky.has-motion');
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(800);
 const loaded=await p.evaluate(()=>Array.from(document.fonts).filter(x=>x.status==='loaded').map(x=>x.family));
 assert(loaded.includes('Atlas SC')&&loaded.includes('Jakarta'),loaded.join(','));
 const snap=async()=>sha(await p.screenshot());
 const a=await snap();await p.waitForTimeout(560);
 const b=await snap();assert.notEqual(a,b);
 await p.click('.hold');
 await p.waitForSelector('.exhibit.calm');await p.waitForTimeout(370);
 const c=await snap();await p.waitForTimeout(340);
 assert.equal(c,await snap(),'pause did not stop the scene');
 await p.click('.day-change');
 await p.waitForSelector('.exhibit.snowing');
 await two(p);assert.notEqual(c,await snap());
 await p.click('.day-change');
 const canvas=p.locator('.ex-animal canvas');
 const r=await canvas.boundingBox();
 const before=await snap();
 await p.mouse.move(r.x+r.width*.53,r.y+r.height*.48);
 await p.mouse.down();await p.mouse.move(r.x+r.width*.75,r.y+r.height*.52,{steps:6});await p.mouse.up();
 await two(p);assert.notEqual(before,await snap());
 await p.click('.ex-reset');await p.keyboard.press('ArrowLeft');await wait(p);
 assert.equal(await p.locator('.ex-enter').getAttribute('href'),'#model/eastern-rockhopper');
 await p.click('.ex-next');await wait(p);
 assert.equal(await p.locator('.ex-enter').getAttribute('href'),'#model/emperor');
 await p.click('.ex-prev');await wait(p);
 await p.click('.ex-numbers button');
 await p.waitForSelector('#modal[open] [data-claim=scale]');await p.keyboard.press('Escape');
 checks.motion={loaded,animated:true,pause:true,snow:true,drag:true,arrows:true};
 console.log('Verified typography, animation, pause, weather, rotation, arrows and sources');
}
async function specimens(p,key){
 if(p.url()==='about:blank')await p.goto(address+'#studio',{timeout:105000});
 await wait(p);
 await p.evaluate(()=>document.fonts.ready);
 const saved=[];
 for(const {slug:id} of inventory){
   await p.locator('.ex-scroll button[data-id="'+id+'"]').click();
   await wait(p);await two(p);await narrow(p);
   assert.equal(await p.locator('.ex-enter').getAttribute('href'),'#model/'+id);
   assert.equal(await p.locator('.ex-credit').getAttribute('href'),'#sources/'+id);
   assert.equal(await p.locator('.ex-scroll button[aria-pressed=true]').getAttribute('data-id'),id);
   const boxes=await p.evaluate(()=>{
     const e=s=>document.querySelector(s).getBoundingClientRect();
     return [e('.ex-links').right,e('.ex-tools').left,e('.ex-hero').bottom,e('.ex-shelf').bottom,innerHeight,e('.ex-hero .climate').left,e('.ex-kicker').right];
   });
   assert(boxes[0]<boxes[1]&&boxes[2]<boxes[4]&&boxes[3]<=boxes[4]+1,key+' '+id+' '+boxes);
   if(key==='phone')await p.locator('.ex-wing').tap();else await p.click('.ex-wing');
   await two(p);
   assert.equal(await p.locator('.ex-wing').getAttribute('aria-pressed'),'true');
   if(process.env.SHEETS)await p.screenshot({path:join(out,key+'-'+id+'.jpg'),quality:86});
   saved.push(id);
 }
 checks[key]=saved;
 await p.locator('.ex-enter').click();
 await p.waitForSelector('#stage[data-mode=webgl]');
 assert(new URL(p.url()).hash==='#model/eastern-rockhopper');
 await nav(p,'studio');await wait(p);
 await p.click('.ex-mode a[href="#studio/head"]');
 await p.waitForSelector('.studio-day #cards');
 assert.equal(await p.locator('#cards .head-study').count(),19);
 console.log('Verified exhibit',key,saved.length);
}
try{
 const p=await make(1440,928,'no-preference');
 await motion(p);await specimens(p,'desktop');await faces(p,false);await p.close();
 const phone=await make(390,844,'reduce');
 await specimens(phone,'phone');await faces(phone,true);await phone.close();
 const narrowPhone=await make(320,693,'reduce',true);
 await specimens(narrowPhone,'english');await nav(narrowPhone,'home');
 await narrowPhone.click('[data-do=scene-names]');
 await narrowPhone.waitForSelector('.group-frame.square.names-on');
 await narrow(narrowPhone);await narrowPhone.close();
 const side=await make(844,390,'reduce');
 await side.goto(address+'#studio/northern-rockhopper',{timeout:110000});await wait(side);await narrow(side);
 assert(await side.locator('.ex-shelf').evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight+1));
 await side.screenshot({path:join(out,'landscape.jpg'),quality:91});
 await side.evaluate(()=>document.querySelector('.ex-animal canvas').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
 await side.waitForSelector('.ex-animal[data-mode=turntable][aria-busy=false] .ex-orbit');
 await side.click('.ex-next');await side.waitForSelector('.ex-animal[data-mode=turntable][aria-busy=false] .ex-orbit');
 await side.close();checks.landscape=true;
 assert.deepEqual(errors,[]);checks.passed=true;console.log('Exhibit and photo booth passed');
}finally{
 await writeFile(join(out,'exhibit.json'),JSON.stringify({offline,checks,errors},null,2));
 await browser.close();
}

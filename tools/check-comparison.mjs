// Verify the optional, stand-alone side-by-side comparison on a disconnected browser.
import {resolve,join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {openBrowser,root,pageFor} from './browser.mjs';
import data from './profile.cjs';
const out=resolve(process.env.TEST_DIR||join(root,'.qa','comparison'));
const source=pathToFileURL(resolve(process.argv[2]||join(root,'.qa','逐种对照与出处.html'))).href;
const browser=await openBrowser();
const errors=[];
await mkdir(out,{recursive:true});
async function view(w,h) {
 const p=await pageFor(browser,{width:w,height:h,touch:w<700});
 p.setDefaultTimeout(30000);
 await p.context().setOffline(true);
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(source,{timeout:90000});
 await p.evaluate(()=>document.fonts.ready);
 return p;
}
async function check(p,id,pose,caption){
 await p.waitForFunction(({id,pose})=>document.querySelector('#go').getAttribute('href')==='企鹅图鉴.html#model/'+id+(pose==='natural'?'':'/'+pose),{id,pose});
 await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('#old,#after,#ref,#strip img'),el=>el.decode())));
 assert.equal(await p.locator('#name').textContent(),caption);
 assert.equal(await p.locator('#strip [aria-pressed=true]').getAttribute('data-pose'),pose);
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(over<=1,id+' overflow '+over);
}
const capture=(p,id)=>p.screenshot({path:join(out,id+'.jpg'),quality:95});
try{
 const p=await view(1440,970);
 await check(p,'emperor','head','帝企鹅');
 await capture(p,'wide');
 const birds=data.Atlas.species;
 assert.equal(await p.locator('#birds button').count(),birds.length);
 for(const [i,b] of birds.entries()){
   await p.locator('#birds button').nth(i).click();
   await check(p,b.slug,'head',b.name);
   for(const n of [0,1,2]){
    await p.locator('[data-photo="'+n+'"]').click();
    await p.locator('#ref').evaluate(el=>el.decode());
    assert.deepEqual(await p.locator('#byline a').evaluateAll(els=>els.map(el=>el.getAttribute('href'))),
      n===2?[data.credits[b.slug].modelReference]:[b.pics[n].url,b.pics[n].licenseUrl]);
   }
   await p.locator('[data-photo="0"]').click();
   const links=await p.locator('.reading a').evaluateAll(els=>els.map(el=>el.getAttribute('href')));
   const e=data.FieldEvidence.forBird(b);
   for(const url of [e.doi,e.heightSource,e.reference,e.metrics[0],e.appearance[0],e.notes[0]])assert(links.includes(url),b.slug+' '+url);
   const count=await p.evaluate(async()=>{
    const ids=Array.from(document.querySelectorAll('#strip button'),b=>b.dataset.pose);
    for(const pose of ids){
     const imgs=['smooth','original','web','physical','master'].map(kind=>{
       const im=new Image();im.src=imageFor(db[index],kind+'-'+pose);return im;
     });
     await Promise.all(imgs.map(im=>im.decode()));
     if(!imgs.every(im=>im.naturalWidth>250))throw Error('Low resolution');
     if(imgs[0].src===imgs[2].src)throw Error('Repeated photo');
    }
    return ids.length;
   });
   assert.equal(count,8);
   if(b.slug==='little'){
     const first=await p.locator('#old').getAttribute('src');
     await p.selectOption('#start','original');
     assert.notEqual(first,await p.locator('#old').getAttribute('src'));
     for(const pose of ['natural','front','back','side','far','above','spread','head']){
       await p.locator('[data-pose="'+pose+'"]').click();
       await check(p,b.slug,pose,b.name);
       for(const val of ['master','physical','web']){
         await p.selectOption('#edition',val);
         await p.locator('#after').evaluate(el=>el.decode());
         assert.equal(await p.evaluate(v=>document.getElementById('after').src===imageFor(db[index],v+'-'+angle),val),true);
       }
     }
     await p.selectOption('#start','smooth');
   }
   await p.click('#wipe');
   await p.locator('#layer[open] img').evaluateAll(els=>Promise.all(els.map(el=>el.decode())));
   assert.equal(await p.locator('.slider input').inputValue(),'50');
   await p.keyboard.press('ArrowRight');
   assert.equal(await p.locator('.slider input').inputValue(),'51');
   if(!i)await capture(p,'wipe');
   await p.keyboard.press('Escape');
   await p.click('[data-enlarge="ref"]');await p.locator('#big').evaluate(el=>el.decode());
   await p.keyboard.press('Escape');
   console.log('Verified',b.slug);
 }
 await p.close();
 for(const w of [320,390,768,1090]){
  const q=await view(w,w<700?844:960);
  await check(q,'emperor','head','帝企鹅');
  if(w<1050)await q.selectOption('#mobileBird','galapagos');
  else await q.locator('#birds button').nth(birds.findIndex(b=>b.slug==='galapagos')).click();
  await check(q,'galapagos','head','加拉帕戈斯企鹅');
  await capture(q,'narrow'+w);
  await q.click('#wipe');await q.waitForSelector('#layer[open]');
  await q.locator('#layer button').click();
  await q.selectOption('#edition','physical');
  await q.locator('#after').evaluate(el=>el.decode());
  await q.close();
 }
 assert.deepEqual(errors,[]);
 console.log('All 760 model images, 38 photos, 19 original illustrations and 19 comparisons passed');
}finally{await browser.close()}

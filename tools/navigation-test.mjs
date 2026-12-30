// Exercise the real links on narrow, split-view and full desktop widths.
import {resolve,join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {openBrowser,pageFor,root,local} from './browser.mjs';
const target=process.env.TEST_URL||local;
const address=/^https?:|^file:/.test(target)?target:pathToFileURL(resolve(target)).href;
const out=resolve(process.env.TEST_DIR||join(root,'.qa','nav'));
const sections='home booth photos habitats studio art compare quiz journal'.split(' ');
const sizes=[[320,568],[360,694],[390,844],[430,870],[474,822],[530,746],[568,320],[600,800],[650,850],[660,817],[661,817],[700,897],[740,957],[741,884],[768,920],[844,390],[860,854],[970,712],[1024,810],[1070,882],[1139,790],[1140,813],[1190,836],[1250,862],[1440,910],[1920,1080]];
const report={sizes:[],switches:[],errors:[]};
await mkdir(out,{recursive:true});
const browser=await openBrowser();
const settle=p=>p.evaluate(async()=>{
 await document.fonts.ready;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))));
});
async function check(p,section='studio',center=true){
 await settle(p);
 const s=await p.evaluate(()=>{
   const root=document.querySelector('#mast'),rail=root.querySelector('.navlinks');
   const frame=rail.getBoundingClientRect(),tabs=Array.from(rail.querySelectorAll('a'));
   const bounds=tabs.map(n=>n.getBoundingClientRect());
   const active=rail.querySelector('a[aria-current="page"]'),box=active?.getBoundingClientRect();
   const hit=box&&document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.closest('a')===active;
   const count=bounds.filter(b=>b.left>=frame.left-1&&b.right<=frame.right+1&&b.width>12).length;
   return {height:frame.height,top:root.getBoundingClientRect().top,overflow:document.documentElement.scrollWidth-innerWidth,
     tabs:tabs.map(a=>a.getAttribute('href').slice(1)),count,hash:active?.getAttribute('href'),hit,
     size:Math.min(...tabs.map(n=>parseFloat(getComputedStyle(n).fontSize))),
     activeIn:!!box&&box.left>=frame.left-1&&box.right<=frame.right+1,
     clipped:tabs.filter(t=>t.scrollWidth>t.clientWidth+1).length,
     shelf:Math.round(document.querySelector('.ex-shelf')?.getBoundingClientRect().bottom||0)-innerHeight};
 });
 const {width,height}=p.viewportSize();
 const desc=width+'x'+height+' '+section+' '+JSON.stringify(s);
 assert.deepEqual(s.tabs,sections,desc);
 assert(s.height>=32&&Math.abs(s.top)<1.1&&s.overflow<=1&&s.size>=12.9,desc);
 assert.equal(s.hash,'#'+section);
 if(center)assert(s.hit&&s.activeIn,desc);
 assert(s.count>=(width>660?9:width>=395?5:3)&&!s.clipped,desc);
 if(section==='studio')assert(s.shelf<=1,desc);
 return s.count;
}
try{
 for(const lang of ['zh','en']){
  const p=await pageFor(browser,{width:960,height:760,touch:true});
  p.setDefaultTimeout(Number(process.env.TEST_TIMEOUT)||40000);
  if(address.startsWith('file:'))await p.context().setOffline(true);
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.addInitScript(l=>localStorage.setItem('southern-penguins-v1',JSON.stringify({lang:l})),lang);
  await p.goto(address+'#studio',{timeout:120000});
  await p.waitForSelector('.navlinks a[aria-current]');
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const count=await check(p);
    report.sizes.push([lang,width,height,count]);
    if([320,390,650,844,1024,1440].includes(width))await p.screenshot({path:join(out,lang+'-'+width+'.jpg'),quality:93});
  }
  for(const [width,height] of [[390,844],[962,812],[1440,900]]){
    await p.setViewportSize({width,height});await settle(p);
    const tabs=p.locator('.navlinks');
    if(width===390){
      for(const step of ['next','prev']){
        const button=p.locator('.section-'+step);
        let hops=0;
        while(await button.isEnabled()){
          const before=await tabs.evaluate(n=>n.scrollLeft);
          await button.tap();await settle(p);
          const after=await tabs.evaluate(n=>n.scrollLeft);
          assert(step==='next'?after>before:after<before);
          assert(++hops<=4);
        }
        assert(hops>0);
      }
      assert(await tabs.evaluate(n=>n.scrollLeft<1));
      await p.locator('.navlinks a').first().focus();await p.keyboard.press('End');await settle(p);
      assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#journal');
      await p.keyboard.press('ArrowRight');await settle(p);
      assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#home');
    }
    for(const id of sections){
     const item=p.locator('.navlinks a[href="#'+id+'"]');
     await item.click();
     await p.waitForFunction(id=>document.body.dataset.page===id,id);
     await check(p,id);
     report.switches.push([lang,width,id]);
     if(id==='photos'){
       await p.evaluate(()=>scrollTo({top:650,behavior:'instant'}));
       await check(p,id);
       assert(await p.evaluate(()=>scrollY>80));
     }
    }
    await p.locator('.navlinks a[href="#studio"]').click();
    await p.waitForSelector('.exhibit');await check(p);
  }
  await p.click('#mast [data-do=language]');
  await p.locator('[data-do="lang:'+(lang==='en'?'zh':'en')+'"]').click();await check(p);
  assert.equal(await p.locator('html').getAttribute('lang'),lang==='en'?'zh-CN':'en');
  console.log('Passed',lang,sizes.length,'layouts, 27 section changes');
  await p.close();
 }
 assert.deepEqual(report.errors,[]);
 report.passed=true;
}finally{
 await writeFile(join(out,'nav.json'),JSON.stringify(report,null,2));
 await browser.close();
}

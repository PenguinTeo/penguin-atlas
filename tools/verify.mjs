// Cross-check site, standalone build and both GLB editions. This is image
// measurement of the exact renderer output, including the low-power frames.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {ids,sha} from './audit.mjs';
import {root,site} from './browser.mjs';
import data from './profile.cjs';
const qa=resolve(process.argv[2]||join(root,'.qa'));
const dest=resolve(process.argv[3]||join(qa,'checks.json'));
const read=async f=>JSON.parse(await readFile(join(qa,f+'.json'),'utf8'));
const full=await read('master-audit'),light=await read('web-audit');
const poses=await read('web-pose'),native=await read('master-pose');
const release=await read('release-http/result'),local=await read('release-file/result');
for(const r of [release,local]){
 assert(r.passed);
 assert(!r.errors.length);
 for(const profile of ['desktop','small','mobile','fallback']){
   const p=r.profiles[profile];
   assert.equal(Object.keys(p.birds).length,ids.length);
   if(profile!=='fallback')assert(p.routes.length>=14);
   for(const id of ids){
     const bird=p.birds[id];
     if(profile==='fallback')assert.equal(bird.mode,'turntable');
     else assert(bird.mode==='webgl'&&bird.claims===8&&bird.photos===2&&bird.flippers);
   }
 }
}
assert(release.recovery.badFile&&release.recovery.contextLoss);
assert(local.offline);
assert.deepEqual(release.png,local.png);
assert.deepEqual(release.png.slice(0,2),[3840,2160]);
for(const [name,w,h] of [['selfie',3632,1732],['square',3632,3632]]){
 const info=await sharp(join(site,'reunion-'+name+'.webp')).metadata();
 assert.deepEqual([info.width,info.height],[w,h]);
}

const env={window:{}};
runInNewContext(await readFile(join(site,'js-bounds.js'),'utf8'),env);
const bounds=env.window.PenguinBounds;
const posesList='natural front side back far head above spread'.split(' ');
sharp.cache(false);
async function pixels(buf,reduced){
 let p=sharp(buf).ensureAlpha();
 if(reduced)p=p.resize(reduced.width,reduced.height,{fit:'fill'});
 return p.raw().toBuffer({resolveWithObject:true});
}
async function webAndMaster(web,master){
 const big=await pixels(master),w=await pixels(web,big.info);
 const a=w.data,b=big.data;
 let overlap=0,common=0,total=0,error=0;
 for(let i=0;i<a.length;i+=4){
   const u=a[i+3]>100,v=b[i+3]>100;
   total+=+(u||v);overlap+=+(u&&v);
   if(a[i+3]<249||b[i+3]<249)continue;
   common++;
   error+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
 }
 if(common<2000||!total)throw Error('Empty view');
 return {alphaIoU:+(overlap/total).toFixed(6),meanRgbError:+(error/common/3).toFixed(2)};
}
async function tiles(id) {
 const src=await pixels(join(site,'angles-'+id+'.webp'));
 assert.equal(src.info.width,2280);assert.equal(src.info.height,2760);
 const r=bounds[id];
 const sz=await sharp(join(site,'plates-'+id+'.webp')).metadata();
 assert.equal(r[0],sz.width);assert.equal(r[1],sz.height);
 assert.equal(r[7].length,72);assert.equal(r[9].length,36);
 const summaries=new Set();let padding=999,maxChange=0;
 for(let i=0;i<36;i++){
   const col=(i%6)*380,row=Math.floor(i/6)*460;
   let l=380,t=460,b=0,h=0,n=0,cx=0,cy=0;
   for(let y=0;y<460;y++){
    let offset=((row+y)*2280+col)*4+3;
    for(let x=0;x<380;x++,offset+=4){
     if(src.data[offset]<26)continue;
     n++;cx+=x;cy+=y;
     l=Math.min(x,l);h=Math.max(x+1,h);t=Math.min(y,t);b=Math.max(y+1,b);
    }
   }
   assert(n>6000,id+' frame '+i);
   padding=Math.min(padding,l,t,380-h,460-b);
   maxChange=Math.max(maxChange,Math.abs(t-r[7][i*2]),Math.abs(b-r[7][i*2+1]));
   summaries.add([n,cx,cy].join('/'));
 }
 assert.equal(summaries.size,36,id+' repeated frames');
 assert(padding>=3,id+' frame clipping');
 assert(maxChange<=3,id+' vertical bounds');
 return {uniqueFrames:summaries.size,minPaddingPx:padding,maxBoundDriftPx:maxChange};
}
const report={views:posesList,profiles:Object.keys(release.profiles),httpRoutes:release.profiles.desktop.routes,sourceRevision:data.FieldEvidence.revision,modelCount:ids.length,birds:{}};
for(const id of ids){
 const downloaded=release.downloads[id],web=light[id],master=full[id];
 for(const r of [release,local]){
  assert.equal(downloaded.sha256,r.downloads[id].sha256);
  assert.equal(web.sha256,r.assets[id].sha256);
 }
 assert.equal(web.sha256,sha(await readFile(join(site,'model-'+id+'.glb'))));
 assert.equal(master.sha256,sha(await readFile(join(qa,'master',id+'.glb'))));
 assert.equal(downloaded.faces,web.faces);
 for(const r of [poses[id],native[id]]){
   assert(r.passed,id+' pose');
   assert.equal(r.largeStretch,0,id+' extreme edge stretch');
   assert.equal(r.footDriftMm,0,id+' feet moved');
   assert.equal(r.loopDriftMm,0,id+' pose loop');
 }
 for(const name of ['mini','plumage']){
    const path=join(site,name+'-'+id+'.webp');
    const info=await sharp(path).metadata();
    assert(info.width>=48&&info.height>=80&&info.hasAlpha,id+' '+name);
 }
 const tileReport=await tiles(id);
 const matched={};
 const measure=await read('finalviews/'+id),detail=await read('reimport-master/'+id);
 for(const pose of posesList){
  assert.deepEqual(measure.params[pose],detail.params[pose],id+' camera');
  const name=id+'-'+pose+'.png';
  const a=await readFile(join(qa,'finalviews',name)),b=await readFile(join(qa,'reimport',name)),c=await readFile(join(qa,'reimport-master',name));
  assert(a.equals(b),id+' '+pose+' downloaded render differs');
  for(const obj of [measure,detail]){
   const {left,right,top,bottom,filled}=obj.limits[pose];
   assert(filled>2000);
   if(pose!=='head')assert(Math.min(left,right,top,bottom)>=3,id+' '+pose+' clipped');
  }
  const similarity=await webAndMaster(a,c);
  matched[pose]={exactReimport:true,...similarity};
 }
 const low=Math.min(...Object.values(matched).map(x=>x.alphaIoU));
 console.log(id,low,'matching check');
 report.birds[id]={views:matched,lowPower:tileReport,web,master,downloaded,motion:poses[id],masterMotion:native[id]};
}
await mkdir(dirname(dest),{recursive:true});
await writeFile(dest,JSON.stringify(report,null,2)+'\n');
console.log(ids.length,'species,',ids.length*posesList.length,'exact PNG matches,',ids.length*36,'fallback frames');

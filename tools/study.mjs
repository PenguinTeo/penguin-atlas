// Deliver a contact sheet of the deployed WebGL mesh, not a substitute
// image. Also used to inspect a GLB re-import and the preservation of UVs.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {streamedStudio} from './stream.mjs';
import {openBrowser,studio,pageFor,use,render,site,root} from './browser.mjs';
import sharp from 'sharp';
import data from './profile.cjs';
const args=process.argv.slice(2),ids=args.length?args:data.Atlas.species.map(b=>b.slug);
const out=resolve(process.env.CHECK_DIR||join(root,'.qa','views'));
const source=process.env.INPUT_DIR?resolve(process.env.INPUT_DIR):null;
const w=Number(process.env.QA_WIDTH)||620,h=Math.round(w*1.11);
await mkdir(out,{recursive:true});
const b=await openBrowser();sharp.cache(false);
try{
 const p=source?await streamedStudio(b,source):await studio(b);
 for(const id of ids){
  const f=await use(p,id),S=1.136;
  function centre(view){
   const {yaw,pitch,ax,ay,az,width,height}=view;
   const scale=Math.min(3.7,1.73*w/h/(width+.024),1.5/(height+.024));
   return {yaw,pitch,ax,ay,az,zoom:S*scale};
  }
  const normal=S*Math.min(.90,.90*w/h/f.radius),full=angle=>({yaw:angle,pitch:.025,zoom:normal});
  const params={
    natural:full(f.hero),front:full(0),side:full(f.side),back:full(Math.PI),far:full(-f.side),
    head:centre(f.head),above:centre(f.above),
    spread:{yaw:0,pitch:.08,zoom:S*Math.min(.88,.91*w/h/f.openRadius),open:1}
  };
  // Compare different mesh resolutions under the very same camera.
  if(process.env.CAMERA_DIR){
    const reference=JSON.parse(await readFile(join(resolve(process.env.CAMERA_DIR),id+'.json'),'utf8'));
    Object.assign(params,reference.params);
  }
  const samples=[],limits={};
  for(const [title,opts] of Object.entries(params)){
    const png=await render(p,w,h,opts);
    const m=await sharp(png).extractChannel('alpha').raw().toBuffer();
    let a=w,b=h,c=0,d=0,filled=0;
    for(let k=0;k<m.length;k++)if(m[k]>=32){const x=k%w,y=Math.floor(k/w);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);filled++}
    limits[title]={left:a,top:b,right:w-1-c,bottom:h-1-d,filled};
    if(!filled||((title!=='head')&&Math.min(a,b,w-c,h-d)<4))console.log('check edges',id,title,limits[title]);
    await writeFile(join(out,id+'-'+title+'.png'),png);
    const pic=await sharp(png).resize(218,242,{fit:'contain',background:'#00000000'}).png().toBuffer();
    samples.push({input:pic,left:219*samples.length,top:0});
  }
  await sharp({create:{width:samples.length*219,height:242,channels:3,background:'#264753'}}).composite(samples).jpeg({quality:94}).toFile(join(out,id+'.jpg'));
  await writeFile(join(out,id+'.json'),JSON.stringify({f,params,limits},null,2));
  console.log('checked',id,f.crown.toFixed(5),f.sole.toFixed(5),Math.round(f.radius*100),Math.round(f.openRadius*100));
 }
}finally{await b.close()}

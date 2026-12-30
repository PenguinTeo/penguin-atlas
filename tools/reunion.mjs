// Print the 3D ensemble in layers from each calibrated head landmark.
// Inputs are 19 individually skinned specimens and an empty ice-bay sky.
// Frame, eye anchor, height in pixels, yaw/pitch/roll, flipper fraction,
// and the radius of each focus target are independent per layout.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import {openBrowser,root,site,studio,render,use} from './browser.mjs';
import {streamedStudio} from './stream.mjs';
const orig=process.env.INPUT_DIR?resolve(process.env.INPUT_DIR):null;
const sizes=JSON.parse(await readFile(join(root,'model/group.json'),'utf8'));
const points=JSON.parse(await readFile(join(root,'model/plumage.json'),'utf8'));
const cache=join(root,'.qa','reunion');
await mkdir(cache,{recursive:true});
const multiple=Number(process.env.DETAIL)||2;
const out=resolve(process.env.OUT||site);
await mkdir(out,{recursive:true});
const variants=process.argv.slice(2);
const rad=n=>n*Math.PI/180;
const browser=await openBrowser();
const page=orig?await streamedStudio(browser,orig):await studio(browser);
const runtime=await readFile(join(site,'js-flock.js'));
sharp.cache(false);
const int=x=>Math.round(x*multiple);
const sha=async(id,config)=>{
 const h=createHash('sha256');
 h.update(runtime);
 h.update(JSON.stringify(config));h.update(await readFile(orig?join(orig,id+'.glb'):join(site,'model-'+id+'.glb')));
 return h.digest('hex').slice(0,18);
};
try{
for(const [format,{width,height,scene}] of Object.entries(sizes)){
 if(variants.length&&!variants.includes(format))continue;
 assert.deepEqual(scene.map(r=>r[0]).sort(),Object.keys(points).sort());
 const name=format==='wide'?'selfie':'square';
 const W=int(width),H=int(height);
 const background=await sharp(join(root,'model/dawn.png')).resize(W,H,{fit:'cover',position:'centre'}).blur(Math.max(.5,1.8*multiple)).png().toBuffer();
 const layers=[],faces=[],coverage=[],birds=[];
 let n=0;
 for(const [id,x,y,scale,yaw,pitch,roll,wings,radius] of scene){
   const eyes=points[id].eyes;
   const [ax,ay,az]=eyes[0].map((v,i)=>v+eyes[1][i]-(i===1?1:0));
   const left=Math.max(0,int(x-1.45*scale)),top=Math.max(0,int(y-.39*scale));
   const right=Math.min(W,int(x+1.45*scale)),bottom=Math.min(H,int(y+1.27*scale));
   const w=right-left,h=bottom-top;
   const options={yaw:rad(yaw),pitch:rad(pitch),roll:rad(roll),open:wings,group:true,
    ax,ay,az,x:(int(x)-left-w/2)*2/int(scale),y:(h/2-(int(y)-top))*2/int(scale),zoom:1.136*int(scale)/h};
   const path=join(cache,id+'-'+await sha(id,{w,h,options})+'.png');
   let png;
   try{png=await readFile(path)}catch{
     await use(page,id);png=await render(page,w,h,options);await writeFile(path,png);
   }
   const src=await sharp(png).ensureAlpha().raw().toBuffer();
   let minX=w,maxX=0,minY=h,maxY=0;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      if(src[4*(j*w+i)+3]<38)continue;
      minX=Math.min(minX,i);minY=Math.min(minY,j);maxX=Math.max(maxX,i);maxY=Math.max(maxY,j);
   }
   const bx=left+minX,by=top+minY,bw=maxX-minX+1,bh=maxY-minY+1;
   if(!bw||!bh)throw Error('Empty view '+id);
   const region={left:minX,top:minY,width:bw,height:bh};
   const rgba=await sharp(png).extract(region).png().toBuffer();
   // Occlusion check for already visible faces. No iris can be hidden by
   // the bird placed in front of it. Also check the beak and the crest by eye.
   function alpha(s,t){
     const u=int(s)-left,v=int(t)-top;
     return u<0||u>=w||v<0||v>=h?0:src[(v*w+u)*4+3];
   }
   for(const other of faces){
     if(alpha(other.x,other.y)>225)coverage.push([other.id,id]);
   }
   const inside=alpha(x,y);
   faces.push({id,x,y,inside,radius});
   birds.push([id,x,y,Math.max(0,x-radius),Math.max(0,y-radius),Math.min(width,x+radius),Math.min(height,y+radius)]);
   n++;
   layers.push({id,left:bx,top:by,width:bw,height:bh,input:rgba});
   if(process.env.VERBOSE)console.log(id,inside,'rect',...[bx,by,bw,bh].map(x=>Math.round(x/multiple)));
 }
 const base=Buffer.alloc(W*H*4);
 for(const [i,layer] of layers.entries()){
   const {left,top,width:w,height:h}=layer;
   const pixels=await sharp(layer.input).ensureAlpha().raw().toBuffer();
   // Soft inter-specimen shadow on the birds behind, toward camera left.
   const m=Math.max(1,Math.round(23*multiple));
   const radius=m*3;
   const tint=await sharp(layer.input).extractChannel(3).extend({top:radius,bottom:radius,left:radius,right:radius,background:{r:0,g:0,b:0,alpha:0}}).blur(m).raw().toBuffer();
   assert.equal(tint.length,(w+2*radius)*(h+2*radius));
   const stride=w+2*radius;
   for(let y=Math.max(0,top-radius+m);y<Math.min(H,top+h+radius+m);y++){
    let pos=4*(y*W+Math.max(0,left-radius-m));
    for(let x=Math.max(0,left-radius-m);x<Math.min(W,left+w+radius-m);x++,pos+=4){
     if(!base[pos+3])continue;
     const shade=tint[(y-top+radius-m)*stride+x-left+radius+m]/255;
     base[pos]*=1-shade*.29;base[pos+1]*=1-shade*.228;base[pos+2]*=1-shade*.165;
    }
   }
   // Composite the rendered passes in premultiplied alpha.
   for(let y=0;y<h;y++){
    let pos=((top+y)*W+left)*4;
    for(let x=0;x<w;x++,pos+=4){
     const o=(w*y+x)*4,opacity=pixels[o+3]/255;
     if(!opacity)continue;
     const behind=base[pos+3]/255*(1-opacity),total=opacity+behind;
     const atmospheric=i<7?.055:i<14?.021:0;
     for(let c=0;c<3;c++){
      const val=pixels[o+c]*(1-atmospheric)+(c===0?180:c===1?203:228)*atmospheric;
      base[pos+c]=Math.round((val*opacity+base[pos+c]*behind)/total);
     }
     base[pos+3]=Math.round(255*total);
    }
   }
 }
 const file=join(out,'reunion-'+name+'.webp');
 await sharp(background).composite([{input:base,raw:{width:W,height:H,channels:4}}]).webp({quality:94,smartSubsample:true,effort:5}).toFile(file);
 await writeFile(join(cache,format+'-map.json'),JSON.stringify({width,height,birds,coverage,faces},null,2));
 console.log(name,W,H,'occluded',coverage,'empty',faces.filter(f=>f.inside<100).map(f=>f.id));
}
}finally{await browser.close()}

// Re-render the original WebGL models for a paired view, with no downloads.
// Supply the atlas/ directory from the source revision, not this release.
import {mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {openBrowser,pageFor,render,root,local} from './browser.mjs';
import data from './profile.cjs';
import sharp from 'sharp';
const [dir,target,...wanted]=process.argv.slice(2);
if(!dir)throw Error('Pass the upstream atlas/ directory');
const out=resolve(target||join(root,'.qa','original'));
await mkdir(out,{recursive:true});
const browser=await openBrowser();
const w=620,h=688,S=1.136;
try{
 const p=await pageFor(browser,{base:resolve(dir)});
 await p.goto(local+'render.html');
 await p.addScriptTag({url:local+'js-data.js'});
 await p.addScriptTag({url:local+'js-flock.js'});
 await p.evaluate(()=>{window.studio=Flock.makeStage(document.querySelector('canvas'),{preserve:true})});
 for(const id of wanted.length?wanted:Object.keys(data.credits)){
   const f=await p.evaluate(id=>{
       studio.use(id);
       return {...studio.framing(),hero:Flock.defaultYaw(id)};
   },id);
   const zoom=S*Math.min(.9*2/(f.crown-f.sole),.9*w/h/f.radius);
   const full=yaw=>({yaw,pitch:.025,zoom,y:-(f.crown+f.sole)/2});
   const centre=obj=>({...obj,zoom:S*Math.min(3.7,1.73*w/h/(obj.width+.024),1.5/(obj.height+.024))});
   const views={natural:full(f.hero),front:full(0),side:full(-Math.PI/2),back:full(Math.PI),far:full(Math.PI/2),
     head:centre(f.head),above:centre(f.above),spread:{...full(0),zoom:S*.56,open:1,pitch:.08}};
   for(const [k,opt] of Object.entries(views)){
    let img=await render(p,w,h,opt);
    const bounds=async bytes=>{
      const alpha=await sharp(bytes).extractChannel('alpha').raw().toBuffer();
      let left=w,right=0,top=h,bottom=0;
      for(let i=0;i<alpha.length;i++)if(alpha[i]>30){
        const x=i%w,y=Math.floor(i/w);
        left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
      }
      if(top>=bottom)throw Error('Empty original '+id);
      return {left,right,top,bottom};
    };
    const a=await bounds(img);
    if(k==='spread'||(k!=='head'&&Math.min(a.left,a.top,w-1-a.right,h-1-a.bottom)<7)){
       const factor=Math.min(.89*w/(a.right-a.left+1),.88*h/(a.bottom-a.top+1));
       opt.zoom*=Math.min(1.33,factor);
       img=await render(p,w,h,opt);
    }
    await writeFile(join(out,id+'-'+k+'.png'),img);
   }
   console.log('original',id);
 }
}finally{await browser.close()}

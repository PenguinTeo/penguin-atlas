// Reuse the actual site-camera render so gallery thumbnails match the rig.
// Give the tallest crests room while reducing empty sky above shorter birds.
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import sharp from 'sharp';
import {site,root} from './browser.mjs';
import data from './profile.cjs';
const dir=resolve(process.argv[2]||join(root,'.qa','views'));
for(const id of Object.keys(data.credits)){
 const pose=JSON.parse(await readFile(join(dir,id+'.json'),'utf8'));
 const src=sharp(join(dir,id+'-head.png'));
 const {width,height}=await src.metadata();
 const h=Math.min(height,Math.round(width*.84));
 const top=Math.max(0,Math.min(height-h,Math.round(pose.limits.head.top-.165*width)));
 const portrait=await src.extract({left:0,width,top,height:h}).resize({width:620,withoutEnlargement:true})
   .webp({quality:91,alphaQuality:98,effort:5,smartSubsample:true}).toBuffer();
 await writeFile(join(site,'plumage-'+id+'.webp'),portrait);
 console.log('detail',id,Math.round(portrait.length/1024)+' KiB');
}

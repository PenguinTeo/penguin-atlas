import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import sharp from 'sharp';
import {root,site} from './browser.mjs';
import data from './profile.cjs';
const dir=resolve(process.argv[2]||join(root,'.qa'));
const out=resolve(process.argv[3]||join(dir,'逐种对照与出处.html'));
const report=JSON.parse(await readFile(join(root,'checks.json'),'utf8'));
const settings=JSON.parse(await readFile(join(root,'model','fit.json'),'utf8'));
const tpl=await readFile(join(root,'tools','comparison.html'),'utf8');
const png=async name=>'data:image/png;base64,'+await readFile(join(site,name),'base64');
const photo=async name=>'data:image/webp;base64,'+await readFile(join(site,name+'.webp'),'base64');
async function view(dirName,id,angle,width=620){
 const filename=join(dir,dirName,id+'-'+angle+'.png');
 const bytes=await sharp(filename).resize({width,withoutEnlargement:true}).webp({quality:91,alphaQuality:98,effort:3,smartSubsample:true}).toBuffer();
 return 'data:image/webp;base64,'+bytes.toString('base64');
}
sharp.cache(false);
const series=[],resources=[];
for(const b of data.Atlas.species){
 const id=b.slug,claims=data.FieldEvidence.forBird(b),credit=data.credits[id];
 const qa=report.birds[id];
 const master=qa.master,web=qa.web;
 const labels=['natural','head','front','side','back','far','above','spread'];
 const list=labels.map((pose,i)=>{
   const side=(settings[id].side??settings[id].head)>0;
   const prev=side?({far:'side',side:'far'}[pose]||pose):pose;
   return [pose,prev];
 });
 const add=(name,url)=>{resources.push(`<script type="application/octet-stream" id="img-${id}-${name}">${url}</script>`)};
 for(const [pose,legacy] of list) {
   const [a,b,c]=await Promise.all([view('oldviews',id,legacy),view('finalviews',id,pose),view('reimport-master',id,pose)]);
   add('original-'+pose,a);add('web-'+pose,b);add('master-'+pose,c);
   add('smooth-'+pose,await view('smooth-shots',id,pose));
   add('physical-'+pose,await view('physical',id,pose));
 }
 add('photo-0',await photo('photos-'+b.pics[0].id));
 add('photo-1',await photo('photos-'+b.pics[1].id));
 add('art',await photo('reunion-'+id));
 add('mini',await view('finalviews',id,'natural',101));
 series.push({id,number:b.idx+1,name:b.name,en:b.en,scientific:b.scientific,genus:b.genus,marks:b.marks,
  status:b.status,year:b.assessment,pics:b.pics,ref:claims,cm:credit.referenceCm,pooled:credit.sharedReference,
  fin:credit.finishingZh,source:b.sources[0],weight:b.weight,measure:b.sizeLabel,height:b.height,story:b.fact,
  webGroups:web.featherGroups,masterGroups:master.featherGroups,webFaces:web.faces,masterFaces:master.faces,webSize:web.bytes,masterSize:master.bytes,
  scaleError:qa.motion.heightErrorMm,validation:[qa.downloaded,qa.web,qa.master].every(q=>q.errors===0&&q.warnings===0),
  views:qa.views,frames:qa.lowPower.uniqueFrames,foot:qa.motion.footDriftMm,travel:qa.motion.wingTravelMm});
 console.log('included',id);
}
const icon=await png('icons-penguin.png');
const fonts=await readFile(join(site,'type.css'),'utf8');
const replaced=tpl.replace('@@FONTS@@',()=>fonts).replaceAll('@@ICON@@',icon)
 .replace('@@ATLAS@@',()=>JSON.stringify(series).replace(/</g,'\\u003c'))
 .replace('@@BINARY@@',()=>resources.join('\n'));
await mkdir(dirname(out),{recursive:true});
await writeFile(out,replaced);
console.log('Comparison viewer',out);

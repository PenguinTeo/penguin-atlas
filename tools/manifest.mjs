// Emit the per-species bibliography and the checksums of the released models.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import assert from 'node:assert/strict';
import {root,site} from './browser.mjs';
import {sha} from './audit.mjs';
import data from './profile.cjs';
const target=resolve(process.argv[2]||join(root,'docs','sources.csv'));
const checks=JSON.parse(await readFile(join(root,'checks.json'),'utf8'));
const lines=[],urls=new Set(),photos=new Set();
const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
function row(values){
 assert(values.every(v=>v!==null&&v!==undefined&&v!==''&&!/^[=\-+@\t]/.test(String(v))),String(values[0]));
 lines.push(values.map(quote).join(','));
}
row(['物种编号','中文名','英文名','学名','属','资料量度','尺寸（厘米）','体重（千克）','尺寸与体重来源','模型参考高（厘米）','模型比例依据','参考高出处','保护级别','名录年份','IUCN 评估 DOI','分类依据','识别特征','外形出处','食性与分布出处','观察与研究出处','建模参考图（原项目 AI 立绘）','建模方法','模型修订','短羽资料','羽被论文（帝企鹅）',
 ...[1,2].flatMap(n=>['作品名','作者','文件页','许可','许可链接'].map(k=>'实拍 '+n+' '+k)),
 '网页三角面数','网页短羽束数','母版三角面数','母版短羽束数','网页 GLB SHA256','便携 GLB SHA256','母版 GLB SHA256']);
for(const b of data.Atlas.species){
 const id=b.slug,c=data.credits[id],q=checks.birds[id];
 assert.equal(sha(await readFile(join(site,'model-'+id+'.glb'))),q.web.sha256);
 assert.equal(q.web.referenceCm,c.referenceCm);
 const photo=c.fieldPhotographs.flatMap(p=>{
   photos.add(p.url);return [p.title,p.author,p.url,p.license,p.licenseUrl];
 });
 urls.add(c.assessment.doi);
 row([id,b.name,b.en,b.scientific,b.genus,b.sizeLabel,b.height,b.weight,c.biometrics.join(' | '),c.referenceCm,
  c.sharedReference?'东、西跳岩企鹅共用 45–55 厘米的身高估计中点':'成鸟身高，区间取中点并取整',c.heightSource,b.status,b.assessment,c.assessment.doi,
  c.taxonomy,b.marks.join('。')+'。',c.appearance.join(' | '),c.rangeAndDiet.join(' | '),c.notes.join(' | '),
  c.modelReference,c.model,c.finishingZh,...c.plumageReferences,...photo,q.web.faces,q.web.featherGroups,q.master.faces,q.master.featherGroups,
  q.web.sha256,q.downloaded.sha256,q.master.sha256]);
}
assert.equal(lines.length,20);
assert.equal(urls.size,19);
assert.equal(photos.size,38);
await mkdir(dirname(target),{recursive:true});
await writeFile(target,'\ufeff'+lines.join('\n')+'\n');
console.log(lines.length-1,'species,',urls.size,'assessments,',photos.size,'photographs');

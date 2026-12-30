// Asset acceptance for public, exported and full-resolution GLBs.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import validator from 'gltf-validator';
import sharp from 'sharp';
import data from './profile.cjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const site=join(root,'atlas');
export const ids=data.Atlas.species.map(b=>b.slug);
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const metaJSON=obj=>JSON.parse(JSON.stringify(obj));
const required=['POSITION','NORMAL','TANGENT','TEXCOORD_0','JOINTS_0','WEIGHTS_0'];
export async function audit(file,id,kind='web'){
 const bytes=await readFile(file);
 const ref=data.credits[id];
 assert.equal(bytes.readUInt32LE(0),0x46546c67,id);
 assert.equal(bytes.readUInt32LE(4),2,id);
 assert.equal(bytes.readUInt32LE(8),bytes.length,id);
 const end=bytes.readUInt32LE(12)+20;
 const gltf=JSON.parse(bytes.toString('utf8',20,end));
 const info=await validator.validateBytes(new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength),{maxIssues:500});
 const issues=info.issues;
 const serious=issues.messages.filter(e=>e.severity<=1).slice(0,4);
 assert.equal(issues.numErrors+issues.numWarnings,0,id+' '+kind+': '+JSON.stringify(serious));
 assert.equal(gltf.meshes.length,1);
 assert.equal(gltf.scenes.length,1);
 const node=gltf.nodes.find(n=>n.mesh===0);
 assert.equal(node.name,id);
 assert.deepEqual(node.extras,gltf.extras);
 for(const [key,value] of Object.entries(metaJSON(ref)))assert.deepEqual(gltf.extras[key],value,id+' '+key);
 const ext=gltf.extensionsRequired||[];
 assert.equal(ext.includes('EXT_meshopt_compression'),kind==='web',id+' compression');
 assert.equal(gltf.skins[0].joints.length,3);
 assert.deepEqual(gltf.skins[0].joints.map(n=>gltf.nodes[n].name),['Body','Flipper_R','Flipper_L']);
 const animation=gltf.animations[0];
 assert.equal(animation.name,'Spread flippers');
 assert.equal(animation.channels.length,2);
 assert.equal(new Set(animation.channels.map(ch=>ch.target.node)).size,2);
 for(const ch of animation.channels){
  assert.equal(ch.target.path,'rotation');
  const times=gltf.accessors[animation.samplers[ch.sampler].input];
  assert(times.max[0]>2&&times.count===4);
 }
 assert.equal(gltf.meshes[0].primitives.length,2);
 const [prim,vane]=gltf.meshes[0].primitives;
 assert(gltf.extras.plumageDetail.includes('normal maps'),id+' fine plumage');
 const featherGroups=gltf.extras.featherGroups;
 assert(Number.isInteger(featherGroups)&&featherGroups>15000,id+' feather geometry');
 assert.equal(gltf.accessors[vane.indices].count,featherGroups*6,id+' feather triangles');
 const featherVertices=4*featherGroups;
 for(const key of ['POSITION','NORMAL','TEXCOORD_0','COLOR_0','JOINTS_0','WEIGHTS_0']){
    assert.equal(gltf.accessors[vane.attributes[key]].count,featherVertices,id+' feather '+key);
 }
 const coat=gltf.materials[vane.material],pbr=coat.pbrMetallicRoughness;
 assert(coat.alphaMode==='MASK'&&coat.alphaCutoff>0&&pbr.roughnessFactor>.8&&pbr.metallicFactor===0);
 const mask=gltf.images[gltf.textures[pbr.baseColorTexture.index].source];
 assert(mask.name==='Vanes'&&mask.mimeType==='image/png');
 const vertexCount=gltf.accessors[prim.attributes.POSITION].count;
 for(const key of required)assert.equal(gltf.accessors[prim.attributes[key]].count,vertexCount,id+' '+key);
 const bodyFaces=gltf.accessors[prim.indices].count/3;
 const faces=bodyFaces+2*featherGroups;
 assert(Number.isInteger(bodyFaces)&&bodyFaces>(kind==='master'?700000:50000),id+' triangles');
 const maps=[];
 for(const img of gltf.images) {
   const {byteOffset=0,byteLength}=gltf.bufferViews[img.bufferView];
   const bin=end+8;
   const imgBytes=bytes.subarray(bin+byteOffset,bin+byteOffset+byteLength);
   const {width,height}=await sharp(imgBytes,{limitInputPixels:115000000}).metadata();
   maps.push([img.name,width,height]);
 }
 assert.equal(maps.length,4);
 const m=gltf.materials[0];
 assert(m.normalTexture&&m.pbrMetallicRoughness.baseColorTexture&&m.pbrMetallicRoughness.metallicRoughnessTexture);
 assert.equal(ref.fieldPhotographs.length,2);
 assert(ref.assessment.doi.includes('IUCN.UK.'));
 assert(ref.heightSource&&ref.modelReference.includes(id+'.webp'));
 assert(!JSON.stringify(gltf).match(/Bearer |X-Amz-Signature|[?&]token=|file:\/\/|\/Users\//i),'private path or address');
 return {id,kind,bytes:bytes.length,sha256:sha(bytes),faces,bodyFaces,featherGroups,vertices:vertexCount+featherVertices,bodyVertices:vertexCount,maps,
  joints:gltf.skins[0].joints.length,referenceCm:ref.referenceCm,errors:issues.numErrors,warnings:issues.numWarnings,
  information:[...new Set(issues.messages.filter(e=>e.severity>1).map(e=>e.code))]};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [, ,kind='web',folder=site,dest=join(root,'.qa','assets-'+kind+'.json'),...args]=process.argv;
 assert(['web','master','download'].includes(kind));
 await mkdir(dirname(resolve(dest)),{recursive:true});
 const reports={};
 let failed=false;
 for(const id of args.length?args:ids){
   try{
    const r=await audit(join(folder,(kind==='web'?'model-':'')+id+'.glb'),id,kind);
    console.log(id,kind,r.faces,r.vertices,r.errors,r.warnings);
    reports[id]=r;
   }catch(e){console.error(id,String(e).slice(0,460));failed=true}
 }
 await writeFile(dest,JSON.stringify(reports,null,2));
 if(failed)process.exitCode=1;
}

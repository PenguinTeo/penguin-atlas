// Usage: node tools/process.mjs <Tripo folder> <rig folder> <master output> [species ...]
// No keys, external services or image downloads are needed for this build.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {NodeIO, Logger} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {compactPrimitive, meshopt} from '@gltf-transform/functions';
import {MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder, MeshoptTangents} from 'meshoptimizer';
import sharp from 'sharp';
import profile from './profile.cjs';
import {plumage} from './surface.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [raw,rig,master,...specimens]=process.argv.slice(2);
if(!master) throw Error('Need input, fitted joint data and master output');
await mkdir(master,{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
 'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder
});
await Promise.all([MeshoptSimplifier.ready,MeshoptEncoder.ready,MeshoptDecoder.ready,MeshoptTangents.ready]);
sharp.cache(false);
function unit(x,y,z){
 const d=Math.hypot(x,y,z)||1;
 return [x/d,y/d,z/d];
}
function geometry(prim,cfg,scale){
 const pos=prim.getAttribute('POSITION').getArray();
 const nor=prim.getAttribute('NORMAL').getArray();
 const a=cfg.forward*Math.PI/180, s=Math.sin(a),c=Math.cos(a);
 const min=[Infinity,Infinity,Infinity],max=min.map(()=>-Infinity);
 for(let k=0;k<pos.length;k+=3){
  const x=pos[k],z=pos[k+2];
  pos[k]=c*x+s*z;pos[k+2]=-s*x+c*z;
  nor.set(unit(c*nor[k]+s*nor[k+2],nor[k+1],-s*nor[k]+c*nor[k+2]),k);
  for(let i=0;i<3;i++){min[i]=Math.min(min[i],pos[k+i]); max[i]=Math.max(max[i],pos[k+i])}
 }
 const h=max[1]-min[1], cx=(min[0]+max[0])/2+cfg.base[0]*h,cz=(min[2]+max[2])/2+cfg.base[1]*h;
 const theta=(cfg.tilt||0)*Math.PI/180, phi=(cfg.roll||0)*Math.PI/180;
 const co=Math.cos(theta),si=Math.sin(theta),cr=Math.cos(phi),sr=Math.sin(phi);
 function turn(x,y,z) {
   const ny=y*co-z*si;
   return [x*cr-ny*sr, x*sr+ny*cr, y*si+z*co];
 }
 // The Galápagos illustration bends forward over both feet. Rebalance
 // the torso about the ankle, keeping the toes and terminal tail low.
 const lean=cfg.standing?-30*Math.PI/180:0,cl=Math.cos(lean),sl=Math.sin(lean);
 function smooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 function raise(y,z){
    const f=smooth((y-.116)/.18),d=y-.210,t=z+.204;
    return [
      y+f*(d*(cl-1)-t*sl*smooth((z+.84)/.62)),
      z+f*(d*sl+t*(cl-1))+.138*smooth((y-.204)/.407)+.079*smooth((-.493-z)/.365)
    ];
 }
 function standing(x,y,z){
   if(cfg.standing)[y,z]=raise(y,z);
   return turn(x-cfg.base[0],y-.45,z-cfg.base[1]);
 }
 function rotate(x,y,z){return turn(x,y*cl-z*sl,y*sl+z*cl)}
 let lo=Infinity,hi=-Infinity;
 for(let k=0;k<pos.length;k+=3){
   const x=(pos[k]-cx)/h+cfg.base[0],y=(pos[k+1]-min[1])/h,z=(pos[k+2]-cz)/h+cfg.base[1];
   pos.set(standing(x,y,z),k);
   if(cfg.standing){
     // Inverse-transpose Jacobian for the local, non-rigid correction.
     const h=.00001,[p,q]=raise(y,z),[a,b]=raise(y+h,z),[c,d]=raise(y,z+h);
     const det=((a-p)*(d-q)-(b-q)*(c-p))/h;
     if(det<=0)throw Error('Folded surface');
     const ny=nor[k+1],nz=nor[k+2];
     nor.set(unit(nor[k],((d-q)*ny-(b-q)*nz)/det,((a-p)*nz-(c-p)*ny)/det),k);
   }
   nor.set(turn(nor[k],nor[k+1],nor[k+2]),k);
   lo=Math.min(lo,pos[k+1]);hi=Math.max(hi,pos[k+1]);
 }
 const factor=scale/(hi-lo);
 for(let k=0;k<pos.length;k+=3){
   pos[k]*=factor;pos[k+1]=(pos[k+1]-lo)*factor;pos[k+2]*=factor;
 }
 return {turn:rotate, pivot:([x,y,z])=>{
  const [u,v,w]=standing(x,y,z);
  return [u*factor,(v-lo)*factor,w*factor];
 }};
}
function addRig(doc,node,prim,spec,weights,basis){
 const buf=doc.getRoot().listBuffers()[0];
 const attribute=(type,values,name='')=>doc.createAccessor(name,buf).setType(type).setArray(values);
 const ct=prim.getAttribute('POSITION').getCount();
 if(weights.length!==2*ct)throw Error('stale rig');
 const j=new Uint8Array(ct*4),w=new Uint8Array(ct*4);
 for(let i=0;i<ct;i++){
   const left=weights[i*2],right=weights[i*2+1],a=4*i;
   if(left+right>255)throw Error('weight overflow');
   w[a]=255-left-right;
   if(left){w[a+1]=left;j[a+1]=1}
   if(right){w[a+1]=right;j[a+1]=2}
   if(left&&right)throw Error('flipper selection overlap');
 }
 prim.setAttribute('JOINTS_0',attribute('VEC4',j));
 prim.setAttribute('WEIGHTS_0',attribute('VEC4',w).setNormalized(true));
 const body=doc.createNode('Body');
 doc.getRoot().listScenes()[0].addChild(body);
 const skin=doc.createSkin('Flippers').setSkeleton(body).addJoint(body);
 const inverse=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1];
 const bind=inverse(0,0,0);
 const clip=doc.createAnimation('Spread flippers');
 const times=attribute('SCALAR',new Float32Array([0,.85,1.3,2.15]));
 for(const [i,arm] of spec.arms.entries()){
   const t=basis.pivot(arm.pivot);
   arm.rotation=[...basis.turn(...arm.rotation),arm.rotation[3]];
   const initial=arm.initial?[...basis.turn(...arm.initial),arm.initial[3]]:[0,0,0,1];
   const bone=doc.createNode(i?'Flipper_L':'Flipper_R').setTranslation(t).setRotation(initial);
   body.addChild(bone);skin.addJoint(bone);bind.push(...inverse(...t));
   const rots=attribute('VEC4',new Float32Array([...initial,...arm.rotation,...arm.rotation,...initial]));
   const sampler=doc.createAnimationSampler().setInput(times).setOutput(rots).setInterpolation('LINEAR');
   const channel=doc.createAnimationChannel().setTargetNode(bone).setTargetPath('rotation').setSampler(sampler);
   clip.addSampler(sampler).addChannel(channel);
 }
 skin.setInverseBindMatrices(attribute('MAT4',new Float32Array(bind)));
 node.setSkin(skin);
}
// Normals, UV discontinuities and rig weights participate in the error metric.
// Keep the two sides of the bill, fine crests and webbing at close range.
function reduce(prim,n){
 const src=prim.getIndices().getArray(),pos=prim.getAttribute('POSITION').getArray(),
 normals=prim.getAttribute('NORMAL').getArray(),uv=prim.getAttribute('TEXCOORD_0').getArray(),
 weights=prim.getAttribute('WEIGHTS_0').getArray();
 const attrs=new Float32Array(pos.length*2);
 for(let i=0;i<pos.length/3;i++){
  const k=i*6,m=i*3;
  attrs[k]=normals[m];attrs[k+1]=normals[m+1];attrs[k+2]=normals[m+2];
  attrs[k+3]=uv[i*2];attrs[k+4]=uv[i*2+1];attrs[k+5]=weights[i*4+1]/255;
 }
 const [ids,error]=MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(src),pos,3,attrs,6,[.012,.012,.012,.11,.11,.035],null,3*n,.008,['Prune']);
 prim.getIndices().setArray(ids);compactPrimitive(prim);
 return [ids.length/3,error];
}
// High-resolution normals sampled on a decimated triangle can exaggerate
// individual feather shafts. Rebuild a continuous area normal across UV cuts.
function soften(prim){
 const pos=prim.getAttribute('POSITION').getArray(),nor=prim.getAttribute('NORMAL').getArray(),ids=new Uint32Array(prim.getIndices().getArray());
 const normals=MeshoptTangents.generateNormals(ids, pos,3,Math.PI,2);
 const prev=nor.slice();
 nor.fill(0);
 for(let k=0;k<ids.length;k++){
   const i=ids[k]*3;
   for(let b=0;b<3;b++)nor[i+b]+=normals[k*3+b];
 }
 for(let i=0;i<nor.length;i+=3){
   const a=unit(nor[i],nor[i+1],nor[i+2]);
   const blend=.13;
   const v=unit(a[0]*(1-blend)+prev[i]*blend, a[1]*(1-blend)+prev[i+1]*blend, a[2]*(1-blend)+prev[i+2]*blend);
   nor.set(v,i);
 }
}
function tangents(doc,prim){
 const p=prim.getAttribute('POSITION').getArray(),n=prim.getAttribute('NORMAL').getArray(),uv=prim.getAttribute('TEXCOORD_0').getArray(),ids=new Uint32Array(prim.getIndices().getArray());
 const tan=MeshoptTangents.generateTangents(ids,p,3,n,3,uv,2,['Compatible']);
 const a=new Float32Array(p.length/3*4);
 for(let i=0;i<ids.length;i++){
  const m=4*ids[i],b=i*4;
  a[m]=tan[b];a[m+1]=tan[b+1];a[m+2]=tan[b+2];a[m+3]=tan[b+3]<0?-1:1;
 }
 for(let i=0;i<a.length;i+=4){
  const j=3*i/4;
  const dot=a[i]*n[j]+a[i+1]*n[j+1]+a[i+2]*n[j+2];
  const v=unit(a[i]-n[j]*dot,a[i+1]-n[j+1]*dot,a[i+2]-n[j+2]*dot);
  if(v.every(x=>!x))a.set(Math.abs(n[j+1])<.9?unit(n[j+2],0,-n[j]):unit(0,n[j+2],-n[j+1]),i);
  else a.set(v,i);
 }
 prim.setAttribute('TANGENT',doc.createAccessor('',doc.getRoot().listBuffers()[0]).setType('VEC4').setArray(a));
}
async function separation(id,prim){
 const take=async (suffix,type)=>{
  const bytes=await readFile(join(rig,id+'.'+suffix));
  return new type(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
 };
 for(const [key,file] of [['POSITION','pos'],['NORMAL','norm'],['TEXCOORD_0','uv']]){
   prim.getAttribute(key).setArray(await take(file,Float32Array));
 }
 prim.getIndices().setArray(await take('ids',Uint32Array));
 const mat=prim.getMaterial();
 for(const [map,color] of [[mat.getBaseColorTexture(),[41,46,53]],[mat.getNormalTexture(),[128,128,255]],[mat.getMetallicRoughnessTexture(),[255,246,0]]]){
   if(!map)continue;
   const src=sharp(map.getImage());const {width}=await src.metadata();
   const target=await src.extend({right:Math.round(width/7),background:{r:color[0],g:color[1],b:color[2]}}).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toBuffer();
   map.setImage(target).setMimeType('image/jpeg');
 }
}
async function build(id){
 const spec=JSON.parse(await readFile(join(rig,id+'.json'))),weights=await readFile(join(rig,id+'.weights'));
 const cred=profile.credits[id],scale=cred.referenceCm/100;
 const doc=await io.read(join(raw,id+'.glb'));doc.setLogger(new Logger(Logger.Verbosity.ERROR));
 const r=doc.getRoot(),node=r.listNodes()[0],mesh=node.getMesh(),prim=mesh.listPrimitives()[0];
 if(r.listNodes().length!==1||mesh.listPrimitives().length!==1)throw Error(id+': inspect original hierarchy');
 const originalTriangles=prim.getIndices().getCount()/3;
 if(spec.fit.separate)await separation(id,prim);
 if(!process.env.KEEP_INPUT_COLORS)await plumage(id,prim,spec.fit);
 const basis=geometry(prim,spec.fit,scale);
 const meta={...cred,originalTriangles,pose:'Rest + named Spread flippers clip. Pose and movement are illustrative.'};
 r.setExtras(meta);
 r.listScenes()[0].setName(cred.scientificName);
 node.setName(id).setExtras(meta);mesh.setName(cred.commonName).setExtras({});
 const mat=prim.getMaterial(); mat.setName(id+' plumage').setMetallicFactor(0).setRoughnessFactor(.95).setNormalScale(.62);
 const maps=[[mat.getBaseColorTexture(),'Albedo',2304,90],[mat.getNormalTexture(),'Normal',1280,89],[mat.getMetallicRoughnessTexture(),'Roughness',768,85]];
 for(const [tex,label] of maps)if(tex)tex.setName(id+' '+label);
 addRig(doc,node,prim,spec,weights,basis);
 if(!process.env.SKIP_MASTER){
  tangents(doc,prim);
  await io.write(join(master,id+'.glb'),doc);
  prim.getAttribute('TANGENT').dispose();
 }
 const count=spec.fit.faces || (id.includes('rockhopper')||['macaroni','royal','snares','fiordland','erect-crested'].includes(id)?86000:60000);
 const [n,err]=reduce(prim,count);soften(prim);tangents(doc,prim);
 for(const [tex,name,side,quality] of maps){
   if(!tex)continue;
   const pixels=await sharp(tex.getImage(),{limitInputPixels:100000000}).resize(side,side,{fit:'inside',withoutEnlargement:true}).jpeg({quality,mozjpeg:true,chromaSubsampling:'4:4:4'}).toBuffer();
   tex.setImage(pixels).setMimeType('image/jpeg');
 }
 // Retain unquantised weights and positions for the final contour layer.
 if(process.env.BASE_WEB){
  await mkdir(process.env.BASE_WEB,{recursive:true});
  await io.write(join(process.env.BASE_WEB,id+'.glb'),doc);
  console.log(id,originalTriangles,'->',n,'base faces');
  return;
 }
 // The geometry is delivered with its rest pose in metres.
 await doc.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:15,quantizeNormal:12,quantizeTexcoord:14,quantizeWeight:8}));
 const web=await io.writeBinary(doc);
 const target=join(root,'atlas','model-'+id+'.glb');
 await writeFile(target,web);
 console.log(id,originalTriangles,'->',n,'faces',err.toFixed(6),Math.round(web.length/1024)+' KiB');
}
for(const id of specimens.length?specimens:Object.keys(profile.credits))await build(id);

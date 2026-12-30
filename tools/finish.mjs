import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {NodeIO,Logger} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {meshopt} from '@gltf-transform/functions';
import {MeshoptEncoder, MeshoptDecoder} from 'meshoptimizer';
import {shoulders} from './shoulders.mjs';
import {coat} from './coat.mjs';
import profile from './profile.cjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [base,master,...args]=process.argv.slice(2);
const out=resolve(process.env.MODEL_DIR||join(root,'atlas'));
if(!base||!master)throw Error('Base directory with master/ and web/ subfolders, and final master directory required');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
await mkdir(out,{recursive:true});await mkdir(master,{recursive:true});
for(const id of args.length?args:Object.keys(profile.credits)){
 for(const high of process.env.LIGHT_ONLY?[false]:process.env.MASTER_ONLY?[true]:[false,true]){
  const doc=await io.read(join(base,high?'master':'web',id+'.glb'));doc.setLogger(new Logger(Logger.Verbosity.ERROR));
  const r=doc.getRoot(),meta={...r.getExtras(),...profile.credits[id]};
  r.setExtras(meta);r.listNodes().find(n=>n.getMesh()).setExtras(meta);
  shoulders(doc,id);
  const count=process.env.UNFEATHERED?0:await coat(doc,id,high);
  if(!high)await doc.transform(meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:15,quantizeNormal:12,quantizeTexcoord:14,quantizeColor:10,quantizeWeight:8}));
  const file=high?join(master,id+'.glb'):join(out,'model-'+id+'.glb');
  const bytes=await io.writeBinary(doc);await writeFile(file,bytes);
  console.log(id,high?'master':'web',count,Math.round(bytes.byteLength/1024)+' KiB');
 }
}

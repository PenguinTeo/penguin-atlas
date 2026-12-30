// Validate the exported skin in physical units, independently of the site.
// Read accessor values, inverse bind matrices and animation targets from each
// GLB. Test the feet, shoulders, loop and actual spread at nine points in time.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import {Matrix4,Vector3,Quaternion} from 'three';
import {writeFile,mkdir} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import assert from 'node:assert/strict';
import data from './profile.cjs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const [folder,out,...only]=process.argv.slice(2);
assert(folder&&out,'Usage: node tools/pose-audit.mjs MODELS_DIR REPORT.json [species ...]');
await MeshoptDecoder.ready;
const all={};
const ms=v=>Math.round(v*1000000)/1000;
const times=[0,.2125,.425,.6375,.85,1.075,1.30,1.725,2.15];
// Meshopt may reorder individual vertices. Test the primitives through their
// actual indices. Each isolated feather should share a rigid skin assignment
// across its corners, with both flippers represented.
function featherCheck(prim,groups){
 const p=prim.getAttribute('POSITION').getArray();
 const j=prim.getAttribute('JOINTS_0').getArray(),w=prim.getAttribute('WEIGHTS_0').getArray();
 const faces=prim.getIndices().getArray();
 assert.equal(p.length,groups*12);assert.equal(faces.length,groups*6);
 const scale=w instanceof Uint8Array?255:w instanceof Uint16Array?65535:1;
 let zero=0,one=0,two=0;
 for(let i=0;i<p.length;i++)assert(Number.isFinite(p[i]));
 for(let i=0;i<faces.length;i+=3){
   const l=faces[i]*4,r=faces[i+1]*4,u=faces[i+2]*4;
   assert(l!==r&&l!==u&&r!==u);
   let sum=0,wing=0;
   for(let k=0;k<4;k++){
    const joint=j[l+k],val=w[l+k];sum+=val;
    assert(joint<3&&joint===j[r+k]&&joint===j[u+k]);
    assert(val===w[r+k]&&val===w[u+k]);
    if(val>.05*scale&&joint>0)wing=joint;
   }
   assert(Math.abs(sum/scale-1)<.0001);
   if(wing===1)one++;else if(wing===2)two++;else zero++;
 }
 assert(one>10&&two>10&&zero>100);
 assert((one|two|zero)%2===0);
 return {featherGroups:groups,movingFlipperGroups:[one/2,two/2],bodyGroups:zero/2};
}
async function assess(id){
 const r=(await io.read(join(folder,(process.env.WEB?'model-':'')+id+'.glb'))).getRoot();
 const prim=r.listMeshes()[0].listPrimitives()[0],skin=r.listSkins()[0];
 const joints=skin.listJoints(),animation=r.listAnimations()[0],restMatrices=joints.map((j,i)=>
   new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(i,[])));
 const channels=animation.listChannels();
 const matrices=times.map(t=>{
    const worlds=joints.map(n=>new Matrix4().fromArray(n.getMatrix()));
    for(const channel of channels){
      const bone=channel.getTargetNode(),sampler=channel.getSampler();
      const s=sampler.getInput().getArray(),rot=sampler.getOutput();
      const end=s.findIndex((sec,i)=>i>0&&sec>=t);
      const j=end===-1?s.length-1:end;
      const start=new Quaternion().fromArray(rot.getElement(j-1,[]));
      const finish=new Quaternion().fromArray(rot.getElement(j,[]));
      const q=start.slerp(finish,Math.min(1,Math.max(0,(t-s[j-1])/(s[j]-s[j-1])))).normalize();
      worlds[joints.indexOf(bone)].compose(new Vector3().fromArray(bone.getTranslation()),q,new Vector3(1,1,1));
    }
    return worlds.map((m,i)=>m.multiply(restMatrices[i]));
 });
 const positions=prim.getAttribute('POSITION'),indices=prim.getAttribute('JOINTS_0'),weights=prim.getAttribute('WEIGHTS_0');
 const n=positions.getCount();
 const p=new Vector3(),q=new Vector3(),a=new Vector3(),atRest=new Vector3(),wt=[],ij=[];
 const stats=times.map(seconds=>({seconds,minX:Infinity,maxX:-Infinity,lowest:Infinity,highest:-Infinity,footDelta:0,delta:0}));
 const shift=[0,0,0],affected=[0,0,0];
 const height=data.credits[id].referenceCm/100;
 const v=[],photos=[new Float32Array(n*3),new Float32Array(n*3)];
 let invalid=0,anchors=0,maxWeightError=0;
 for(let i=0;i<n;i++){
   p.fromArray(positions.getElement(i,v));indices.getElement(i,ij);weights.getElement(i,wt);
   maxWeightError=Math.max(maxWeightError,Math.abs(1-wt[0]-wt[1]-wt[2]-wt[3]));
   for(let j=0;j<4;j++)if(wt[j]>.02)affected[ij[j]]++;
   for(let t=0;t<times.length;t++){
     q.set(0,0,0);
     for(let j=0;j<4;j++)if(wt[j])q.addScaledVector(a.copy(p).applyMatrix4(matrices[t][ij[j]]),wt[j]);
     if(!t){atRest.copy(q);if(q.y<.12*height)anchors++}
     if(t===0||t===4)q.toArray(photos[t===0?0:1],3*i);
     const ss=stats[t],d=q.distanceTo(atRest);
     if(!Number.isFinite(q.x+q.y+q.z+d))invalid++;
     ss.minX=Math.min(ss.minX,q.x);ss.maxX=Math.max(ss.maxX,q.x);
     ss.lowest=Math.min(ss.lowest,q.y);ss.highest=Math.max(ss.highest,q.y);
     ss.delta=Math.max(ss.delta,d);
     if(atRest.y<.12*height)ss.footDelta=Math.max(ss.footDelta,d);
     if(t===4)for(let j=0;j<4;j++)if(wt[j]>.024)shift[ij[j]]=Math.max(shift[ij[j]],d);
   }
 }
 // Edge stretch at full articulation. Count only edges long enough that
 // quantisation noise is small relative to their original length.
 const faces=prim.getIndices().getArray(),dist=(m,i,j)=>Math.hypot(m[3*i]-m[3*j],m[3*i+1]-m[3*j+1],m[3*i+2]-m[3*j+2]);
 let edges=0,large=0,maxEdge=0;
 for(let i=0;i<faces.length;i++){
   const l=faces[i],k=faces[i%3===2?i-2:i+1];
   const from=dist(photos[0],l,k);
   if(from<.0015*height)continue;
   const to=dist(photos[1],l,k);
   if(to>from*2.5&&to>height*.018)large++;
   maxEdge=Math.max(maxEdge,to-from);edges++;
 }
 const h=stats[0].highest-stats[0].lowest;
 const foot=Math.max(...stats.map(s=>s.footDelta));
 const error=ms(Math.abs(h-height));
 const off=ms(Math.abs(stats[0].lowest));
 const plumage=featherCheck(r.listMeshes()[0].listPrimitives()[1],r.getExtras().featherGroups);
 const record={id,invalid,plumage,vertices:n,affected,anchors,weightSumError:+maxWeightError.toFixed(7),heightMm:ms(h),heightErrorMm:error,baseOffsetMm:off,
   footDriftMm:ms(foot),loopDriftMm:ms(stats.at(-1).delta),wingTravelMm:shift.slice(1).map(ms),maxEdgeDeltaMm:ms(maxEdge),largeStretch:large,edgesTested:edges,
   spansMm:stats.map(s=>ms(s.maxX-s.minX)),times};
 const checks=[invalid===0,anchors>1,foot<.0001,error<1.5,off<1.5,maxWeightError<.0001,stats.at(-1).delta<.0001,shift.slice(1).every(d=>d>.04*height),affected.slice(1).every(x=>x>90)];
 record.passed=checks.every(Boolean);
 console.log(id,record.passed?'OK':'CHECK',record.heightErrorMm,record.footDriftMm,record.wingTravelMm.map(Math.round).join('/'),large,ms(maxEdge));
 return record;
}
for(const id of only.length?only:Object.keys(data.credits))all[id]=await assess(id);
await mkdir(dirname(resolve(out)),{recursive:true});
await writeFile(out,JSON.stringify(all,null,2));
if(!Object.values(all).every(r=>r.passed))process.exitCode=1;

const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const file of ['data','bounds','height','evidence'])vm.runInContext(readFileSync(join(__dirname,'../atlas/js-'+file+'.js'),'utf8'),ctx);
const {Atlas,PenguinScale,FieldEvidence}=ctx;
const credits=Object.fromEntries(Atlas.species.map(b=>[b.slug,FieldEvidence.credits(b)]));
module.exports={Atlas,PenguinScale,FieldEvidence,credits};

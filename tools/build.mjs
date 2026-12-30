// Rebuild the local Three.js viewer. Site deployment only needs atlas/.
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../',import.meta.url));
const licenses=await Promise.all(['three/LICENSE','meshoptimizer/LICENSE.md'].map(x=>readFile(cwd+'node_modules/'+x,'utf8')));
const poses=JSON.parse(await readFile(cwd+'model/fit.json','utf8'));
const cameras=Object.fromEntries(Object.entries(poses).map(([k,v])=>[k,[v.hero,v.head,v.crop??.72,v.side??(v.head>0?90:-90)]]));
// For independent material checks we also support a plain PBR render,
// without the viewer's optional directional microstructure and glint.
const bare=!!process.env.PBR_ONLY;
await build({
 absWorkingDir:cwd,entryPoints:['model/viewer.js'],outfile:bare?'.qa/viewer-pbr.js':'atlas/js-flock.js',
 define:{ATLAS_CAMERAS:JSON.stringify(cameras),BARE_PBR:JSON.stringify(bare)},banner:{js:'/*!\n'+licenses.join('\n')+'\n*/'},
 bundle:true,format:'iife',globalName:'Flock',minify:true,target:['safari16','chrome102','firefox110']
});

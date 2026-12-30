// Repackage the static site as a single local file. Assets are decoded
// on demand, never fetched remotely. Keep the same render and export code.
import {readFile,readdir,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const site=join(root,'atlas'),out=resolve(process.argv[2]||join(root,'.qa','企鹅图鉴.html'));
const get=(s,encoding='utf8')=>readFile(join(site,s),encoding);
const icon='data:image/png;base64,'+await get('icons-penguin.png','base64');
const css=await get('type.css')+'\n'+await get('style.css');
let html=await get('index.html');
const tags=Array.from(html.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g));
if(tags.length!==9)throw Error('Check script order in index.html');
html=html.replace('<link rel="stylesheet" href="./type.css">','').replace(/<script defer[^>]+><\/script>\s*/g,'')
 .replace(/(?:\.\/)?icons-penguin.png/g,icon)
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>')
 .replace(/<\/body>[\s\S]*$/,'');
const script=src=>'<script>'+src.replace(/<\/script/ig,'<\\/script')+'</script>\n';
const pieces=[html];
const files=(await readdir(site)).filter(n=>/\.(glb|webp|png)$/.test(n)).sort();
for(const file of files) {
 if(!/^[-a-z0-9_.]+$/i.test(file))throw Error('Unexpected filename '+file);
 const data=await get(file,'base64');
 pieces.push(`<script id="bin-${file}" type="application/octet-stream">${data}</script>\n`);
}
pieces.push(script(`(()=>{
 'use strict';
 const urls=new Map();
 function bytes(name) {
   const tag=document.getElementById('bin-'+name);
   if(!tag)throw Error('Missing local file '+name);
   const text=tag.textContent;
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text);
   const raw=atob(text),array=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)array[i]=raw.charCodeAt(i);
   return array;
 }
 window.penguinAsset=path=>{
   const name=path.replace('/','-');
   if(!urls.has(name)){
     const type=name.endsWith('.png')?'image/png':'image/webp';
     urls.set(name,URL.createObjectURL(new Blob([bytes(name)],{type})));
   }
   return urls.get(name);
 };
 window.readAtlasModel=async id=>bytes('model-'+id+'.glb').buffer;
 if(!location.hash)history.replaceState(null,'','#studio');
})();`));
for(const [,name] of tags)pieces.push(script(await get(name)));
pieces.push('</body></html>\n');
await mkdir(dirname(out),{recursive:true});
await writeFile(out,pieces.join(''));
console.log(out,files.length,'embedded assets',Math.round((await stat(out)).size/104857.6)/10,'MiB');

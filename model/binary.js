import {MeshoptDecoder} from 'meshoptimizer/decoder';

// The online build fetches only the active bird. The file edition provides
// embedded binary data on demand, so a file:// origin needs no server.
let last;
export async function binary(id,signal) {
  if(!window.Atlas.species.some(b=>b.slug===id))throw Error('Unknown species');
  if(last?.id===id)return last.data;
  let data;
  if(window.readAtlasModel) data=await window.readAtlasModel(id,signal);
  else {
    const res=await fetch('model-'+id+'.glb',{signal});
    if(!res.ok)throw Error('Model HTTP '+res.status);
    data=await res.arrayBuffer();
  }
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  const view=new DataView(data);
  if(view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==data.byteLength)throw Error('Invalid GLB');
  last={id,data};
  return data;
}

// Decode the compressed buffer views for a portable download, retaining
// the rig, unmodified PBR textures, animation and embedded source details.
// Blender and asset viewers do not all have a meshopt decoder installed.
export async function exportModel(id) {
  const data=await binary(id),header=new DataView(data);
  const length=header.getUint32(12,true),offset=length+28;
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,length)));
  const key='EXT_meshopt_compression';
  if(!json.extensionsUsed?.includes(key))return new Blob([data],{type:'model/gltf-binary'});
  await MeshoptDecoder.ready;
  const chunks=[];let start=0;
  for(const v of json.bufferViews){
    const ext=v.extensions?.[key];
    let bytes;
    if(ext){
      const src=new Uint8Array(data,offset+(ext.byteOffset||0),ext.byteLength);
      bytes=new Uint8Array(ext.count*ext.byteStride);
      MeshoptDecoder.decodeGltfBuffer(bytes,ext.count,ext.byteStride,src,ext.mode,ext.filter);
      delete v.extensions[key];
      if(!Object.keys(v.extensions).length)delete v.extensions;
    }else bytes=new Uint8Array(data,offset+(v.byteOffset||0),v.byteLength);
    v.buffer=0;v.byteOffset=start;v.byteLength=bytes.byteLength;
    const pad=new Uint8Array((4-bytes.byteLength%4)%4);
    chunks.push(bytes,pad);start+=bytes.byteLength+pad.length;
  }
  json.buffers=[{byteLength:start}];
  for(const field of ['extensionsUsed','extensionsRequired']){
    json[field]=json[field].filter(x=>x!==key);
    if(!json[field].length)delete json[field];
  }
  const js=new TextEncoder().encode(JSON.stringify(json)),pad=new Uint8Array((4-js.length%4)%4).fill(32);
  const size=js.length+pad.length;
  const h=new Uint32Array([0x46546c67,2,28+size+start,size,0x4e4f534a]),bin=new Uint32Array([start,0x004e4942]);
  return new Blob([h,js,pad,bin,...chunks],{type:'model/gltf-binary'});
}

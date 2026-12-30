from pathlib import Path
import json,struct,numpy as np
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
def load(slug,path='tripo/'):
 d=Path(path+slug+'.glb').read_bytes();n=struct.unpack_from('<I',d,12)[0]
 g=json.loads(d[20:20+n]);z=28+n
 a=g['meshes'][0]['primitives'][0]; A=a['attributes']
 def attr(j):
  ac=g['accessors'][j];p=z+g['bufferViews'][ac['bufferView']].get('byteOffset',0)+ac.get('byteOffset',0)
  shape={'VEC3':3,'VEC2':2,'VEC4':4,'SCALAR':1}[ac['type']]
  dtype=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1'}[ac['componentType']])
  stride=g['bufferViews'][ac['bufferView']].get('byteStride',shape*dtype.itemsize)
  return np.ndarray((ac['count'],shape),dtype=dtype,buffer=d,offset=p,strides=(stride,dtype.itemsize))
 v=attr(A['POSITION']).copy()
 return v,attr(a['indices']).reshape(-1,3),attr(A['TEXCOORD_0']),attr(A['NORMAL'])
def orient(v,angle=-90):
 y=np.deg2rad(angle);c=np.cos(y);s=np.sin(y)
 rot=np.array([[c,0,-s],[0,1,0],[s,0,c]])
 v=v@rot
 low=v.min(0);hi=v.max(0)
 return (v-(hi+low)/2)/(hi[1]-low[1])+[0,0.5,0]
def weld(v,f):
 vv,ind=np.unique((v*1e6).round().astype(np.int32),axis=0,return_inverse=True)
 return vv/1e6,ind[f],ind
def groups(v,f):
 m=coo_matrix((np.ones(f.size,np.int8),(f.flatten(),f[:,[1,2,0]].flatten())),shape=(len(v),len(v)))
 return connected_components(m,directed=False)[1]
def info(slug):
 v,f,uv,n=load(slug);v=orient(v);v,f,ind=weld(v,f)
 g=groups(v,f);sizes=np.bincount(g)
 print(slug,len(v),len(f),len(sizes),'components:',np.sort(sizes)[-10:])
 for i in np.argsort(sizes)[::-1][:4]:
  p=v[g==i];print(len(p),p.min(0).round(3),p.max(0).round(3))
 for h in [.025,.10,.22,.30,.37,.44,.50,.56,.62,.66,.7,.74,.78,.82,.86,.9,.94]:
  use=(abs(v[:,1]-h)<.012)
  faces=f[use[f].all(1)]
  adj,fi=np.unique(faces,return_inverse=True)
  p=v[adj];g=groups(p,fi.reshape(-1,3));counts=np.bincount(g)
  print('%.3f'%h, ' '.join('x%.3f..%.3f z%.3f..%.3f'%(p[g==i,0].min(),p[g==i,0].max(),p[g==i,2].min(),p[g==i,2].max()) for i in np.argsort(counts)[::-1][:5] if counts[i]>40))
if __name__=='__main__':
 import sys
 for slug in sys.argv[1:]:info(slug)

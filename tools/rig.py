"""Fit two flipper joints to each posed mesh, distances in adult heights.

Each shoulder and tip is measured on the individual mesh. Work on a welded
graph so UV cuts have no effect on the influence of the two flipper bones.
The torso is protected by a geodesic cut and a short smooth falloff.
"""
from pathlib import Path
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from geometry import load,orient,weld
import numpy as np, sys,json
BASE=Path(__file__).resolve().parents[1]
settings=json.loads((BASE/'model/fit.json').read_text())
def smooth(x):
 x=np.clip(x,0.,1.)
 return x*x*(3.-2.*x)
def fit(slug,folder,dest):
 v,f,uv,n=load(slug,str(folder)+'/')
 cfg=settings[slug]
 dest.mkdir(exist_ok=True,parents=True)
 if cfg.get('separate'):
  from separate import separate
  v,f,wing=separate(v,f,uv,n,dest,slug)
 v=orient(v,cfg['forward'])
 vv,faces,remap=weld(v,f)
 e=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
 # The input is oriented. Deduplicate edges in a binary graph first.
 m=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(vv),len(vv))).tocsr()
 m=m.maximum(m.T).tocoo()
 m.data=np.linalg.norm(vv[m.row]-vv[m.col],axis=1)
 mat=m.tocsr()
 arms=[];w=np.zeros((len(vv),2))
 for j,(root,tip,*params) in enumerate(cfg['arms']):
  opts=params[0] if params else {}
  a,b=np.array(root),np.array(tip)
  direction=b-a
  length=np.linalg.norm(direction)
  unit=direction/length
  vec=vv-a
  along=vec@unit
  away=np.linalg.norm(vec-along[:,None]*unit,axis=1)
  index=np.linalg.norm(vv-b,axis=1).argmin()
  # A distal cross section whose component contains the measured tip. The
  # other side of the cut can be very close in space but distant on the mesh.
  cut=opts.get('cut',.116)
  allowed=(along>cut)&(away<opts.get('radius',.17))
  sel=np.flatnonzero(allowed)
  labels=connected_components(mat[sel,:][:,sel],directed=False)[1]
  loc=np.searchsorted(sel,index)
  if loc>=len(sel) or sel[loc]!=index:raise ValueError((slug,'tip missing',j))
  distal=sel[labels==labels[loc]]
  distal=distal[along[distal]<length+.066]
  if len(distal)<120:raise ValueError((slug,'flipper not found',j,len(distal)))
  # Dijkstra from the cut, not the tip. Plateau is rigid so feather patterns
  # do not crawl. The upper shoulder has a short, smooth transition.
  soften=opts.get('soft',.084)
  far=dijkstra(mat,indices=distal,min_only=True,limit=cut+soften)
  influence=smooth((cut+soften-far-opts.get("offset",0))/(soften*2.1))*smooth((along+soften)/(soften*2.05))
  influence*=smooth((opts.get('radius',.17)-away)/.060)
  if 'anchor' in opts:
   # Below the armpit, the trunk and flipper are distinct components.
   # Keep the trunk still even if a secondary contact is close to the cut.
   low=np.flatnonzero(vv[:,1]<opts['anchor'])
   labels=connected_components(mat[low,:][:,low],directed=False)[1]
   trunk=low[labels==np.argmax(np.bincount(labels))]
   if index in trunk:raise ValueError((slug,'axilla too high'))
   border=trunk[vv[trunk,1]>opts['anchor']-.14]
   distance=dijkstra(mat,indices=border,min_only=True,limit=.106)
   distance[trunk]=0
   influence*=smooth(distance/.093)
  if opts.get('cap'):
   # Weights on the inner and outer face of the same fin must match.
   selection=np.zeros(len(vv));np.maximum.at(selection,remap,wing)
   influence=smooth((a[1]+.017-vv[:,1])/.056)*selection*(vv[:,0]*a[0]>0)
  w[:,j]=influence
  target=opts.get('target',[-1 if j==0 else 1,-.22,-.14])
  t=np.array(target,dtype=np.float64);t/=np.linalg.norm(t)
  # Shortest rotation of the original flipper axis to a lateral pose.
  q=np.r_[np.cross(unit,t),1+unit@t];q/=np.linalg.norm(q)
  arms.append({'pivot':root,'rotation':q.tolist()})
  if 'rest' in opts:
   t=np.array(opts['rest'],dtype=np.float64);t/=np.linalg.norm(t)
   q0=np.r_[np.cross(unit,t),1+unit@t];q0/=np.linalg.norm(q0)
   arms[-1]['initial']=q0.tolist()
  print(slug,j,len(distal),'rigid',int((influence>.97).sum()),'%.1f°'%(2*np.degrees(np.arccos(q[-1]))),'x range',vv[distal,0].min().round(3),vv[distal,0].max().round(3))
 if np.min(w.max(axis=0))<.9 or np.max(w.sum(axis=1))>1.01:raise ValueError('bone weights')
 dest.mkdir(exist_ok=True,parents=True)
 data={'arms':arms,'fit':cfg}
 (dest/(slug+'.json')).write_text(json.dumps(data,indent=2))
 weights=w[remap]
 if cfg.get('separate'):
  # Coincident points on opposite sides of a cut share a welded index.
  # Restore shell membership before writing actual per-vertex weights.
  for j,arm in enumerate(cfg['arms']):
   if len(arm)>2 and arm[2].get('cap'):weights[~wing,j]=0
 (np.clip(weights,0.,1.)*255).round().astype(np.uint8).tofile(dest/(slug+'.weights'))
if __name__=='__main__':
 for slug in sys.argv[3:] or settings.keys():fit(slug,Path(sys.argv[1]),Path(sys.argv[2]))

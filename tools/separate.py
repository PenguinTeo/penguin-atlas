"""Open the axilla of the Fiordland and Macaroni meshes where the wings touch the sides.

Some source flippers are welded to feathers on the trunk. Cut on a shaped
lateral surface, retain both shells, interpolate the original UV at each new
edge, and cap the occluded surfaces in a dedicated strip of the atlas.
Measurements here are fractions of the pose's original full height.
"""
from collections import defaultdict
import numpy as np
import mapbox_earcut
from scipy.spatial import cKDTree
from geometry import orient
def ramp(t):
    u=np.clip(t,0,1)
    return u*u*(3-2*u)
def tawaki(y,z):
    return np.interp(y,[0,.155,.222,.301,.377,.411,.472,.550,.58,.59,.62,.645,.66,1],
          [.33,.263,.225,.219,.211,.205,.193,.176,.173,.174,.188,.221,.29,.31])
def separate(v,f,uv,n,work,slug):
    p=orient(v)
    norm=n[:,[2,1,0]]*[-1,1,1]
    def boundary(y,z):
        if slug!='macaroni':return tawaki(y,z)
        # The right inner flipper touches the flank in several small patches.
        base=np.interp(y,[0,.22,.29,.365,.390,.415,.440,.465,.49,.515,.540,.552,.572,.59,.62,1],
                        [.31,.239,.214,.211,.209,.206,.203,.2,.195,.19,.184,.183,.192,.216,.27,.32])
        return base+.009*ramp((.116-z)/.063)
    s=np.abs(p[:,0])-boundary(p[:,1],p[:,2])
    if slug=='macaroni':s[p[:,0]<0]=-1
    outer=s>0
    crosses=outer[f].any(1)&~outer[f].all(1)
    faces=f[~crosses].tolist()
    original=np.column_stack([p,norm,uv[:,0]*.875,uv[:,1]])
    verts=[]
    flags=[]
    uv_edge={}
    curves=defaultdict(list)
    nodes={}
    length=len(v)
    def append(a,wing):
        verts.append(a);flags.append(wing)
        return length+len(verts)-1
    def meet(i,j,wing):
        if i>j:i,j=j,i
        key=(i,j,wing)
        if key not in uv_edge:
            t=s[i]/(s[i]-s[j])
            pos=original[i]+t*(original[j]-original[i])
            pos[3:6]/=max(np.linalg.norm(pos[3:6]),1e-8)
            loc=tuple(np.rint(pos[:3]*1e7).astype(int))
            nodes[loc]=pos[:3]
            uv_edge[key]=append(pos,wing),loc
        return uv_edge[key]
    for tri in f[crosses]:
        for wing in [0,1]:
            poly=[];tips={}
            for a,b in zip(tri,np.roll(tri,-1)):
                if outer[a]==wing:poly.append(int(a))
                if outer[a]!=outer[b]:
                    k,loc=meet(a,b,wing);poly.append(k)
                    if not wing:tips[bool(outer[a])]=loc
            if not wing and tips[False]!=tips[True]:curves[tips[False]].append(tips[True])
            faces.append(poly[:3])
            if len(poly)>3:faces.append([poly[0],poly[2],poly[3]])
    loops=[]
    while curves:
        seed=next(iter(curves))
        isles=[seed];a=seed
        while True:
            if a not in curves:raise RuntimeError(('open edge',slug,a,len(isles)))
            b=curves[a].pop()
            if not curves[a]:del curves[a]
            if b==seed:break
            isles.append(b);a=b
        if len(isles)>2:loops.append(np.array([nodes[t] for t in isles]))
    print('Wing cut contours',len(loops),sorted(map(len,loops),reverse=True)[:9])
    # A constrained triangulation closes the two previously invisible
    # surfaces. Edges are then refined without introducing T junctions.
    for points in loops:
        side=np.sign(np.mean(points[:,0]))
        plane=points[:,1:].copy()
        tris=mapbox_earcut.triangulate_float64(plane,np.array([len(points)],np.uint32)).reshape(-1,3).astype(int)
        if len(tris)==0:continue
        count=len(plane)
        for _ in range(9):
            edges=np.sort(np.concatenate([tris[:,[0,1]],tris[:,[1,2]],tris[:,[2,0]]]),axis=-1)
            edges,freq=np.unique(edges,return_counts=True,axis=0)
            lengths=np.linalg.norm(plane[edges[:,0]]-plane[edges[:,1]],axis=1)
            keep=(lengths>.011)&(freq==2)
            if not np.any(keep):break
            # Each vertex participates in at most one bisection per pass.
            todo={};busy=set();new=[]
            for i in np.argsort(-lengths):
                if not keep[i]:continue
                a,b=edges[i]
                if a in busy or b in busy:continue
                busy.update([a,b])
                todo[a,b]=len(plane)+len(new)
                new.append((plane[a]+plane[b])/2)
            refined=[]
            for tri in tris:
                for i in range(3):
                    a,b,c=tri[i],tri[(i+1)%3],tri[(i+2)%3]
                    k=todo.get((min(a,b),max(a,b)))
                    if k is not None:refined.extend([[a,k,c],[k,b,c]]);break
                else:refined.append(tri)
            plane=np.vstack([plane,new])
            tris=np.array(refined)
        y,z=plane.T
        x=side*boundary(y,z)
        x[:count]=points[:,0]
        delta=cKDTree(points[:,1:]).query(plane)[0]
        for wing in (0,1):
            inside=ramp(delta/.039)
            nx=x+side*inside*(.002 if wing else -.002)
            xyz=np.column_stack([nx,plane])
            cap=tris.copy()
            if (side<0)^bool(wing):cap=cap[:,[0,2,1]]
            normal=np.zeros_like(xyz)
            abc=xyz[cap]
            vec=np.cross(abc[:,1]-abc[:,0],abc[:,2]-abc[:,0])
            for col in range(3):np.add.at(normal,cap[:,col],vec)
            bad=np.linalg.norm(normal,axis=1)<1e-14
            normal[bad]=[side*(1-2*wing),0,0]
            normal/=np.linalg.norm(normal,axis=1)[:,None]
            coords=np.column_stack([xyz,normal,.933+z*.23,.1+(y-.21)*1.68])
            offset=length+len(verts)
            faces.extend((cap+offset).tolist())
            verts.extend(coords);flags.extend([wing]*len(plane))
    data=np.vstack([original,verts]);wing=np.r_[outer,np.array(flags,dtype=bool)]
    y=data[:,1]
    # Keep the top of each shoulder anchored and form a narrow axillary gap.
    if slug=='macaroni':
        move=ramp((.522-y)/.143)*wing
        data[:,0]+=np.sign(data[:,0])*(.003*move)
    else:
        move=ramp((.564-y)/.253)*wing
        data[:,0]+=np.sign(data[:,0])*(.042*move)
        data[:,2]-=.010*move
    p=data[:,:3]
    # Inverse of the source orientation. Keep the original coordinate system.
    center=(v.max(0)+v.min(0))*.5
    raw=(p-[0,.5,0])[:,[2,1,0]]*[1,1,-1]*(v[:,1].max()-v[:,1].min())+center
    f=np.array(faces,dtype=np.uint32)
    base=str(work/slug)+'.'
    for suffix,array in [('pos',raw),('norm',data[:,[5,4,3]]*[1,1,-1]),('uv',data[:,6:8])]:
        array.astype('<f4').tofile(base+suffix)
    f.astype('<u4').tofile(base+'ids')
    return raw,f,wing

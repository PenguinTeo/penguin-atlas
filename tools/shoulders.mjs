import {Quaternion} from 'three';
// Offsets in adult heights, followed by the fraction of the full arc. The
// goal is a relaxed display. A straight 90-degree sweep pinches the axilla
// in these individual poses. Anchor a cut or already raised arm in place.
const fits={
  emperor:[.014,-.018,.78],king:[.017,-.015,.77],
  adelie:[.018,-.011,.76],chinstrap:[.016,-.011,.72],gentoo:[.010,-.008,.81],
  little:[.012,-.011,.78],african:[.016,-.018,.74],galapagos:[.014,-.012,.76],
  humboldt:[.019,-.012,.72],magellanic:[.016,-.012,.75],
  'yellow-eyed':[.017,-.017,.74],macaroni:[0,0,.77],royal:[.012,-.006,.82],
  fiordland:[0,0,.76],snares:[.014,-.018,.74],'erect-crested':[.015,-.014,.75],
  'northern-rockhopper':[[.013,-.013,.79],[0,0,.95]],
  'eastern-rockhopper':[.012,-.014,.79]
};
// Keep the existing Western Rockhopper rest correction and the geometry
// of every folded pose. Apply the same change to the skin bind transform.
export function shoulders(doc,id){
 const fit=fits[id];
 if(!fit)return;
 const r=doc.getRoot(),h=r.getExtras().referenceCm/100;
 const skin=r.listSkins()[0],bind=skin.getInverseBindMatrices();
 for(const channel of r.listAnimations()[0].listChannels()){
   const bone=channel.getTargetNode(),idx=skin.listJoints().indexOf(bone);
   const [x,y,f]=Array.isArray(fit[0])?fit[idx-1]:fit;
   const [a,b,z]=bone.getTranslation(),t=[a+h*x*(idx===1?-1:1),b+h*y,z];
   bone.setTranslation(t);
   const ib=bind.getElement(idx,[]);ib[12]=-t[0];ib[13]=-t[1];bind.setElement(idx,ib);
   const values=channel.getSampler().getOutput();
   const full=new Quaternion().fromArray(values.getElement(1,[]));
   const target=new Quaternion().fromArray(values.getElement(0,[])).slerp(full,f).normalize();
   for(const key of [1,2])values.setElement(key,target.toArray());
 }
}

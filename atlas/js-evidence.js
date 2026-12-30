/* Penguin Atlas – the numbers below refer to the source list of the same
   species in js-data.js (zero based). Photo credits belong to each image.
   Keep references for a claim separate from provenance of the 3D asset. */
window.FieldEvidence = (() => {
  'use strict';
  const revision = '0881d7281775089571e569af44b3c2d37588315c';
  const upstream = 'https://github.com/PenguinTeo/penguin-atlas';
  const checklist = 'https://www.avilist.org/checklist/v2026/';
  const split = 'https://www.birds.cornell.edu/clementschecklist/updates-and-corrections-october-2025';
  const decision = 'https://forums.birdlife.org/wp-content/uploads/2026/02/Red_List_status_changes_2026.1.pdf#page=1';
  const tripo = 'https://developers.tripo3d.ai/en/models/v3-5';
  const assessments = {
    "emperor": "10.83278/IUCN.UK.2026-2.RLTS.T22697752A197622453",
    "king": "10.2305/IUCN.UK.2020-3.RLTS.T22697748A184637776.en",
    "adelie": "10.2305/IUCN.UK.2020-3.RLTS.T22697758A157660553.en",
    "galapagos": "10.2305/IUCN.UK.2020-3.RLTS.T22697825A182729677.en",
    "humboldt": "10.2305/IUCN.UK.2020-3.RLTS.T22697817A182714418.en",
    "magellanic": "10.2305/IUCN.UK.2020-3.RLTS.T22697822A157428850.en",
    "macaroni": "10.2305/IUCN.UK.2020-3.RLTS.T22697793A184720991.en",
    "fiordland": "10.2305/IUCN.UK.2020-3.RLTS.T22697776A182279725.en",
    "snares": "10.2305/IUCN.UK.2018-2.RLTS.T22697782A132602343.en",
    "northern-rockhopper": "10.2305/IUCN.UK.2020-3.RLTS.T22734408A184698049.en",
    "eastern-rockhopper": "10.83278/IUCN.UK.2026-2.RLTS.T22734403A303940548",
    "chinstrap": "10.2305/IUCN.UK.2020-3.RLTS.T22697761A184807209.en",
    "gentoo": "10.2305/IUCN.UK.2020-3.RLTS.T22697755A157664581.en",
    "little": "10.2305/IUCN.UK.2020-3.RLTS.T22697805A202126091.en",
    "african": "10.2305/IUCN.UK.2024-2.RLTS.T22697810A256021744.en",
    "yellow-eyed": "10.2305/IUCN.UK.2020-3.RLTS.T22697800A182703046.en",
    "royal": "10.2305/IUCN.UK.2022-1.RLTS.T22697797A210894343.en",
    "erect-crested": "10.2305/IUCN.UK.2020-3.RLTS.T22697789A131879000.en",
    "southern-rockhopper": "10.83278/IUCN.UK.2026-2.RLTS.T288194707A290229590"
  };
  const easternFact = 'https://datazone.birdlife.org/species/factsheet/eastern-rockhopper-penguin-eudyptes-filholi';
  // The fabrication record is a separate field from zoological sources.
  const changes = {
    emperor:['参照可见一侧补绘另一侧耳斑与下喙侧纹，减淡颈胸的黄色。','The far ear patch and bill stripe were reconstructed from the visible side. The yellow breast wash was softened.'],
    king:['补绘转头时被遮挡的橙色耳斑。','The orange patch hidden by the turn of the head was reconstructed.'],
    chinstrap:['沿原有颏线加深远侧褪淡的细纹。','The faint part of the original stripe on the far cheek was darkened.'],
    african:['补绘脸侧白纹和腹部斑点，调整背部羽色。斑点排列为示例。','The facial band, dark back and an illustrative arrangement of belly spots were restored.'],
    galapagos:['调整俯身的角度，补绘胸带与腹斑。','The forward lean was adjusted. The upper breast band and spots were illustrated.'],
    humboldt:['补绘腹部细小斑点，排列为示例。','Small spots on the breast were added as an illustrative pattern.'],
    magellanic:['校正背部误现的白色羽区，保留胸前两道黑带。','A spurious pale dorsal area was darkened. Both breast bands were retained.'],
    macaroni:['分开与躯干粘连的一侧鳍，补全内侧表面。头部视角避开长冠羽。','One flipper was separated from the flank. Its inner surface was reconstructed. The eye can be viewed past the long crest.'],
    fiordland:['分离与躯干相连的两片鳍，补全鳍内侧表面并调整背羽颜色。','Flippers were separated from the torso. Inner surfaces were completed and the back darkened.'],
    'yellow-eyed':['校正尾羽与足部的相对高度。','The relative height of the feet and tail feathers was adjusted.'],
    snares:['校正尾羽与足部的相对高度，补绘喙根的粉色裸皮。','The foot and tail alignment was adjusted and pink skin at the base of the bill was restored.'],
    'southern-rockhopper':['原立绘已经张开双鳍，另行设计收鳍姿势。','A folded pose was made for the outstretched wings in the source artwork.']
  };
  const extra = {
    african: [
      ['https://oulurepo.oulu.fi/items/32a0e8ae-f431-4456-ac1f-72174166edd6','奥卢大学开放论文','University of Oulu · open article'],
      ['https://sanccob.co.za/news/african-penguin-newly-classified-as-critically-endangered-as-breeding-pairs-fall-below-10000','南非海鸟保护基金会','SANCCOB']
    ]
  };
  // Identification views, secondary views, similar species, and supporting
  // references for morphology and natural history respectively.
  const observation = {
    emperor: ['耳斑与下喙','Ear patch & bill','颈胸渐变','Breast wash','front','king',[0],[2]],
    king: ['橙色耳斑','Orange patch','银灰背羽','Silver back','back','emperor',[0,3],[2,3]],
    adelie: ['白眼环','Eye ring','黑色喉部','Black throat','front','gentoo',[0,3],[2,3]],
    chinstrap: ['白脸黑帽','White face','颏下黑线','Chin stripe','front','adelie',[0],[2]],
    gentoo: ['橙喙与白眉','Orange bill','头顶白带','Crown band','above','adelie',[0,2],[2]],
    little: ['蓝灰头羽','Blue crown','蓝背白腹','Plumage','side','yellow-eyed',[0,3],[2,3]],
    african: ['眼上裸皮','Eye patch','腹斑与胸带','Belly spots','front','humboldt',[0],[2,'extra0']],
    galapagos: ['粉色下喙','Pink mandible','环脸白纹','Facial stripe','side','humboldt',[0,3],[2]],
    humboldt: ['粉色喙基','Bill base','宽黑胸带','Chest band','front','african',[0],[2]],
    magellanic: ['脸侧白纹','White crescent','两道黑带','Double band','front','african',[0,3],[2,3]],
    'yellow-eyed': ['浅黄虹膜','Pale iris','后颈黄带','Nape band','back','little',[0,2],[2]],
    macaroni: ['金橙冠羽','Orange crest','黑脸黑喉','Black throat','front','royal',[0,2],[2]],
    royal: ['额前羽冠','Forehead crest','浅色脸颊','Pale cheeks','front','macaroni',[0,2],[2]],
    fiordland: ['尖角黄眉','Pointed brow','眉羽走向','Crest profile','side','snares',[0,2],[2]],
    snares: ['喙根裸皮','Pink gape','粗厚上喙','Deep bill','side','fiordland',[0,2],[2]],
    'erect-crested': ['上扬冠羽','Raised crest','双侧羽冠','Paired fans','front','snares',[0,3],[2]],
    'northern-rockhopper': ['红眼与喙','Eye & bill','长冠羽','Long plumes','front','southern-rockhopper',[0,2,3],[2]],
    'southern-rockhopper': ['黑色喙基','Black gape','楔形黄眉','Wedge brows','front','eastern-rockhopper',[0],[0]],
    'eastern-rockhopper': ['粉白喙基','Pale gape','细黄眉','Slender brows','front','southern-rockhopper',[0],[0]]
  };
  const science = {
    humboldt: 'Coffin et al. · PLOS ONE, 2011 · 10.1371/journal.pone.0025002',
    chinstrap: 'Libourel et al. · Science, 2023 · 10.1126/science.adh0771',
    african: 'Baciadonna et al. · Animal Behaviour, 2024 · 10.1016/j.anbehav.2023.10.005',
    'erect-crested': 'Davis et al. · PLOS ONE, 2022 · 10.1371/journal.pone.0275106'
  };
  function forBird(b) {
    const [zh,en,zh2,en2,view,peer,marks,story]=observation[b.slug];
    const shared=PenguinScale.shared(b);
    const resolve = i => {
      if(typeof i==='string') return extra[b.slug][Number(i.slice(5))][0];
      return b.sources[i];
    };
    const doi='https://doi.org/'+assessments[b.slug];
    const status = b.slug==='emperor'?[b.sources[3],decision,b.sources[1]]:
      b.slug==='african'?[b.sources[1],resolve('extra1')]:shared?[decision,b.sources[2],b.sources[3]||easternFact]:[b.sources[1]];
    status.unshift(doi);
    const conflict=['magellanic','royal'].includes(b.slug);
    const note=conflict?['尺寸来源 Penguins International 仍列为近危。本页采用 BirdLife 在 IUCN 红色名录中给出的全球等级。','The measurements page at Penguins International lists Near Threatened. This guide uses BirdLife’s global category in the IUCN Red List.']:null;
    if(conflict)status.push(b.sources[0]);
    const paper= science[b.slug];
    const paperDoi=paper&&'https://doi.org/'+paper.split(' · ').pop();
    const sources=story.map(resolve);
    if(paperDoi)sources.unshift(paperDoi);
    const heightSource=shared?PenguinScale.groupRef:b.sources[0];
    return {
      id:b.slug,peer,doi,note,changes:changes[b.slug],views:[['head',zh,en],[view,zh2,en2]],
      appearance:marks.map(resolve),notes:sources,paper,paperDoi,
      metrics:[b.sources[0]],heightSource,
      ecology:[b.sources[0],...b.sources.filter((x,i)=>i!==0&&/nzbirdsonline|antarctica\.gov\.au|globalpenguinsociety|penguinsg\.org/.test(x))],
      status,extra:extra[b.slug]||[],
      reference:upstream+'/blob/'+revision+'/atlas/reunion-'+b.slug+'.webp',
      photoSources:b.pics.map(p=>({title:p.title,author:p.author,license:p.license,licenseUrl:p.licenseUrl,url:p.url})),
    };
  }
  // This travels with both the lightweight model and the downloadable archive.
  const feathers='https://www.antarctica.gov.au/about-antarctica/animals/penguins/';
  const emperorStudy='https://doi.org/10.1098/rspb.2015.2033';
  function credits(b) {
    const e=forBird(b), shared=PenguinScale.shared(b);
    return {
      commonName:b.en,chineseName:b.name,scientificName:b.scientific,
      source:'PenguinTeo / Penguin Atlas',upstream,revision,
      model:'Tripo H3.5 (v3.5-20261108), single-image reconstruction',
      modelReference:e.reference,modelDocumentation:tripo,plumageReferences:[feathers,emperorStudy],
      provenance:'AI illustration from the original atlas. The photographs below are identification references only. This is not a specimen scan.',
      taxonomy:checklist,appearance:e.appearance,fieldPhotographs:e.photoSources,
      assessment:{category:b.status,year:b.assessment,doi:e.doi,sources:e.status,note:e.note?.[1]},
      finishing:e.changes?.[1]||'Oriented, scaled and fitted with two individually articulated flippers.',
      finishingZh:e.changes?.[0]||'按物种调整朝向、比例和左右鳍关节。',
      notes:e.notes,paper:e.paper,biometrics:e.metrics,rangeAndDiet:e.ecology,
      referenceCm:PenguinScale.cm(b),measure:'Standing height',heightRangeCm:PenguinScale.range(b),
      heightSource:e.heightSource,sharedReference:shared,
      scaleNote:shared?'Pooled 45–55 cm height estimate for southern rockhoppers. The species account reports body length separately.':
        'Silhouette fitted to the rounded midpoint of the adult height reference. Pose and individual proportions are illustrative.'
    };
  }
  return {forBird,credits,feathers,emperorStudy,upstream,revision,checklist,split,decision,tripo,easternFact};
})();

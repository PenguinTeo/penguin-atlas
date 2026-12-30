import {Scene,OrthographicCamera,WebGLRenderTarget,ShaderMaterial,Mesh,PlaneGeometry,DoubleSide,MeshBasicMaterial} from 'three';

// Project the live, skinned body on the ice in the direction opposite the
// sun. A low-resolution alpha pass spreads with distance from the bird.
// Keep this pass out of the transparent plates and exported GLBs.
export function projection(renderer){
 const ink=new MeshBasicMaterial({color:0xffffff,side:DoubleSide,depthTest:false,depthWrite:false});
 const base={value:-1};
 ink.onBeforeCompile=program=>{
  program.uniforms.iceY=base;
  program.vertexShader='uniform float iceY;\n'+program.vertexShader.replace('#include <project_vertex>',`
    vec4 world = modelMatrix * vec4(transformed,1.0);
    float climb = max(0.0,world.y-iceY);
    world.x -= climb * .76;
    world.y = iceY - climb*.081 - world.z*.072;
    vec4 mvPosition = viewMatrix*world;
    gl_Position = projectionMatrix*mvPosition;`);
 };
 const rt=new WebGLRenderTarget(416,264,{depthBuffer:false,stencilBuffer:false});
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,0,2);
 const plane=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
   uniforms:{silhouette:{value:rt.texture},floorY:{value:0}},
   vertexShader:`varying vec2 vUv;
   void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform sampler2D silhouette;
   uniform float floorY;
   varying vec2 vUv;
   void main(){
    if(vUv.y>floorY+.11 || vUv.y<floorY-.175)discard;
    float offset=abs(vUv.x-.5);
    float radius=.0032+.022*offset;
    float shade=0.;
    for(int i=0;i<18;i++){
      float n=float(i),q=2.399963*n;
      vec2 delta=vec2(cos(q),sin(q))*sqrt((n+.5)/18.);
      shade+=texture2D(silhouette,vUv+delta*radius*vec2(.76,1.)).a;
    }
    float x=smoothstep(0.,.26,vUv.x)*smoothstep(0.,.048,vUv.y);
    float strength=.245-.115*smoothstep(.0,.385,offset);
    gl_FragColor=vec4(.087,.196,.333,x*strength*shade/18.);
   }`,depthTest:false,depthWrite:false,transparent:true
 }));
 plane.frustumCulled=false;scene.add(plane);
 return {
  draw(world,cam,level,detail){
   const previous=world.overrideMaterial,clear=renderer.autoClear;
   base.value=level;
   plane.material.uniforms.floorY.value=(level-cam.bottom)/(cam.top-cam.bottom);
   rt.setSize(416,Math.round(416*Math.min(1.5,(cam.top-cam.bottom)/(cam.right-cam.left))));
   const old=renderer.getRenderTarget();
   renderer.autoClear=false;
   try{
     if(detail)detail.visible=false;
     world.overrideMaterial=ink;
     renderer.setRenderTarget(rt);renderer.clear();renderer.render(world,cam);
     world.overrideMaterial=previous;
     if(detail)detail.visible=true;
     renderer.setRenderTarget(old);renderer.clear();renderer.render(scene,camera);
     renderer.render(world,cam);
   }finally{
     if(detail)detail.visible=true;
     world.overrideMaterial=previous;
     renderer.setRenderTarget(old);renderer.autoClear=clear;
   }
  },
  dispose(){plane.geometry.dispose();plane.material.dispose();ink.dispose();rt.dispose()}
 };
}

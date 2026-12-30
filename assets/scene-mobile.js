(()=>{
'use strict';
const mobileGL=!!window.effLite;const T=window.THREE,root=document.getElementById('stage'),canvasHost=document.getElementById('canvasHost');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=221;function random(){seed=seed*16807%2147483647;return (seed-1)/2147483646;}
function canvasTex(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function grain(base,light,dark){return canvasTex(mobileGL?256:512,mobileGL?512:1024,(c,w,h)=>{
 c.fillStyle=base;c.fillRect(0,0,w,h);
 for(let i=0;i<(mobileGL?400:4800);i++){let x=random()*w,y=random()*h,l=120+random()*h;c.strokeStyle=random()>.48?light:dark;c.globalAlpha=.045+random()*.13;c.lineWidth=.3+random()*1.6;c.beginPath();c.moveTo(x,y);
 for(let j=0;j<=12;j++){let yy=y+j*l/12;c.lineTo(x+Math.sin(yy*.009+x*.045)*2.8+Math.sin(yy*.023+x)*.7,yy)}c.stroke();}
 c.globalAlpha=1;
 });}
function stone(base,vein){return canvasTex(mobileGL?384:768,mobileGL?384:768,(c,w,h)=>{
 c.fillStyle=base;c.fillRect(0,0,w,h);
 for(let i=0;i<(mobileGL?4000:65000);i++){c.fillStyle=random()>.5?'rgba(255,255,255,.055)':'rgba(48,39,30,.035)';c.fillRect(random()*w,random()*h,1+random()*2,1+random()*2);}
 for(let i=0;i<34;i++){let y=random()*h;c.strokeStyle=vein;c.globalAlpha=.05+random()*.13;c.lineWidth=.5+random()*3;c.beginPath();c.moveTo(-40,y);c.bezierCurveTo(w*.25,y-90,w*.65,y+100,w+40,y-45);c.stroke();}
 c.globalAlpha=1;
 });}
const oakTex=grain('#806b55','#e2caab','#35281e'),walnutTex=grain('#61412f','#be8860','#291912'),ashTex=grain('#b5a58a','#eee1c8','#665a46'),smokeTex=grain('#4f473c','#b5a38b','#24221f');
const limestoneTex=stone('#ddd4c4','#8d8272'),quartzTex=stone('#d7c9b5','#88796a'),marbleTex=stone('#e5dfd2','#777975');
const fabricTex=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#cbc0ac';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){c.fillStyle=random()>.5?'rgba(255,255,255,.22)':'rgba(70,56,44,.12)';c.fillRect(x,y,2,2);}});
// Keep edges sharp on high-density mobile screens while bounding GPU memory.
const constrainedMobile=mobileGL&&((navigator.deviceMemory&&navigator.deviceMemory<=2)||!!navigator.connection?.saveData);
function scenePixelRatio(w,h){
 const pixels=Math.max(1,w*h), budget=mobileGL?1800000:4000000;
 const limit=mobileGL?(constrainedMobile?1.2:1.6):1.35;
 return Math.max(1,Math.min(devicePixelRatio||1,limit,Math.sqrt(budget/pixels)));
}
let renderer;
const rendererOptions={antialias:!constrainedMobile,alpha:false,powerPreference:mobileGL?'default':'high-performance'};
try{renderer=new T.WebGLRenderer(rendererOptions);}
catch(firstError){
 try{renderer=new T.WebGLRenderer({...rendererOptions,antialias:false});}
 catch(secondError){document.body.classList.add('fallback');window.dispatchEvent(new Event('atelier-fallback'));return;}
}
renderer.setPixelRatio(scenePixelRatio(canvasHost.clientWidth||390,canvasHost.clientHeight||600));renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
canvasHost.append(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.05,300);
const paper=new T.Color('#e8e5df'),interiorBG=new T.Color('#d8cfc1');scene.background=paper.clone();
function mat(color,roughness=.65,metalness=0,map=null,extra={}){
 return new T.MeshStandardMaterial({color,roughness,metalness,map,bumpMap:map,bumpScale:map?.004:0,...extra});
}
const M={
 oak:mat('#b6a69a',.36,.04),walnut:mat('#71635d',.35,.06),ash:mat('#d2c8bd',.34,.04),smoke:mat('#77736f',.31,.08),
 stone:mat('#ffffff',.63,.02,limestoneTex),quartz:mat('#ffffff',.4,.03,quartzTex),marble:mat('#ffffff',.36,.03,marbleTex),
 plaster:mat('#e6dfd2',.91),greige:mat('#a99d8d',.48,.02),ivory:mat('#e4d9c7',.48,.02),charcoal:mat('#353630',.48,.08),
 brass:mat('#b99b64',.25,.82),nickel:mat('#a4a7a4',.24,.8),bronze:mat('#705b44',.29,.65),
 cloth:mat('#f1e3ca',.95,0,fabricTex),taupe:mat('#a49582',.95,0,fabricTex),sage:mat('#777e69',.9,0,fabricTex),
 screen:mat('#17201e',.34,.12),black:mat('#262825',.32,.13),glass:mat('#87908a',.15,.42),
 glow:mat('#ffdda4',.4,0,null,{emissive:0xffbc67,emissiveIntensity:1.7}),
 white:mat('#f2e8d5',.39),ceramic:mat('#ae9a80',.4),green:mat('#55664a',.9)
};
// CC0 photo-based material maps from Poly Haven, embedded for offline use.
const pbrAssets={};
const textureLoader=new T.TextureLoader();
function assignPBR(material,name,uvRepeat=1,verticalGrain=false){
 const entry=pbrAssets[name];if(!entry)return;
 function read(kind,color,onload){if(!entry[kind])return;textureLoader.load(entry[kind],tex=>{
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(uvRepeat,uvRepeat);
  if(verticalGrain){tex.center.set(.5,.5);tex.rotation=Math.PI/2;}
  if(color)tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  onload(tex);material.needsUpdate=true;renderer.shadowMap.needsUpdate=true;request();
 });}
 read('Diffuse',true,t=>{material.map=t;});
 read('nor_gl',false,t=>{material.normalMap=t;material.normalScale=new T.Vector2(.25,.25);material.bumpMap=null;});
 read('Rough',false,t=>{material.roughnessMap=t;});
}
// Smooth satin lacquer replaces wood-grain cabinet finishes.
// Independent continuous stone surfaces avoid repeating the same tile image across furniture.
// Walls use smooth, low-sheen paint with a subtle colour for each area.
assignPBR(M.cloth,'rough_linen',2);assignPBR(M.taupe,'rough_linen',2);assignPBR(M.sage,'rough_linen',2);
// Independent stone colours and vein patterns for each product surface.
const featureSlab=mat('#ffffff',.45,.03,stone('#a69d93','#655f5b'));
const coffeeStone=mat('#ffffff',.45,.02,stone('#d3c2ad','#aa947e'));
const deskSurface=mat('#ffffff',.52,.02,stone('#c3b6a8','#887c73'));
// Window-shaped studio illumination for soft, material-aware reflections.
const env=canvasTex(512,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d9d7d1');g.addColorStop(.45,'#bbb3a7');g.addColorStop(.52,'#8c8478');g.addColorStop(1,'#6a6155');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(const x of [30,158,340]){c.fillStyle='#f8f1e4';c.fillRect(x,39,65,80);c.fillStyle='#bab1a3';c.fillRect(x+31,39,3,80);}
});
env.mapping=T.EquirectangularReflectionMapping;
try{const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;pm.dispose();}catch(e){}
const hemi=new T.HemisphereLight(0xfff4e2,0x9d968a,.85);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff4e4,2.4);sun.position.set(-3,12,8);sun.castShadow=true;sun.shadow.mapSize.set(mobileGL?(constrainedMobile?512:1024):2048,mobileGL?(constrainedMobile?512:1024):2048);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;sun.shadow.bias=-.00015;scene.add(sun);
const fill=new T.DirectionalLight(0xe2ecff,.9);fill.position.set(8,6,-5);scene.add(fill);
const rim=new T.DirectionalLight(0xffd7a0,.55);rim.position.set(9,5,9);scene.add(rim);
// No zero-intensity point light is added to the renderer.
function box(g,x,y,z,w,h,d,m){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function cyl(g,x,y,z,rt,rb,h,m,n=24){let o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function sphere(g,x,y,z,a,b,c,m){let o=new T.Mesh(new T.SphereGeometry(1,18,12),m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function rod(g,a,b,r,m){let p=V(...a),q=V(...b),d=q.clone().sub(p),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),m);o.position.copy(p.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;g.add(o);return o;}
function curve(g,pts,r,m){let o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),32,r,8,false),m);o.castShadow=true;g.add(o);return o;}
function rounded(g,x,y,z,w,h,d,r,m){
 r=Math.min(r,w/5,h/5,d/5);const a=w/2-r,b=h/2-r,s=new T.Shape();
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
 let o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:5,steps:1}),m);
 o.position.set(x,y,z-d/2+r);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
}
function group(parent,x=0,y=0,z=0,rot=0){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);return g;}
// Merge each fixed product by finish to reduce draw calls.
function batch(g){
 g.updateMatrixWorld(true);let inv=g.matrixWorld.clone().invert(),map=new Map(),old=[];
 g.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(!geo.attributes.normal)geo.computeVertexNormals();
 let a=map.get(o.material);if(!a){a={p:[],n:[],u:[]};map.set(o.material,a);}
 const p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;
 for(let i=0;i<p.count;i++){a.p.push(p.getX(i),p.getY(i),p.getZ(i));a.n.push(n.getX(i),n.getY(i),n.getZ(i));a.u.push(u?u.getX(i):0,u?u.getY(i):0);}old.push(o);geo.dispose();
 });
 old.forEach(o=>o.removeFromParent());
 map.forEach((a,m)=>{let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(a.u,2));let o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;g.add(o);});
}
// Smooth matte and satin finishes in distinct interior colours.
const satinGreige=mat('#b6aa9c',.34,.04);
const satinIvory=mat('#ebe4da',.29,.035);
const satinCharcoal=mat('#464541',.32,.08);
const lightReveal=mat('#81776b',.9);
function cabinet(g,x,y,z,w,h,d,n,finish,handle=M.brass){
 // All panels remain closed and use an even recessed reveal.
 box(g,x,y,z,w,h,d,finish);
 const dark=finish===M.charcoal||finish===M.smoke||finish===M.walnut;
 box(g,x,y,z+d/2+.002,w-.012,h-.012,.008,dark?M.black:lightReveal);
 const faceFinish=finish===M.greige?satinGreige:finish===M.ivory?satinIvory:finish===M.charcoal?satinCharcoal:finish;
 for(let i=0;i<n;i++){
  const xx=x-w/2+(i+.5)*w/n,doorW=w/n-.012,front=z+d/2+.020;
  const shutter=box(g,xx,y,front,doorW,h-.022,.030,faceFinish);
  // Smooth, closed fronts retain an even joint between adjacent shutters.
  if(h<.45){
   const length=Math.min(.25,doorW*.58),hy=y+h*.10;
   for(const dx of [-length*.34,length*.34])box(g,xx+dx,hy,front+.032,.012,.014,.03,handle);
   box(g,xx,hy,front+.052,length,.014,.018,handle);
  }else{
   const hx=xx+w/n*.30,barH=Math.min(h>1.5?1.00:.52,h*.64);
   for(const dy of [-barH*.34,barH*.34])box(g,hx,y+dy,front+.032,.014,.012,.03,handle);
   box(g,hx,y,front+.052,.018,barH,.018,handle);
  }
 }
}
function slats(g,x,y,z,w,h,finish,n=35){for(let i=0;i<n;i++)box(g,x-w/2+(i+.5)*w/n,y,z,w/n*.56,h,.044,finish);}
const model=new T.Group();scene.add(model);
const shell=group(model),wallGroups=[],productGroups=[];
// Floor finishes are defined by room. Large, narrow grout joints stay subtle.
const floorSlab=mat('#d3c8b9',.81);
const floor=box(shell,0,-.15,0,14,.30,11.5,floorSlab);
const edge=box(shell,0,-.32,0,14.15,.08,11.65,M.charcoal);
const sub=box(shell,0,-.43,0,14.35,.14,11.85,M.ivory);
const finishLiving=mat('#f2ece2',.66,.015,stone('#f0eae1','#b9b2a8'));
const finishKitchen=mat('#e1ded8',.68,.012,stone('#dedbd5','#a6a39c'));
const finishBedroom=mat('#e8dfd2',.77,.012,stone('#e6ded3','#afa496'));
const finishBath=mat('#e5e6e3',.48,.02,stone('#e2e4e1','#aeb5b3'));
function floorArea(x,z,w,d,material,tileSize=1.0,tileDepth=tileSize){
 const surface=new T.Mesh(new T.PlaneGeometry(w,d),material);
 surface.rotation.x=-Math.PI/2;surface.position.set(x,.008,z);surface.receiveShadow=true;shell.add(surface);
 const pts=[],left=x-w/2,right=x+w/2,top=z-d/2,bottom=z+d/2;
 for(let a=left+tileSize;a<right-.025;a+=tileSize)pts.push(a,.012,top,a,.012,bottom);
 for(let a=top+tileDepth;a<bottom-.025;a+=tileDepth)pts.push(left,.012,a,right,.012,a);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const joint=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#958d82',transparent:true,opacity:.26,depthWrite:false}));
 shell.add(joint);
}
floorArea(-2.75,0,8.5,11.5,finishLiving,1.20);
floorArea(-4.2,-4.525,5.6,2.45,finishKitchen,1.20,.60);
floorArea(4.25,-2.75,5.5,6,finishBedroom,1.00,.60);
floorArea(4.25,3,5.5,5.5,finishBath,.90);
// Cutaway walls keep the camera path open at doorways.
for(const f of [finishLiving,finishKitchen,finishBedroom])f.color.multiply(new T.Color('#c4ab90'));
const wallMeshes=[];
const paintedLiving=mat('#bfae96',.96),paintedKitchen=mat('#8e9c89',.96);
const paintedBedroom=mat('#bcae99',.96),paintedBath=paintedBedroom;
function wall(x,z,w,d,h=2.85){
 let finish=paintedLiving;
 if(z<-2.7 && x<.5)finish=paintedKitchen;
 else if(x>1 && z<0)finish=paintedBedroom;
 else if(x>1 && z>=0)finish=paintedBath;
 let g=group(shell,x,0,z);let o=box(g,0,h/2,0,w,h,d,finish);
 wallGroups.push(g);wallMeshes.push(o);return g;
}
// Walls follow the approved 14 m by 11.5 m concept plan.
wall(0,-5.75,14,.18);wall(-7,0,.18,11.5);wall(7,0,.18,11.5);
wall(1.5,-4.15,.15,3.2);wall(1.5,-.075,.15,2.85);wall(1.5,3.95,.15,3.35);
wall(2.35,.25,1.7,.15);wall(5.625,.25,2.75,.15);wall(-1.4,-4.525,.15,2.45);
const mediaWall=wall(-.70,-.20,3.50,.18);
// Front entrance portal, window frames and glazed façade.
// Front entry remains in the foyer lane.
const entryX=-4.45,entryZ=5.70,doorWidth=1.10;
wall(-6.0,5.75,2.0,.15,.30);wall(1.05,5.75,11.9,.15,.30);
const frames=group(shell);
// A framed entrance door swings inward as the camera enters the foyer.
const entrance=group(model);
// The entry is in the foyer lane, completely outside the sofa footprint.
for(const x of [entryX-doorWidth/2-.045,entryX+doorWidth/2+.045])box(entrance,x,1.20,entryZ,.075,2.4,.12,M.bronze);
box(entrance,entryX,2.42,entryZ,doorWidth+.16,.08,.12,M.bronze);
// Fixed timber transom fills the space above the entrance frame.
box(entrance,entryX,2.64,entryZ,doorWidth+.16,.36,.12,M.walnut);
box(entrance,entryX,2.64,entryZ+.067,doorWidth+.07,.30,.014,M.greige);
box(entrance,entryX,2.82,entryZ,doorWidth+.16,.045,.12,M.bronze);
const entryHinge=group(entrance,entryX-doorWidth/2,0,entryZ);
box(entryHinge,doorWidth/2,1.20,0,doorWidth,2.38,.075,M.walnut);
box(entryHinge,doorWidth/2,1.20,.043,doorWidth-.10,2.23,.012,M.greige);
for(const x of [.09,doorWidth-.09])box(entryHinge,x,1.20,.054,.015,2.20,.013,M.bronze);
box(entryHinge,doorWidth-.17,1.08,.075,.025,.36,.04,M.brass);
const roof=group(shell);const roofMat=mat('#d5ccbd',.9,0,null,{transparent:true,opacity:1});
box(roof,0,2.93,0,14,.17,11.5,roofMat);
const roofEdge=mat('#b6aa98',.8,0,null,{transparent:true,opacity:1});
box(roof,0,3.03,0,14.10,.045,11.60,roofEdge);
function product(id,x,z,yaw,make){let g=group(model,x,.015,z,yaw);make(g);const movable=g.children.filter(o=>o.userData.keepMoving);movable.forEach(o=>g.remove(o));batch(g);movable.forEach(o=>g.add(o));productGroups.push({id,g});return g;}
const featureGreen=mat('#435d53',.38,.12);
const featureIvory=mat('#d7d1c7',.48,.03);
product('foyer',-5.57,3.4,Math.PI/2,g=>{
 box(g,0,1.38,-.16,2.65,2.76,.38,featureGreen);slats(g,0,1.4,.055,2.58,2.68,featureIvory,38);
 cabinet(g,-.82,1.36,.16,.86,2.68,.55,2,M.smoke,M.nickel);
 box(g,.45,.46,.29,1.50,.12,.78,M.stone);box(g,.45,.25,.22,1.38,.30,.48,M.smoke);
 box(g,.45,2.40,.13,1.4,.025,.05,M.glow);cyl(g,.83,.65,.22,.11,.15,.27,M.ceramic);
});
product('tv',-.65,.24,0,g=>{
 // Warm neutral feature wall with a dark, fluted right-hand panel.
 const warmPanel=mat('#ddd3c4',.68,.015),walnut=mat('#59473b',.48,.03);
 const charcoal=mat('#302e2b',.46,.03),ivory=mat('#e2d8ca',.42,.02);
 const recess=mat('#211f1d',.55,.04),gold=mat('#a98a65',.36,.50);
 const strip=mat('#f4d5a6',.48,0,null,{emissive:0xffbd70,emissiveIntensity:1.15});
 box(g,0,1.43,-.04,4.35,2.78,.10,warmPanel);
 box(g,1.78,1.43,.035,.72,2.72,.09,charcoal);
 slats(g,1.78,1.43,.09,.70,2.70,charcoal,18);
 // Raised centre panel and a softly illuminated perimeter.
 box(g,.12,1.50,.08,3.05,2.36,.055,warmPanel);
 for(const x of [-1.43,1.67])box(g,x,1.50,.12,.025,2.38,.025,strip);
 for(const y of [.31,2.69])box(g,.12,y,.12,3.12,.025,.025,strip);
 const haloTexture=canvasTex(512,320,(c,w,h)=>{
  c.clearRect(0,0,w,h);const grad=c.createRadialGradient(w/2,h/2,w*.1,w/2,h/2,w*.50);
  grad.addColorStop(0,'rgba(255,218,158,.38)');grad.addColorStop(.63,'rgba(255,204,135,.24)');grad.addColorStop(1,'rgba(255,204,135,0)');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
 });
 const haloMat=new T.MeshBasicMaterial({map:haloTexture,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide});
 const halo=new T.Mesh(new T.PlaneGeometry(2.80,1.85),haloMat);halo.position.set(.12,1.61,.116);g.add(halo);
 box(g,.12,1.61,.155,2.27,1.30,.08,charcoal);
 box(g,.12,1.61,.204,2.22,1.25,.022,M.screen);
 // Left full-height dark display niche, with five lit shelves and decor.
 box(g,-1.86,1.48,.035,.42,2.50,.16,walnut);
 for(const x of [-2.08,-1.64])box(g,x,1.48,.13,.035,2.52,.20,charcoal);
 for(const y of [.25,.74,1.23,1.72,2.21,2.72]){
  box(g,-1.86,y,.13,.46,.04,.22,charcoal);
  if(y>.3)box(g,-1.86,y-.03,.22,.38,.012,.02,strip);
 }
 for(const y of [.29,1.27,2.25]){cyl(g,-1.86,y+.10,.15,.07,.085,.20,charcoal,16);sphere(g,-1.86,y+.21,.15,.045,.045,.045,M.green);}
 for(const y of [.78,1.76])for(let j=0;j<3;j++)box(g,-1.95+j*.065,y+.12,.15,.045,.24,.11,[M.smoke,M.ash,gold][j]);
 // Floating pale cabinets and central open electronics niche.
 box(g,0,.40,.24,4.28,.49,.54,charcoal);
 for(const [x,w] of [[-1.63,.94],[-.67,.92],[.70,.92],[1.65,.90]])box(g,x,.40,.525,w,.44,.025,ivory);
 box(g,.02,.45,.52,.66,.27,.02,recess);
 box(g,.02,.39,.55,.50,.10,.08,M.black);
 box(g,0,.675,.27,4.35,.045,.60,charcoal);
 box(g,0,.135,.22,4.10,.014,.035,strip);
 // Sculptural vase and foliage on the console.
 cyl(g,1.47,.83,.27,.09,.12,.30,charcoal,20);
 for(let j=0;j<5;j++){const x=1.47+(j-2)*.07;rod(g,[1.47,.96,.27],[x,1.18+Math.abs(j-2)*.04,.27],.006,walnut);sphere(g,x,1.18+Math.abs(j-2)*.04,.27,.045,.055,.025,M.green);}
});
product('sofa',-.90,3.45,Math.PI,g=>{
 for(const x of [-1.35,1.35])for(const z of [-.4,.4])cyl(g,x,.12,z,.045,.045,.24,M.bronze);
 rounded(g,0,.36,0,3.25,.35,1.20,.12,M.taupe);
 rounded(g,0,.82,-.46,3.2,.71,.27,.12,M.cloth);
 for(let i=-1;i<=1;i++){rounded(g,i*.98,.61,.06,.91,.23,.95,.10,M.cloth);rounded(g,i*.98,.95,-.28,.92,.49,.26,.1,M.cloth);}
 for(const x of [-1.57,1.57])rounded(g,x,.68,0,.24,.55,1.1,.1,M.cloth);
 rounded(g,-.92,.89,-.08,.42,.39,.18,.07,M.sage);
});
product('livingTable',-.9,1.95,0,g=>{
 cyl(g,0,.22,0,.38,.44,.42,M.smoke);cyl(g,0,.45,0,.76,.76,.09,coffeeStone);
 cyl(g,.19,.57,0,.10,.12,.18,M.ceramic);sphere(g,.19,.68,0,.085,.04,.085,M.green);
});
// Open architectural room divider: walnut fins, champagne framing and lit display shelves.
const dividerWalnut=mat('#765b49',.42,.04),dividerChampagne=mat('#b99b76',.36,.50),dividerGraphite=mat('#59473b',.46,.03),dividerIvory=mat('#e2d8ca',.42,.02);
product('divider',-2.75,1.75,Math.PI/2,g=>{
 // A 1.30 m-wide screen defines the dining edge without closing the circulation route.
 for(const x of [-.63,.63])box(g,x,1.425,0,.050,2.78,.25,dividerGraphite);
 for(const y of [.055,2.795])box(g,0,y,0,1.31,.07,.26,dividerGraphite);
 // Full-height slats with contrasting champagne edge details, physically open between fins.
 for(let i=0;i<5;i++){
  const x=-.53+i*.112;
  let slat=box(g,x,1.425,0,.060,2.68,.17,dividerGraphite);slat.rotation.y=.20;
  box(g,x,1.425,.092,.010,2.68,.008,dividerChampagne);
 }
 // Slim dividing upright, visually separated from the slats.
 box(g,.065,1.425,0,.040,2.68,.23,dividerChampagne);
 // Three floating shelves and a compact enclosed lower cabinet.
 const shelfW=.52,cx=.35;
 for(const y of [.48,1.22,1.94,2.77]){
  rounded(g,cx,y,0,shelfW,.046,.245,.008,dividerWalnut);
  if(y>1.0)box(g,cx,y-.028,.060,shelfW-.055,.011,.025,M.glow);
 }
 // Shelves have a restrained bronze display frame and shadow-gap backing.
 for(const y of [.85,1.58,2.35])box(g,.60,y,.10,.014,.70,.022,dividerChampagne);
 box(g,cx,.27,0,shelfW,.37,.235,dividerGraphite);
 box(g,cx,.27,.125,shelfW-.020,.348,.020,dividerIvory);
 box(g,cx,.405,.139,.19,.012,.015,dividerChampagne);
 // Ceramic vase, sculptural bowl and a small stack of decor books add scale.
 const vaseProfile=[[0,0],[.048,0],[.072,.04],[.081,.10],[.060,.19],[.037,.23],[.035,.25],[.025,.25],[.026,.22],[.033,.19]];
 const vase=new T.Mesh(new T.LatheGeometry(vaseProfile.map(([r,h])=>new T.Vector2(r,h)),28),M.ceramic);vase.position.set(.33,1.245,.012);vase.castShadow=true;vase.receiveShadow=true;g.add(vase);
 for(let j=0;j<3;j++)box(g,.32,.51+j*.037,.01,.27-.02*j,.031,.16-.012*j,[M.ivory,M.smoke,M.ash][j]);
 const bowl=new T.Mesh(new T.LatheGeometry([[0,0],[.043,0],[.079,.023],[.103,.064],[.095,.064],[.07,.035],[.03,.018],[0,.018]].map(([r,h])=>new T.Vector2(r,h)),32),M.brass);bowl.position.set(.36,1.965,.01);bowl.castShadow=true;g.add(bowl);
});
product('dining',-4.00,-.72,0,g=>{
 // Rectangular stone dining table and coordinated timber supports.
 const diningWood=mat('#665044',.42,.035),edge=mat('#a98a65',.36,.52);
 const diningStone=mat('#ffffff',.45,.02,stone('#d9c9b5','#b6a08b'));
 rounded(g,0,.76,0,2.18,.09,1.06,.025,diningStone);
 for(const x of [-.78,.78]){
  box(g,x,.38,0,.16,.70,.66,diningWood);
  box(g,x,.075,0,.32,.045,.69,diningWood);
 }
 // Centrepiece and softly lit pendant.
 cyl(g,0,.87,0,.10,.13,.18,M.ceramic,20);
 for(const x of [-.045,0,.045])sphere(g,x,1.02,.015,.05,.07,.04,M.green);
 // Three slim, evenly spaced pendant lights above the table.
 const pendantShade=mat('#8f775d',.42,.48);
 const pendantDiffuser=mat('#eee3d1',.6,0,null,{emissive:0xffdba3,emissiveIntensity:.42});
 for(const x of [-.58,0,.58]){
  rod(g,[x,2.82,0],[x,2.42,0],.006,M.bronze);
  cyl(g,x,2.36,0,.12,.16,.12,pendantShade,24);
  cyl(g,x,2.294,0,.12,.12,.01,pendantDiffuser,24);
 }
 // Framed original landscape artwork on the adjacent dining wall.
 const art=canvasTex(512,320,(c,w,h)=>{
  c.fillStyle='#e6dccc';c.fillRect(0,0,w,h);
  c.fillStyle='#b8a998';c.fillRect(0,0,w,h*.46);
  c.fillStyle='#9b9b8b';c.beginPath();c.moveTo(0,h*.50);c.quadraticCurveTo(w*.23,h*.30,w*.48,h*.54);c.quadraticCurveTo(w*.72,h*.36,w,h*.49);c.lineTo(w,h*.72);c.lineTo(0,h*.72);c.fill();
  c.fillStyle='#786c5e';c.beginPath();c.moveTo(0,h*.66);c.quadraticCurveTo(w*.27,h*.53,w*.53,h*.70);c.quadraticCurveTo(w*.78,h*.58,w,h*.68);c.lineTo(w,h);c.lineTo(0,h);c.fill();
 });
 const artMat=new T.MeshBasicMaterial({map:art,side:T.DoubleSide});
 const frame=group(mediaWall,-.65,1.85,-.13,Math.PI);
 box(frame,0,0,0,1.20,.88,.04,diningWood);
 const picture=new T.Mesh(new T.PlaneGeometry(1.10,.78),artMat);picture.position.z=.026;frame.add(picture);
});
// Seating is staging furniture, grouped independently for replacement.
product('diningChairs',-4.00,-.72,0,g=>{
 for(const x of [-.75,0,.75])for(const z of [-.83,.83]){
  for(const dx of [-.17,.17])for(const dz of [-.15,.15])cyl(g,x+dx,.22,z+dz,.024,.022,.44,M.bronze,10);
  rounded(g,x,.48,z,.46,.13,.45,.05,M.taupe);rounded(g,x,.72,z+Math.sign(z)*.18,.46,.42,.10,.045,M.cloth);
 }
});
// Independent prayer corner, moved along the left wall toward the foyer so no dining chair sits in front.
let poojaLight=null,poojaLightMaterial=null;
product('pooja',-5.71,.86,Math.PI/2,g=>{
 // Teak-toned shrine with carved ivory lattice doors and brass hardware.
 const teakMap=grain('#563624','#a56c43','#2d1c15');
 const teak=mat('#ffffff',.52,.02,teakMap);
 const carvedIvory=mat('#e4d8c6',.55,.02);
 const edgeBrass=mat('#ad8d61',.4,.58);
 box(g,0,1.42,-.20,1.76,2.76,.14,teak);
 // Ivory drawer fronts sit in a dark teak cabinet frame.
 box(g,0,.39,.08,1.68,.68,.55,teak);
 const drawerIvory=mat('#e8dfd1',.45,.02);
 for(const y of [.25,.49])for(const x of [-.40,.40]){
  box(g,x,y,.37,.77,.225,.035,drawerIvory);
  sphere(g,x,y,.398,.022,.022,.014,M.brass);
 }
 box(g,0,.075,.08,1.68,.055,.57,teak);
 box(g,0,.11,.37,1.62,.012,.012,edgeBrass);
 box(g,0,.72,.08,1.76,.08,.60,teak);
 box(g,0,.77,.10,1.76,.06,.62,M.quartz);
 box(g,0,1.75,-.105,1.45,1.90,.05,carvedIvory);
 // Full-depth teak jambs frame the shrine.
 for(const side of [-1,1]){
  box(g,side*.82,1.76,.08,.085,1.95,.48,teak);
  box(g,side*.78,1.76,.325,.012,1.88,.012,edgeBrass);
  for(let k=0;k<4;k++)box(g,side*(.69+k*.025),1.76,.215,.006,1.72,.01,edgeBrass);
 }
 // Stepped top evokes a mandap while retaining a clean modern profile.
 box(g,0,2.70,.08,1.78,.11,.43,teak);
 box(g,0,2.77,.08,1.78,.045,.48,teak);
 box(g,0,2.715,.305,1.68,.008,.01,edgeBrass);
 // Dedicated light material starts dark until the shrine enters view.
 poojaLightMaterial=mat('#42382b',.5,0,null,{emissive:0xffbd68,emissiveIntensity:0});
 for(const x of [-.49,0,.49])cyl(g,x,2.635,.08,.026,.026,.008,poojaLightMaterial,16);
 poojaLight=new T.PointLight(0xffd69a,0,3,1.7);poojaLight.position.set(0,2.49,.06);g.add(poojaLight);
 for(const side of [-1,1]){
  rod(g,[side*.48,2.56,.25],[side*.48,2.41,.25],.006,M.brass);
  cyl(g,side*.48,2.37,.25,.045,.075,.07,M.brass,24);
  sphere(g,side*.48,2.325,.25,.018,.018,.018,M.brass);
 }
 // Ivory frame, inset shelf and warm-lit prayer niche.
 box(g,0,2.57,.19,1.42,.09,.08,carvedIvory);
 for(const x of [-.72,.72])box(g,x,1.76,.20,.055,1.69,.08,carvedIvory);
 // Subtle lotus motif on the back panel.
 const motif=canvasTex(512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);
  c.strokeStyle='rgba(184,153,111,.72)';c.lineWidth=3;
  for(let i=0;i<16;i++){c.save();c.rotate(i*Math.PI/8);c.beginPath();c.moveTo(0,-58);c.bezierCurveTo(34,-90,29,-145,0,-188);c.bezierCurveTo(-29,-145,-34,-90,0,-58);c.stroke();c.restore();}
  c.beginPath();c.arc(0,0,55,0,Math.PI*2);c.stroke();
 });
 const motifMat=new T.MeshBasicMaterial({map:motif,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide});
 const lotus=new T.Mesh(new T.PlaneGeometry(.83,.83),motifMat);lotus.position.set(0,1.90,-.072);g.add(lotus);
 // Compact prayer mat occupies the clear floor in front of the shrine, distinctly outside dining seating.
 rounded(g,0,.018,.93,1.12,.025,.90,.006,mat('#a89577',.96,0,fabricTex));
 // A simple raised plinth and two diyas frame the central idol.
 box(g,0,.83,.10,1.05,.05,.46,M.quartz);
 cyl(g,0,.92,.08,.21,.23,.11,M.brass);
 for(const x of [-.46,.46]){
  cyl(g,x,.91,.14,.07,.085,.07,M.brass,24);
  cyl(g,x,.975,.14,.025,.055,.06,M.brass,24);
  cyl(g,x,1.16,.14,.012,.018,.35,M.brass,16);
  cyl(g,x,1.35,.14,.06,.045,.04,M.brass,20);
 }
});
product('crockery',-5.65,-1.45,Math.PI/2,g=>{
 // Four bronze-framed glazed display bays over a taupe base.
 const taupe=mat('#a99989',.46,.025),darkWood=mat('#493428',.5,.02);
 const frame=mat('#3f342b',.36,.35),trim=mat('#a98a5f',.32,.62);
 const glass=mat('#bcae98',.15,.04,null,{transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
 const ceramic=mat('#eee6d6',.5,.02);
 box(g,0,.425,0,2.65,.78,.53,taupe);
 box(g,0,.065,.015,2.65,.065,.55,frame);
 // Outer closed cabinets and three wide handleless drawers.
 for(const x of [-1.0,1.0])box(g,x,.43,.276,.63,.72,.025,taupe);
 for(const y of [.19,.43,.67]){
  box(g,0,y,.278,1.30,.222,.028,taupe);
  if(y<.67)box(g,0,y+.116,.294,1.30,.008,.009,frame);
 }
 box(g,0,.83,.02,2.68,.035,.55,trim);
 box(g,0,1.80,-.18,2.65,1.94,.10,darkWood);
 for(const x of [-1.30,1.30])box(g,x,1.80,.03,.05,1.94,.46,frame);
 for(const y of [.85,1.30,1.77,2.24,2.76]){
  box(g,0,y,.03,2.58,.035,.44,frame);
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.65;
  box(g,x,1.80,.30,.61,1.88,.012,glass);
  for(const dx of [-.313,.313]){box(g,x+dx,1.80,.316,.025,1.91,.022,frame);box(g,x+dx,1.80,.329,.006,1.85,.008,trim);}
  for(const y of [.86,2.75])box(g,x,y,.318,.63,.023,.022,trim);
  // Simple plates, bowls and stemware for the display shelves.
  for(let j=0;j<4;j++)cyl(g,x-.10,1.36+j*.027,.025,.10,.10,.018,ceramic,20);
  for(const dx of [-.13,.11]){cyl(g,x+dx,1.86,.02,.055,.035,.13,ceramic,16);}
  for(const dx of [-.16,-.05,.06,.17]){
   cyl(g,x+dx,2.31,.02,.035,.035,.015,trim,12);
   cyl(g,x+dx,2.37,.02,.008,.008,.11,trim,10);
   cyl(g,x+dx,2.48,.02,.042,.026,.12,glass,14);
  }
  cyl(g,x,1.01,.02,.13,.08,.14,trim,20);
 }
});
const kitchenGreen=mat('#b0c1a3',.36,.20);
const kitchenWhite=mat('#f1f0e8',.27,.06);
product('kitchen',-3.42,-4.54,0,g=>{
 cabinet(g,-.45,.46,0,3.82,.86,.72,5,kitchenGreen,M.brass);box(g,-.45,.93,0,3.90,.075,.79,M.quartz);
 // Warm ivory ceramic backsplash with restrained rectangular tile joints.
 const splash=mat('#eae2d7',.57,.01);
 box(g,-.45,1.35,-.27,3.82,.78,.12,splash);
 for(let row=0;row<4;row++)for(let col=0;col<7;col++){
  const x=-2.36+(col+.5)*3.82/7,y=1.35-.39+(row+.5)*.78/4;
  box(g,x,y,-.205,3.82/7-.007,.78/4-.006,.008,splash);
 }
 cabinet(g,-.45,2.14,-.05,3.82,.85,.47,5,kitchenWhite,M.brass);
 // Separate LED strips on either side of the extractor; no coplanar intersections.
 for(const x of [-1.68,.77])box(g,x,1.698,.05,1.27,.016,.24,M.glow);
 // Tall pantry and integrated oven, aligned with the base cabinets.
 box(g,1.92,1.39,-.02,.89,2.75,.74,M.smoke);
 box(g,1.92,2.39,.37,.84,.65,.035,kitchenGreen);
 box(g,1.92,.35,.37,.84,.60,.035,kitchenGreen);
 box(g,1.92,1.35,.38,.78,1.29,.045,M.black);
 box(g,1.92,1.42,.408,.69,1.02,.018,M.screen);
 box(g,2.23,2.39,.405,.018,.28,.03,M.bronze);
 box(g,2.23,.35,.405,.018,.23,.03,M.bronze);
 // Hob, pan supports, control knobs and a slim hood.
 box(g,-.47,.98,.07,.79,.025,.48,M.black);
 for(const x of [-.66,-.29])for(const z of [-.06,.22]){
  cyl(g,x,1.005,z,.09,.09,.018,M.nickel,24);
  cyl(g,x,1.02,z,.056,.056,.015,M.black,24);
  for(const a of [0,Math.PI/2]){let bar=box(g,x,1.035,z,.21,.018,.012,M.black);bar.rotation.y=a;}
 }
 for(const x of [-.76,-.58,-.40,-.22])cyl(g,x,1.005,.29,.018,.018,.015,M.nickel,16);
 // Integrated chimney hood sits entirely below upper shutters. Distinct surfaces prevent z-fighting.
 rounded(g,-.48,1.65,.12,1.02,.08,.43,.012,M.nickel);
 rounded(g,-.48,1.59,.17,1.07,.045,.47,.008,M.charcoal);
 box(g,-.48,1.567,.09,.66,.009,.18,M.black);
 for(const x of [-.83,-.13])box(g,x,1.565,.10,.08,.006,.14,M.glow);
 for(let i=0;i<5;i++)box(g,-.60+i*.06,1.59,.409,.016,.012,.006,M.nickel);
 // Oven handles and control trim.
 box(g,1.92,1.00,.46,.53,.035,.04,M.nickel);
 box(g,1.92,1.87,.46,.61,.035,.04,M.nickel);
 for(const xx of [1.72,2.12]){let b=cyl(g,xx,1.93,.45,.025,.025,.02,M.nickel,16);b.rotation.x=Math.PI/2;}
 for(let i=0;i<5;i++){
  let x=-2.36+(i+.5)*3.82/5;
  box(g,x,.73,.407,3.82/5-.028,.022,.012,kitchenWhite);
 }
 box(g,-.45,.08,.38,3.78,.14,.035,M.charcoal);
});
product('island',-4.30,-3.35,0,g=>{
 cabinet(g,0,.45,0,1.82,.82,.70,3,kitchenGreen,M.brass);box(g,0,.91,0,1.99,.09,.83,M.quartz);
 for(const x of [-.96,.96])box(g,x,.47,0,.07,.89,.82,M.quartz);
 box(g,-.34,.964,0,.52,.016,.40,M.nickel);
 box(g,-.34,.976,0,.44,.012,.32,M.black);
 box(g,-.34,.982,0,.39,.009,.27,M.nickel);
 curve(g,[[-.34,.97,-.21],[-.34,1.28,-.21],[-.34,1.34,0],[-.34,1.22,.02]],.019,M.brass);
});
// Two overlapping sliding shutters on independent front/rear rails; loft is separate.
const slideChampagne=mat('#ded5c9',.32,.045),slideTaupe=mat('#a19a91',.33,.065),slideProfile=mat('#70604c',.25,.68);
let slidingDoor=null,slidingLight=null,slidingLightMat=null,hingedLight=null,hingedLightMat=null;
const hingedDoors=[];
product('wardrobe',2.20,-3.47,Math.PI/2,g=>{
 // Open interior is hidden by the front shutters until they slide.
 box(g,0,1.15,-.35,2.85,2.28,.055,M.ash);
 for(const x of [-1.39,0,1.39])box(g,x,1.15,-.08,.05,2.28,.57,M.ash);
 for(const y of [.07,2.25])box(g,0,y,-.08,2.85,.05,.57,M.ash);
 for(const y of [.55,1.10,1.65])box(g,-.70,y,-.08,1.34,.035,.52,M.ash);
 box(g,.70,1.92,-.04,1.22,.025,.025,M.bronze);
 for(const x of [.26,.49,.72,.95]){rod(g,[x,1.90,-.03],[x,1.80,-.03],.008,M.bronze);rounded(g,x,1.50,-.04,.14,.56,.05,.02,M.cloth);}
 slidingLightMat=mat('#564b3d',.5,0,null,{emissive:0xffcf8c,emissiveIntensity:0});
 box(g,0,2.19,.02,2.65,.018,.025,slidingLightMat);
 slidingLight=new T.PointLight(0xffd7a1,0,2.2,2);slidingLight.position.set(0,1.95,.12);g.add(slidingLight);
 // The two doors physically overlap at the meeting stile, at different depths in the double channel.
 for(const [x,z,finish,hx] of [[-.686,.242,slideChampagne,-.12],[.686,.296,slideTaupe,.12]]){
  const door=group(g,x,0,z);door.userData.keepMoving=true;
  box(door,0,1.158,0,1.43,2.12,.035,finish);
  box(door,hx-x,1.16,.0185,.044,.74,.004,slideProfile);
  box(door,hx-x,1.16,.021,.025,.69,.004,M.charcoal);
  box(door,hx-x-.017,1.16,.025,.009,.72,.008,M.bronze);
  if(x<0)slidingDoor=door;
 }
 // Distinct lower and upper aluminium double runners, with dark channel grooves.
 for(const y of [.077,2.241]){
  box(g,0,y,.255,2.83,.037,.145,M.smoke);
  for(const z of [.218,.273,.324])box(g,0,y+.021,z,2.79,.010,.012,slideProfile);
 }
 for(const x of [-1.418,1.418])box(g,x,1.16,.248,.031,2.17,.103,slideProfile);
 // Two matching loft shutters, independent above the upper sliding track.
 box(g,0,2.495,.201,2.79,.48,.018,M.charcoal);
 for(const [x,finish,hx] of [[-.696,slideChampagne,-.10],[.696,slideTaupe,.10]]){
  box(g,x,2.495,.233,1.375,.465,.035,finish);
  box(g,hx,2.48,.252,.026,.18,.006,slideProfile);
  box(g,hx,2.48,.256,.012,.145,.004,M.charcoal);
 }
 box(g,0,2.748,.245,2.84,.026,.101,M.ash);
 box(g,0,.034,.20,2.85,.056,.57,M.smoke);
});
// The walk-in entrance has fully opaque, smooth closed shutters.
const linenDoorTexture=canvasTex(256,256,(c,w,h)=>{
 c.fillStyle='#d5c8b5';c.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=4){
  c.fillStyle=i%16===0?'rgba(255,250,241,.16)':'rgba(75,63,51,.055)';
  c.fillRect(i,0,1,h);
 }
 for(let j=0;j<h;j+=4){
  c.fillStyle=j%16===0?'rgba(255,251,242,.14)':'rgba(76,64,52,.045)';
  c.fillRect(0,j,w,1);
 }
});
const linenWarm=mat('#d8cfc5',.34,.04);
const linenLight=mat('#6d756f',.27,.10);
product('walkin',5.60,-3.30,-Math.PI/2,g=>{
 // Shelves and hanging space sit behind individually hinged doors.
 box(g,0,1.20,-.34,2.76,2.20,.045,M.ash);
 for(const x of [-1.35,-.46,.46,1.35])box(g,x,1.20,-.05,.045,2.20,.57,M.ash);
 for(const y of [.12,2.27])box(g,0,y,-.05,2.76,.05,.57,M.ash);
 for(const y of [.58,1.10,1.62])for(const x of [-.91,.91])box(g,x,y,-.05,.85,.035,.52,M.ash);
 box(g,0,1.96,-.03,.84,.025,.025,M.bronze);
 for(const x of [-.27,-.09,.09,.27]){rod(g,[x,1.94,-.03],[x,1.85,-.03],.007,M.bronze);rounded(g,x,1.57,-.03,.13,.53,.045,.02,M.cloth);}
 hingedLightMat=mat('#564b3d',.5,0,null,{emissive:0xffcf8c,emissiveIntensity:0});
 box(g,0,2.20,.03,2.62,.018,.025,hingedLightMat);
 hingedLight=new T.PointLight(0xffd7a1,0,2.2,2);hingedLight.position.set(0,1.94,.12);g.add(hingedLight);
 for(let i=0;i<3;i++){
  // Left leaf hinges on the left; the centre leaf hinges on the right.
  // Their handles sit on their free edges. The right leaf stays closed.
  const x=(i-1)*.91,rightHinge=i===1;
  const hinge=group(g,x+(rightHinge?.447:-.447),0,.281);hinge.userData.keepMoving=true;
  const panelX=rightHinge?-.447:.447,hx=rightHinge?-.757:.757;
  box(hinge,panelX,1.20,0,.895,2.17,.040,i===1?linenLight:linenWarm);
  for(const yy of [.72,1.60])box(hinge,hx,yy,.029,.020,.023,.035,M.bronze);
  box(hinge,hx,1.16,.057,.022,.92,.024,M.bronze);
  box(hinge,panelX,.44,.026,.88,.055,.012,satinGreige);
  if(i<2)hingedDoors.push({hinge,direction:rightHinge?1:-1});
 }
 box(g,0,2.52,.255,2.72,.46,.025,M.charcoal);
 for(let i=0;i<3;i++){
  const x=(i-1)*.91;
  box(g,x,2.52,.281,.895,.438,.040,i===1?linenLight:linenWarm);
  const hx=x+(i===1?-.31:.31);
  for(const yy of [2.44,2.60])box(g,hx,yy,.31,.014,.014,.028,M.bronze);
  box(g,hx,2.52,.338,.018,.20,.020,M.bronze);
 }
 box(g,0,.045,.20,2.76,.07,.52,M.smoke);
});
// Bedroom upholstery uses neutral woven finishes for a coordinated interior.
const bedIvory=mat('#f3eadc',.95,0,linenDoorTexture);
const bedTaupe=mat('#b4a594',.96,0,linenDoorTexture);
const bedThrow=mat('#aa9b88',.96,0,linenDoorTexture);
const mirrorFinish=mat('#d9dedb',.08,.92,null,{envMapIntensity:1.4});
function mirrorContour(w,h,r,path=new T.Shape()){
 const x=w/2,y=h/2; r=Math.min(r,x-.001,y-.001);
 path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r);path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r);path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y);return path;
}
function mirrorLayer(g,shape,x,y,z,depth,finish){
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:24,steps:1});
 const mesh=new T.Mesh(geo,finish);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
}
function fittedMirror(g,x,y,z,w,h,r,metal){
 // Solid backing, precision frame and a single continuous curved LED perimeter.
 mirrorLayer(g,mirrorContour(w,h,r),x,y,z,.032,metal);
 const led=mirrorContour(w-.04,h-.04,r-.020);
 led.holes.push(mirrorContour(w-.070,h-.070,r-.035,new T.Path()));
 mirrorLayer(g,led,x,y,z+.034,.009,M.glow);
 mirrorLayer(g,mirrorContour(w-.078,h-.078,r-.039),x,y,z+.034,.012,mirrorFinish);
}

product('bed',4.15,-3.49,0,g=>{
 // Warm sand upholstery with a complementary linen throw.
 const cotSand=mat('#c9b69f',.92,0,linenDoorTexture),cotThrow=mat('#a58d77',.95,0,linenDoorTexture);
 rounded(g,0,.26,.05,1.92,.32,2.35,.07,M.ash);
 rounded(g,0,.46,.07,1.87,.19,2.28,.075,bedIvory);
 rounded(g,0,1.00,-1.12,2.12,1.35,.15,.06,cotSand);
 for(let i=-1;i<=1;i++)rounded(g,i*.65,1.02,-1.02,.62,1.23,.08,.045,cotSand);
 for(const x of [-.47,.47]){
  rounded(g,x,.78,-.75,.79,.19,.45,.06,bedIvory);
  rounded(g,x,.77,-.72,.68,.11,.34,.04,cotSand);
 }
 rounded(g,0,.62,.35,1.82,.11,1.42,.045,bedIvory);
 rounded(g,0,.69,.68,1.82,.075,.60,.035,cotThrow);
 for(const z of [.48,.68,.88])box(g,0,.734,z,1.76,.006,.008,bedIvory);
 for(const x of [-1.28,1.28]){
  cabinet(g,x,.31,-.85,.54,.48,.49,2,M.ash,M.bronze);
  box(g,x,.57,-.85,.58,.045,.53,finishLiving);
  cyl(g,x,.70,-.85,.07,.10,.22,M.brass);
  cyl(g,x,.87,-.85,.13,.17,.18,bedIvory);
 }
});
product('dressing',2.36,-.85,Math.PI/2,g=>{
 // A continuous backing keeps the mirror and storage visually anchored.
 box(g,0,1.38,-.24,1.90,2.76,.10,M.ash);
 for(const x of [-.91,.91])box(g,x,1.38,-.17,.035,2.70,.04,M.bronze);
 box(g,0,.70,.06,1.68,.08,.55,finishLiving);
 box(g,0,.52,.02,1.60,.31,.50,M.ash);
 box(g,0,.52,.274,1.59,.30,.01,lightReveal);
 for(const x of [-.52,0,.52]){
  box(g,x,.52,.283,.51,.285,.025,M.ash);
  box(g,x,.52,.303,.17,.012,.024,M.bronze);
 }
 // Framed mirror with integrated side and top lighting.
 fittedMirror(g,0,1.68,-.145,1.18,1.76,.105,M.bronze);
 cyl(g,0,.20,.57,.22,.22,.36,bedTaupe,32);
 rounded(g,0,.40,.57,.47,.08,.47,.035,bedIvory);
 // A small vase adds scale beside the counter.
 cyl(g,.61,.79,.07,.055,.07,.16,M.ceramic,24);
});
function ceramicBasin(g,x,y,z){
 // A lathed section forms a visible bowl with inner surface and drain.
 const profile=[[0,0],[.12,0],[.17,.03],[.215,.12],[.23,.16],[.215,.17],[.19,.145],[.15,.085],[.11,.055],[.025,.05],[0,.05]];
 const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40);
 const basin=new T.Mesh(geo,M.white);basin.position.set(x,y,z);basin.scale.z=.79;basin.castShadow=true;basin.receiveShadow=true;g.add(basin);
 cyl(g,x,y+.052,z,.025,.025,.008,M.nickel,24);
}
product('bath',5.53,2.35,-Math.PI/2,g=>{
 // Floating vanity and a pair of countertop basins with mixer taps.
 box(g,0,.51,0,2.20,.53,.55,M.greige);
 box(g,0,.51,.279,2.18,.52,.008,lightReveal);
 for(let i=0;i<3;i++){
  let x=(i-1)*.73;box(g,x,.51,.29,.712,.51,.025,satinGreige);
  box(g,x,.58,.312,.25,.012,.02,M.nickel);
 }
 box(g,0,.80,.01,2.27,.055,.61,finishBath);
 for(const x of [-.54,.54]){
  ceramicBasin(g,x,.84,.08);
  curve(g,[[x,.83,-.18],[x,1.08,-.18],[x,1.13,-.10],[x,1.11,-.01]],.016,M.nickel);
  cyl(g,x,.85,-.18,.045,.045,.035,M.nickel,20);
 }
 // Full mirror surface and a thin illuminated perimeter.
 fittedMirror(g,0,1.82,-.18,2.18,1.38,.10,M.nickel);
});
// Coordinated home office: full-height library and an inset contemporary writing desk.
const studyBlue=mat('#81756d',.31,.07),studyAccent=mat('#494d51',.31,.08),studySand=mat('#d6c5b4',.4,.025),studyIvory=mat('#eee6d9',.45,.02),studyMetal=mat('#b99c73',.26,.78);
const studyTop=mat('#f3eee4',.41,.02,stone('#e3d8c9','#a89a87'));
const laptopMetal=mat('#babdc0',.28,.72),laptopKey=mat('#25282c',.46,.05);
const laptopWallpaper=canvasTex(512,320,(c,w,h)=>{let d=c.createLinearGradient(0,0,w,h);d.addColorStop(0,'#162a39');d.addColorStop(.6,'#597d86');d.addColorStop(1,'#d4b8a3');c.fillStyle=d;c.fillRect(0,0,w,h);c.fillStyle='#d4b5a0';c.beginPath();c.moveTo(0,260);c.lineTo(120,120);c.lineTo(245,250);c.lineTo(380,110);c.lineTo(512,275);c.lineTo(512,320);c.lineTo(0,320);c.closePath();c.fill();c.fillStyle='#f1f0ec';c.globalAlpha=.85;c.fillRect(0,0,w,15);c.fillRect(190,293,132,19);for(let i=0;i<5;i++){c.fillStyle=['#5c889d','#e6ae7d','#7b9b82','#595d6a','#7d8caa'][i];c.fillRect(198+i*24,296,15,13);}c.globalAlpha=1;});
const laptopScreen=new T.MeshBasicMaterial({map:laptopWallpaper,toneMapped:false});
const bookFinishes=['#aa8a72','#7c8c87','#b9aba0','#6a727e','#d2c6b1','#786759'].map(c=>mat(c,.78));
const pageFinish=mat('#e8e1ce',.82);
product('study',.65,-4.56,0,g=>{
 // Back wall fitted panels and shadow reveals, keeping the entire 2.12 m joinery inside the study.
 box(g,0,1.38,-.29,2.12,2.70,.07,studySand);
 box(g,-.38,1.4,-.239,1.30,2.58,.035,studyIvory);
 // A 1.4 m desk with a chamfer-like softened edge, integrated drawer pedestal and clear knee space.
 rounded(g,-.37,.77,.035,1.37,.06,.65,.024,studyTop);
 box(g,-.96,.39,.025,.065,.72,.57,studyBlue);
 box(g,.18,.38,.015,.36,.71,.53,studyBlue);
 for(let i=0;i<3;i++){
  const y=.14+i*.224;
  rounded(g,.18,y,.298,.34,.208,.034,.008,studyBlue);
  // Concealed champagne edge pull, with a dark recessed grip and crisp reveal.
  box(g,.18,y+.092,.319,.30,.014,.012,M.charcoal);
  box(g,.18,y+.102,.329,.27,.013,.025,studyMetal);
 }
 box(g,-.39,.69,.24,.75,.085,.32,studyBlue);
 box(g,-.39,.69,.414,.73,.066,.025,studyBlue);
 // Floating overhead storage with satin blue shutters & an illuminated worktop.
 // Overhead shutters use long slim champagne bar handles, independent of drawer profiles.
 cabinet(g,-.38,2.35,-.095,1.35,.56,.33,2,studyAccent,studyMetal);
 box(g,-.38,2.045,.025,1.29,.018,.15,M.glow);
 box(g,-.38,1.67,-.075,1.32,.045,.31,studySand);
 box(g,-.38,1.644,.055,1.28,.012,.028,M.glow);
 // Tall library rack with five shelf compartments, lower enclosed storage, and vertical light strip.
 // Actual hollow library carcass; separate back, side panels and shelves cast depth shadows.
 box(g,.73,1.36,-.238,.69,2.65,.035,studySand);
 for(const x of [.414,1.046])box(g,x,1.36,.015,.044,2.65,.49,studyAccent);
 box(g,.73,.30,.015,.61,.49,.45,studyAccent);
 for(const x of [.578,.883]){
  rounded(g,x,.30,.255,.292,.462,.031,.006,studyBlue);
  let knob=cyl(g,x+(x<.73?.092:-.092),.36,.283,.022,.022,.035,studyMetal,22);knob.rotation.x=Math.PI/2;
 }
 for(let j=0;j<5;j++){
  let y=.57+j*.411;
  box(g,.73,y,.015,.61,.035,.46,studyIvory);
  box(g,.73,y+.389,.19,.57,.012,.025,M.glow);
  if(j!==3){
   let left=.465;
   for(let k=0;k<(j===2?5:6);k++){
    let w=.065+(k%3)*.009,h=.19+((k+j*2)%4)*.027,xx=left+w/2;
    // Bound volumes have separate covers, page blocks, rounded spines and decorative foil lines.
    const bk=group(g,xx,y+.02,0);if(k===4&&j===2)bk.rotation.z=-.09;
    const fm=bookFinishes[(k+j)%bookFinishes.length],depth=.18+((k+j)%3)*.012;
    box(bk,0,h/2,.035,w-.012,h-.013,depth-.013,pageFinish);
    for(const dx of [-w/2+.004,w/2-.004])box(bk,dx,h/2,.035,.007,h,depth,fm);
    rounded(bk,0,h/2,.035+depth/2,w,h,.014,.005,fm);
    for(const yy of [h*.12,h*.78,h*.84])box(bk,0,yy,.045+depth/2,w*.66,.004,.003,studyMetal);
    left+=w+.009;
   }
  }else{
   for(let i=0;i<3;i++)box(g,.64,y+.047+i*.039,.035,.32,.032,.21,bookFinishes[i+2]);
   cyl(g,.91,y+.135,.03,.055,.067,.23,M.ceramic,22);
  }
 }
 box(g,.73,2.69,.015,.71,.055,.52,studyAccent);
 // Open laptop with visible screen and keyboard, sculptural task lamp, notebook and pen.
 // Laptop: thin aluminium chassis, a recessed keyboard deck, touchpad, hinge and a live-looking display.
 rounded(g,-.39,.814,.035,.365,.019,.245,.007,laptopMetal);
 rounded(g,-.39,.826,.005,.324,.004,.14,.001,laptopKey);
 for(let k=0;k<5;k++)for(let l=0;l<12;l++)box(g,-.537+l*.027,.831,-.054+k*.023,.021,.003,.017,laptopKey);
 rounded(g,-.39,.827,.111,.114,.002,.061,.001,M.nickel);
 rod(g,[-.545,.824,-.084],[-.235,.824,-.084],.007,laptopMetal);
 const display=group(g,-.39,.831,-.083);display.rotation.x=-.20;
 rounded(display,0,.113,0,.365,.226,.014,.005,laptopMetal);
 rounded(display,0,.113,.009,.349,.21,.005,.002,M.black);
 box(display,0,.113,.013,.331,.186,.002,laptopScreen);
 let webcam=cyl(display,0,.216,.014,.003,.003,.002,M.black,12);webcam.rotation.x=Math.PI/2;
 cyl(g,-.88,.822,-.05,.085,.085,.022,studyMetal);
 rod(g,[-.88,.83,-.05],[-.88,1.20,-.05],.012,studyMetal);
 rod(g,[-.88,1.20,-.05],[-.68,1.28,.035],.012,studyMetal);
 cyl(g,-.68,1.26,.035,.069,.115,.07,studyBlue,24);
 cyl(g,-.68,1.218,.035,.085,.085,.012,M.glow,24);
 box(g,-.03,.819,.19,.15,.022,.22,pageFinish);
 rod(g,[-.08,.836,.12],[.02,.836,.24],.004,studyMetal);
});
product('studyChair',.17,-3.80,Math.PI-.32,g=>{
 rounded(g,0,.46,0,.51,.14,.48,.065,M.taupe);
 rounded(g,0,.79,-.225,.49,.43,.13,.065,M.taupe);
 for(const x of [-.19,.19])for(const z of [-.15,.15])rod(g,[x,.41,z],[x*1.15,.045,z*1.22],.017,studyMetal);
});
// Furniture coordinates come from the approved top-view plan.
const layoutScale=1;
const approvedPositions={foyer:[-6.57,4.15],pooja:[-6.71,1.225],crockery:[-6.65,-1.225],kitchen:[-3.88,-5.35],island:[-4.875,-3.56],dining:[-3.86,-1.355],diningChairs:[-3.86,-1.355],divider:[-2.58,.45],tv:[-.70,-.06],sofa:[-.575,4.30],livingTable:[-.57,2.31],wardrobe:[1.88,-4.125],walkin:[6.60,-4.125],bed:[3.875,-4.30],dressing:[1.90,-.95],bath:[6.55,2.35],study:[-.20,-5.14],studyChair:[-.095,-4.24]};
productGroups.forEach(({id,g})=>{const p=approvedPositions[id];if(p)g.position.set(p[0],g.position.y,p[1]);if(id==='tv')g.scale.x=.80;});
const rugMat=mat('#c8bba6',.98,0,fabricTex);
const rug=box(model,-.575,.019,2.85,4.05,.022,2.55,rugMat);
function contact(x,z,w,d){
 let tex=contact.texture;if(!tex){tex=canvasTex(128,128,(c,W,H)=>{let r=c.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2);r.addColorStop(0,'rgba(36,26,17,.36)');r.addColorStop(.55,'rgba(36,26,17,.16)');r.addColorStop(1,'rgba(36,26,17,0)');c.fillStyle=r;c.fillRect(0,0,W,H);});contact.texture=tex;}
 let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));o.rotation.x=-Math.PI/2;o.position.set(x,.033,z);model.add(o);return o;
}
const contacts=[contact(-.575,4.30,3.9,1.8),contact(-.57,2.31,1.8,1.6),contact(-3.86,-1.355,2.7,2.4),contact(-4.875,-3.56,2.4,1.3),contact(3.875,-4.30,2.7,3.0)];
// The plan is drawn from the same room envelope and product centres as the 3D scene.
const points=[];
function line(x,z,X,Z,y=.045){points.push(x,y,z,X,y,Z);}
function rect(x,z,w,d){line(x-w/2,z-d/2,x+w/2,z-d/2);line(x+w/2,z-d/2,x+w/2,z+d/2);line(x+w/2,z+d/2,x-w/2,z+d/2);line(x-w/2,z+d/2,x-w/2,z-d/2);}
const S=layoutScale;
const scaledLine=(x,z,X,Z)=>line(x*S,z*S,X*S,Z*S);
const scaledRect=(x,z,w,d)=>rect(x*S,z*S,w*S,d*S);
scaledRect(0,0,14,11.5);
scaledLine(-7,-5.75,7,-5.75);scaledLine(-7,-5.75,-7,5.75);scaledLine(7,-5.75,7,5.75);
scaledLine(-7,5.75,entryX-doorWidth/2,5.75);scaledLine(entryX+doorWidth/2,5.75,7,5.75);
for(const [x,z,w,d] of [[1.5,-4.15,.15,3.2],[1.5,-.075,.15,2.85],[1.5,3.95,.15,3.35],[2.35,.25,1.7,.15],[5.625,.25,2.75,.15],[-1.4,-4.525,.15,2.45],[-.70,-.20,3.50,.18]])scaledRect(x,z,w,d);
function productCentre(id){const g=productGroups.find(p=>p.id===id).g;return [g.position.x*S,g.position.z*S];}
function productRect(id,w,d,dx=0,dz=0){const [x,z]=productCentre(id);rect(x+dx,z+dz,w,d);}
productRect('foyer',.78,2.65);productRect('pooja',.64,1.78);
productRect('tv',3.48,.55);productRect('sofa',3.25,1.2);productRect('livingTable',1.5,1.2);
productRect('divider',.26,1.31);productRect('dining',2.18,1.06);
productRect('crockery',.55,2.65);productRect('kitchen',3.90,.79,-.45,0);productRect('island',1.99,.83);
productRect('wardrobe',.58,2.85);productRect('walkin',.58,2.85);productRect('bed',1.85,2.32);
productRect('dressing',.55,1.0);productRect('bath',.60,2.2);productRect('study',1.37,.65,-.37,0);
const [dx,dz]=productCentre('dining');for(const x of [-.75,0,.75])for(const z of [-.83,.83])rect(dx+x,dz+z,.46,.45);
const [ix,iz]=productCentre('island');rect(ix-.34,iz,.43,.34);
const [bx,bz]=productCentre('bed');rect(bx,bz,1.66,1.83);for(const x of [-.42,.42])rect(bx+x,bz-.63,.72,.35);
const [cx,cz]=productCentre('crockery');for(let i=1;i<4;i++){const z=cz-2.65/2+i*2.65/4;line(cx-.275,z,cx+.275,z);}
const [fx,fz]=productCentre('foyer');for(let i=1;i<3;i++){const z=fz-2.65/2+i*2.65/3;line(fx-.39,z,fx+.39,z);}
function arc(x,z,r,a,b,n=24){for(let i=0;i<n;i++){let t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;line(x+r*Math.cos(t),z+r*Math.sin(t),x+r*Math.cos(u),z+r*Math.sin(u));}}
const doorX=(entryX-doorWidth/2)*S, doorZ=entryZ*S;line(doorX,doorZ,doorX,doorZ-doorWidth*S);arc(doorX,doorZ,doorWidth*S,0,-Math.PI/2);
const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
const ink=new T.LineBasicMaterial({color:'#3e3932',transparent:true,opacity:1,toneMapped:false,depthWrite:false});
const plan=new T.LineSegments(lineGeo,ink);scene.add(plan);
const labelCanvas=canvasTex(512,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#544d43';c.font='500 36px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('CONCEPT FLOOR PLAN',w/2,h/2);});
const label=new T.Mesh(new T.PlaneGeometry(2.2,.55),new T.MeshBasicMaterial({map:labelCanvas,transparent:true,depthWrite:false,toneMapped:false}));label.rotation.x=-Math.PI/2;label.position.set(0,.048,-6.08*layoutScale);scene.add(label);
const planLabels=new T.Group();scene.add(planLabels);
for(const [name,x,z] of [['KITCHEN',-3.0,-4.1],['DINING',-3.86,-1.355],['POOJA',-5.55,1.3],['LIVING',-.55,2.7],['FOYER',-5.7,4.8],['BEDROOM',4.2,-1.9],['STUDY',-.1,-3.45],['BATH',4.0,3.5]]){
 const tex=canvasTex(256,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#655d52';c.font='600 26px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(name,w/2,h/2);});
 const mesh=new T.Mesh(new T.PlaneGeometry(1.5,.375),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x*layoutScale,.05,z*layoutScale);planLabels.add(mesh);
}

// Product finishes and accessories are part of the same model throughout the journey.

const extras=group(model);
const bedWall=group(extras,3.875,0,-5.66);
for(let i=0;i<7;i++)box(bedWall,-1.55+i*.515,1.45,0,.505,2.82,.08,i%3===0?M.greige:M.ash);
box(bedWall,0,2.70,.05,3.64,.025,.035,M.glow);
const bathWall=group(extras,6.89,0,2.35,-Math.PI/2);
box(bathWall,0,1.46,0,3.9,2.86,.055,finishBath);
for(let i=-2;i<=2;i++)box(bathWall,i*.76,1.46,.035,.009,2.8,.008,M.nickel);
const shower=group(extras,5.7,0,4.80);
box(shower,0,.025,0,1.65,.045,1.45,M.marble);
const clear=mat('#cadbd9',.12,.12,null,{transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});
box(shower,-.80,1.26,0,.016,2.46,1.45,clear);box(shower,-.80,1.26,-.70,.032,2.48,.032,M.nickel);
rod(shower,[.65,1.08,.1],[.65,2.25,.1],.022,M.nickel);rod(shower,[.65,2.25,.1],[.25,2.25,.1],.019,M.nickel);cyl(shower,.25,2.21,.1,.15,.15,.045,M.nickel);
batch(extras);
// A light-washed window façade gives the interior a consistent source of daylight.
const ceiling=group(model);
const ceilingMat=mat('#f1eee8',.95,0,null,{side:T.DoubleSide});
const ceilingFace=new T.Mesh(new T.PlaneGeometry(13.9,11.4),ceilingMat);
ceilingFace.rotation.x=Math.PI/2;ceilingFace.position.y=2.84;ceilingFace.receiveShadow=false;ceiling.add(ceilingFace);
// Smooth ceiling avoids distracting dark recessed fixtures.
batch(ceiling);ceiling.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
const windows=group(model);
for(const z of [-4.6,-3.2,-1.8]){
 box(windows,-6.89,1.65,z,.035,1.75,1.22,clear);
 for(const zz of [z-.62,z+.62])box(windows,-6.87,1.65,zz,.06,1.80,.035,M.bronze);
 for(const yy of [.75,2.55])box(windows,-6.87,yy,z,.06,.035,1.26,M.bronze);
}
batch(windows);
// A low-rise residence shown in architectural linework.
const tower=new T.Group();tower.scale.set(14/12.4,1,11.5/10.4);scene.add(tower);
const towerInkPoints=[];
function archLine(x,y,z,X,Y,Z){towerInkPoints.push(x,y,z,X,Y,Z);}
function archBox(x,y,z,w,h,d){
 const x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
 for(const zc of [z0,z1]){archLine(x0,y0,zc,x1,y0,zc);archLine(x1,y0,zc,x1,y1,zc);archLine(x1,y1,zc,x0,y1,zc);archLine(x0,y1,zc,x0,y0,zc);}
 for(const xc of [x0,x1])for(const yc of [y0,y1])archLine(xc,yc,z0,xc,yc,z1);
}
// The outer slab and the plan share a 12.4 × 10.4 footprint.
// The front glazing and entry positions match the detailed floor below.
const towerWidth=12.4,towerDepth=10.4;
const elevationOpenings=[[-4.99,1.45],[3.80,3.60]];
const entryCenter=-.415,entryWidth=4.83;
for(let f=0;f<2;f++){
 const y=.04+f*2.95;
 archBox(0,y,0,towerWidth,.13,towerDepth);
 for(const [x,w] of elevationOpenings){
  archBox(x,y+.34,5.04,w,2.40,.10);
  for(let j=1;j<3;j++){const xx=x-w/2+w*j/3;archLine(xx,y+.34,5.10,xx,y+2.74,5.10);}
 }
 archBox(entryCenter,y+.04,5.04,entryWidth,2.70,.10);
 if(f===0)archBox((entryX/(14/12.4)),y+.04,5.04,doorWidth,2.40,.10);
 for(const x of [-2.83,2.0])archLine(x,y+.05,5.1,x,y+2.77,5.1);
}
// The two-storey frontage uses a recessed upper balcony framed by a broad portal.
// The additional facade sits on the same 12.4 m plan footprint as the rooms below.
for(const x of [-6.0,6.0])archBox(x,3.0,5.03,.34,2.94,.34);
archBox(0,5.72,5.03,12.35,.32,.34);
archBox(0,2.91,5.03,12.35,.26,.34);
// Upper glazed screen and uninterrupted balcony balustrade.
archBox(entryCenter,3.28,4.95,entryWidth,2.22,.08);
for(const x of [-2.45,-1.55,-.65,.25,1.15])archLine(x,3.28,5.0,x,5.50,5.0);
archBox(0,3.12,5.15,11.65,1.03,.08);
for(const x of [-5.55,-3.65,-1.8,0,1.8,3.65,5.55])archLine(x,3.12,5.2,x,4.15,5.2);
archBox(0,5.94,0,12.55,.16,10.55);
archBox(0,-.28,0,14.0,.18,12.0);
// Low landscape is outside the footprint and does not alter the room plan.
archBox(0,-.52,0,19.5,.08,16.5);
for(const x of [-8.15,8.15])for(const z of [-6.3,7.25]){
 archBox(x,-.36,z,1.35,.26,1.35);
 archLine(x,-.10,z,x,.95,z);
 for(let k=0;k<7;k++){let a=k*Math.PI*2/7;archLine(x,.65,z,x+Math.cos(a)*.45,1.45,z+Math.sin(a)*.45);}
}
for(const x of [-7.35,7.35])archBox(x,-.36,4.8,1.10,.39,3.65);
const towerLineGeo=new T.BufferGeometry();towerLineGeo.setAttribute('position',new T.Float32BufferAttribute(towerInkPoints,3));
const towerLines=new T.LineSegments(towerLineGeo,new T.LineBasicMaterial({color:'#292824',transparent:true,opacity:1,toneMapped:false,depthWrite:false}));tower.add(towerLines);
const towerSolid=new T.Group();tower.add(towerSolid);
const towerWall=mat('#c6bcae',.8,0,null,{transparent:true,opacity:0});
const towerGlass=mat('#a4aca7',.18,.18,null,{transparent:true,opacity:0,depthWrite:false});
const towerMetal=mat('#544c42',.48,.25,null,{transparent:true,opacity:0});
const towerStone=mat('#e5ded2',.72,0,null,{transparent:true,opacity:0});
const towerLandscape=mat('#536b42',.91,0,null,{transparent:true,opacity:0,side:T.DoubleSide});
const towerLeafLight=mat('#839568',.83,0,null,{transparent:true,opacity:0,side:T.DoubleSide});
const towerLeafDark=mat('#344b35',.91,0,null,{transparent:true,opacity:0,side:T.DoubleSide});
const towerBark=mat('#76685a',.96,0,null,{transparent:true,opacity:0});
const towerSoil=mat('#827263',.98,0,null,{transparent:true,opacity:0});
const towerPlanter=mat('#b9ada0',.85,.025,stone('#c0b4a6','#8b8276'),{transparent:true,opacity:0});

const towerInterior=mat('#d2b993',.88,0,null,{transparent:true,opacity:0});
const towerWood=mat('#705847',.62,.05,null,{transparent:true,opacity:0});
const towerLight=mat('#fff1cc',.5,0,null,{transparent:true,opacity:0,emissive:'#ffc676',emissiveIntensity:1.5});
const towerWalk=mat('#bfb6a9',.92,0,null,{transparent:true,opacity:0});
const facadeLights=[];
for(const y of [2.38,5.33])for(const x of [-4.4,3.8]){
 const light=new T.PointLight(0xffc889,0,4,2);light.position.set(x,y,4.7);tower.add(light);facadeLights.push(light);
}
// The same exterior shell and front opening positions as the floor plan.
box(towerSolid,0,2.98,-5.0,12.2,5.96,.18,towerWall);
box(towerSolid,-6.0,2.98,0,.18,5.96,10,towerWall);
box(towerSolid,6.0,2.98,0,.18,5.96,10,towerWall);
box(towerSolid,0,-.45,0,19.5,.18,16.5,towerStone);
for(let f=0;f<2;f++){
 const y=.02+f*2.95;
 box(towerSolid,0,y,0,12.4,.14,10.4,towerStone);
 box(towerSolid,0,y+2.82,0,12.4,.12,10.4,towerStone);
 for(const [x,w] of elevationOpenings){
  box(towerSolid,x,y+1.54,5.01,w,2.40,.055,towerGlass);
  for(const yy of [y+.34,y+2.74])box(towerSolid,x,yy,5.08,w,.05,.09,towerMetal);
  for(let j=0;j<=3;j++)box(towerSolid,x-w/2+w*j/3,y+1.54,5.08,.045,2.40,.09,towerMetal);
 }
 for(const x of [-2.83,2.0])box(towerSolid,x,y+1.42,5.08,.075,2.74,.10,towerMetal);
 box(towerSolid,entryCenter,y+2.76,5.08,entryWidth,.08,.10,towerMetal);
}
// Recessed warm surfaces, bronze mullions and illuminated soffits add real depth behind the glass.
for(let f=0;f<2;f++){
 const y=f*2.95;
 for(const [x,w] of elevationOpenings){
  box(towerSolid,x,y+1.50,4.14,w-.08,2.65,.10,towerInterior);
  box(towerSolid,x,y+2.71,4.56,w-.14,.035,.70,towerWood);
  box(towerSolid,x,y+.17,4.55,w-.08,.08,.78,towerWalk);
  for(let j=0;j<3;j++){
   const xx=x-w*.34+j*w*.34;
   cyl(towerSolid,xx,y+2.68,4.62,.055,.055,.016,towerLight,14);
  }
 }
}
// Slim vertical fins and a recessed timber feature ground the glazed facade.
for(let i=0;i<9;i++)box(towerSolid,-5.45+i*.09,1.48,4.82,.026,2.60,.12,towerWood);
box(towerSolid,(entryX/(14/12.4)),1.20,4.97,doorWidth,2.38,.11,towerWood);
 for(const xx of [(entryX/(14/12.4))-doorWidth/2-.045,(entryX/(14/12.4))+doorWidth/2+.045])box(towerSolid,xx,1.20,5.02,.075,2.40,.12,towerMetal);
 box(towerSolid,(entryX/(14/12.4)),2.42,5.02,doorWidth+.16,.08,.12,towerMetal);
 box(towerSolid,(entryX/(14/12.4)),2.64,5.02,doorWidth+.16,.36,.12,towerWood);
 box(towerSolid,(entryX/(14/12.4)),2.82,5.02,doorWidth+.16,.045,.12,towerMetal);
box(towerSolid,(entryX/(14/12.4)),2.51,4.96,1.25,.03,.10,towerLight);
// Architectural landscape with separate stems, individual sculpted leaves and stone planters.
// Use a local random sequence so the rest of the house is unchanged.
let landscapeSeed=4721;
function gardenRand(){landscapeSeed=(landscapeSeed*16807)%2147483647;return(landscapeSeed-1)/2147483646;}
const landscapeLeaves=[[],[],[]];
function triLeaf(buffer,a,b,c){buffer.push(...a,...b,...c);}
function leafBlade(x,y,z,angle,len,width,rise,i){
 // Folded tapered leaf with a raised midrib, rather than an opaque sphere.
 const dx=Math.cos(angle),dz=Math.sin(angle),wx=-dz*width,wz=dx*width;
 const p=[x,y,z],l=[x+dx*len*.48+wx,y+rise*.50,z+dz*len*.48+wz],
 m=[x+dx*len*.46,y+rise*.58+width*.25,z+dz*len*.46],
 r=[x+dx*len*.48-wx,y+rise*.50,z+dz*len*.48-wz],t=[x+dx*len,y+rise,z+dz*len];
 const buf=landscapeLeaves[i];triLeaf(buf,p,l,m);triLeaf(buf,p,m,r);triLeaf(buf,l,t,m);triLeaf(buf,m,t,r);
}
function planter(x,z,w,d,h){
 const bottom=-.36,cy=bottom+h/2,t=.075;
 box(towerSolid,x,bottom+.035,z,w,.07,d,towerPlanter);
 for(const dx of [-w/2+t/2,w/2-t/2])box(towerSolid,x+dx,cy,z,t,h,d,towerPlanter);
 for(const dz of [-d/2+t/2,d/2-t/2])box(towerSolid,x,cy,z+dz,w-2*t,h,t,towerPlanter);
 box(towerSolid,x,bottom+h-.045,z,w-2*t,.045,d-2*t,towerSoil);
 return bottom+h-.02;
}
function shrub(x,y,z,scale){
 // A naturally uneven compact shrub with visible stems and layered leaves.
 for(let j=0;j<12;j++){
  const a=j*2.399963+gardenRand()*.5,rr=(.07+gardenRand()*.16)*scale,h=(.23+gardenRand()*.27)*scale;
  const ex=x+Math.cos(a)*rr,ez=z+Math.sin(a)*rr;
  rod(towerSolid,[x,y,z],[ex,y+h,ez],.006*scale,towerBark);
  for(let k=0;k<10;k++){
   const t=.35+gardenRand()*.65,xx=x+(ex-x)*t,zz=z+(ez-z)*t;
   leafBlade(xx,y+h*t,zz,a+k*2.40,.11*scale+gardenRand()*.09*scale,.026*scale+gardenRand()*.02*scale,.014+gardenRand()*.055,Math.floor(gardenRand()*3));
  }
 }
}
function grass(x,y,z,scale){
 for(let j=0;j<29;j++){
  const a=j*2.399963+gardenRand()*.4,len=(.13+gardenRand()*.27)*scale,h=(.38+gardenRand()*.34)*scale,w=(.009+gardenRand()*.012)*scale,dx=Math.cos(a),dz=Math.sin(a),wx=-dz*w,wz=dx*w;
  const b=[x+dx*.035,y,z+dz*.035],ml=[x+dx*len*.38+wx,y+h*.70,z+dz*len*.38+wz],mr=[x+dx*len*.38-wx,y+h*.70,z+dz*len*.38-wz],tip=[x+dx*len,y+h*.78,z+dz*len],buf=landscapeLeaves[j%3];
  triLeaf(buf,b,ml,mr);triLeaf(buf,ml,tip,mr);
 }
}
function tree(x,y,z,scale){
 const height=1.52*scale;let trunkTop=[x+.045*scale,y+height*.82,z-.035*scale];
 rod(towerSolid,[x,y,z],trunkTop,.046*scale,towerBark);
 for(let k=0;k<12;k++){
  const a=k*2.399963,rr=(.23+gardenRand()*.27)*scale,yy=y+height*(.52+gardenRand()*.48);
  const end=[x+Math.cos(a)*rr,yy,z+Math.sin(a)*rr];
  rod(towerSolid,[x,y+height*(.36+gardenRand()*.25),z],end,.015*scale,towerBark);
  for(let j=0;j<30;j++){
   const b=j*2.399963+gardenRand()*.55,r=(.035+gardenRand()*.22)*scale;
   const xx=end[0]+Math.cos(b)*r,zz=end[2]+Math.sin(b)*r,leafY=yy+(gardenRand()-.45)*.27*scale;
   leafBlade(xx,leafY,zz,b,.095*scale+gardenRand()*.10*scale,.026*scale+gardenRand()*.022*scale,(gardenRand()-.2)*.10*scale,Math.floor(gardenRand()*3));
  }
 }
}
for(const x of [-8.15,8.15])for(const z of [-6.3,7.25]){
 const y=planter(x,z,1.35,1.35,.29);tree(x,y,z,z>0?1.10:1.0);
 for(let k=0;k<3;k++){let a=(k+.5)*Math.PI*2/3;grass(x+Math.cos(a)*.37,y,z+Math.sin(a)*.37,.45);}
}
for(const x of [-7.35,7.35]){
 const y=planter(x,4.8,1.10,3.65,.39);
 for(let j=0;j<5;j++){const z=3.35+j*.72;if(j%2===0)shrub(x+(j-2)*.025,y,z,.94);else grass(x,y,z,1.0);}
}
for(let i=0;i<landscapeLeaves.length;i++){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(landscapeLeaves[i],3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,[towerLandscape,towerLeafLight,towerLeafDark][i]);mesh.castShadow=true;mesh.receiveShadow=true;towerSolid.add(mesh);
}
// Separate limestone slabs and subtle bronze pathway lighting lead directly to the entry.
for(let j=0;j<5;j++)box(towerSolid,(entryX/(14/12.4)),-.245,5.47+j*.55,2.05,.065,.51,towerWalk);
for(const x of [(entryX/(14/12.4))-1.20,(entryX/(14/12.4))+1.20])for(const z of [5.62,7.45]){
 box(towerSolid,x,-.055,z,.075,.38,.075,towerMetal);box(towerSolid,x,.14,z,.083,.025,.083,towerLight);
}
// Corresponding finished upper portal, glazing and balcony, all contained in the plan outline.
for(const x of [-6.0,6.0])box(towerSolid,x,4.47,5.03,.34,2.94,.34,towerStone);
box(towerSolid,0,5.88,5.03,12.35,.32,.34,towerStone);
box(towerSolid,0,3.04,5.03,12.35,.26,.34,towerStone);
box(towerSolid,entryCenter,4.39,4.95,entryWidth,2.22,.05,towerGlass);
for(const x of [-2.45,-1.55,-.65,.25,1.15])box(towerSolid,x,4.39,5.0,.035,2.22,.08,towerMetal);
box(towerSolid,0,3.64,5.15,11.65,1.03,.045,towerGlass);
for(const x of [-5.55,-3.65,-1.8,0,1.8,3.65,5.55])box(towerSolid,x,3.64,5.2,.026,1.03,.06,towerMetal);
box(towerSolid,0,4.16,5.2,11.65,.045,.08,towerMetal);
box(towerSolid,0,5.98,0,12.55,.16,10.55,towerStone);batch(towerSolid);
// The vase is a third-party CC0 staging model.
const stagedModels={};
const extraGLBs={};
if(window.GLTFLoader&&!mobileGL){
 const loader=new window.GLTFLoader();
 function loadedModel(name,onready){
  loader.parse(stagedModels[name],'',gltf=>{
   const o=gltf.scene;o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;}});
   onready(o);renderer.shadowMap.needsUpdate=true;request();
  },err=>console.warn('Unable to load staging model',name,err));
 }
 // Mint CC0 Ganesha statue replaces the preliminary sculpture.
 const idolBase64="";
 const rawIdol=atob(idolBase64),idolBytes=new Uint8Array(rawIdol.length);
 for(let n=0;n<rawIdol.length;n++)idolBytes[n]=rawIdol.charCodeAt(n);
 loader.parse(idolBytes.buffer,'',gltf=>{
  const idol=gltf.scene;
  const gold=new T.MeshStandardMaterial({color:'#d4a63f',metalness:.8,roughness:.32});
  idol.traverse(c=>{if(c.isMesh){c.material=gold;c.castShadow=true;c.receiveShadow=true;}});
  const parent=productGroups.find(p=>p.id==='pooja').g;
  let box3=new T.Box3().setFromObject(idol),size=box3.getSize(new T.Vector3());
  idol.scale.setScalar(.70/size.y);
  box3.setFromObject(idol);
  const center=box3.getCenter(new T.Vector3());
  idol.position.x-=center.x;idol.position.y+=1.0-box3.min.y;idol.position.z+=.08-center.z;
  parent.add(idol);renderer.shadowMap.needsUpdate=true;request();
 },err=>console.warn('Unable to load Ganesha model',err));
 function readEmbeddedModel(data,onready){
  const raw=atob(data),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  loader.parse(bytes.buffer,'',gltf=>{
   const obj=gltf.scene;obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
   onready(obj);renderer.shadowMap.needsUpdate=true;request();
  },err=>console.warn('Unable to load staging model',err));
 }
 function normalizeStaging(obj,target,axis){
  let bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(new T.Vector3());
  obj.scale.setScalar(target/Math.max(size[axis],.001));
  obj.updateMatrixWorld(true);bounds=new T.Box3().setFromObject(obj);
  const center=bounds.getCenter(new T.Vector3());
  obj.position.set(-center.x,-bounds.min.y,-center.z);return obj;
 }
 readEmbeddedModel(extraGLBs.sofa,obj=>{
  const parent=productGroups.find(p=>p.id==='sofa').g;
  normalizeStaging(obj,3.10,'x');
  parent.clear();parent.add(obj);
 });
 readEmbeddedModel(extraGLBs.chair,obj=>{
  const parent=productGroups.find(p=>p.id==='diningChairs').g;
  normalizeStaging(obj,.92,'y');
  const chairParent=productGroups.find(p=>p.id==='studyChair').g;
  chairParent.clear();chairParent.add(obj.clone(true));
  parent.clear();
  for(const x of [-.75,0,.75])for(const z of [-.88,.88]){
   const chair=group(parent,x,0,z,z>0?Math.PI:0);
   chair.add(obj.clone(true));
  }
 });
 readEmbeddedModel(extraGLBs.bed,obj=>{
  const parent=productGroups.find(p=>p.id==='bed').g;
  normalizeStaging(obj,2.30,'z');
  obj.traverse(o=>{const old=o.material&&o.material.map;if(!old||!old.image)return;const c=document.createElement('canvas');c.width=old.image.width;c.height=old.image.height;const x=c.getContext('2d');x.drawImage(old.image,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
   for(let i=0;i<p.length;i+=4){const hi=Math.max(p[i],p[i+1],p[i+2]),lo=Math.min(p[i],p[i+1],p[i+2]),l=(hi+lo)/2;if(hi-lo<32&&l>45&&l<195){const k=l/140;p[i]=Math.min(255,190*k);p[i+1]=Math.min(255,166*k);p[i+2]=Math.min(255,143*k);}}
   x.putImageData(d,0,0);const t=old.clone();t.source=new T.CanvasTexture(c).source;t.needsUpdate=true;o.material=o.material.clone();o.material.map=t;});
  parent.clear();parent.add(obj);
  for(const x of [-1.28,1.28]){
   cabinet(parent,x,.31,-.85,.54,.48,.49,2,M.ash,M.bronze);
   box(parent,x,.57,-.85,.58,.045,.53,finishLiving);
   cyl(parent,x,.70,-.85,.07,.10,.22,M.brass);
   cyl(parent,x,.87,-.85,.13,.17,.18,bedIvory);
  }
 });
 loadedModel('ceramic_vase_01',o=>{
  let b=new T.Box3().setFromObject(o),size=b.getSize(new T.Vector3());o.scale.setScalar(.32/Math.max(size.y,.001));
  b.setFromObject(o);const center=b.getCenter(new T.Vector3());
  o.position.sub(center);o.position.y-=b.min.y-center.y;
  const decor=group(model,-.75,.47,1.95);decor.add(o);
 });
}
// Load the same detailed furniture used on desktop only as the relevant views approach.
const mobileFurniture={chair:false,bed:false};
function loadMobileFurniture(kind){
 if(!mobileGL||!window.GLTFLoader||mobileFurniture[kind])return;
 mobileFurniture[kind]=true;
 new window.GLTFLoader().load('assets/'+(kind==='chair'?'furniture-chair.glb':'furniture-bed.glb'),gltf=>{
  const obj=gltf.scene,axis=kind==='chair'?'y':'z',target=kind==='chair'?.92:2.30;
  let bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(new T.Vector3());
  obj.scale.setScalar(target/Math.max(size[axis],.001));obj.updateMatrixWorld(true);
  bounds.setFromObject(obj);const center=bounds.getCenter(new T.Vector3());
  obj.position.set(-center.x,-bounds.min.y,-center.z);
  obj.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
  if(kind==='chair'){
   const study=productGroups.find(p=>p.id==='studyChair').g;
   const dining=productGroups.find(p=>p.id==='diningChairs').g;
   study.clear();study.add(obj.clone(true));dining.clear();
   for(const x of [-.75,0,.75])for(const z of [-.88,.88]){
    const chair=group(dining,x,0,z,z>0?Math.PI:0);chair.add(obj.clone(true));
   }
  }else{
   // Match the warm upholstered finish used for the desktop cot.
   obj.traverse(node=>{
    const old=node.material&&node.material.map;
    if(!old||!old.image)return;
    try{
     const c=document.createElement('canvas');c.width=old.image.width;c.height=old.image.height;
     const ctx=c.getContext('2d');ctx.drawImage(old.image,0,0);
     const d=ctx.getImageData(0,0,c.width,c.height),p=d.data;
     for(let i=0;i<p.length;i+=4){const hi=Math.max(p[i],p[i+1],p[i+2]),lo=Math.min(p[i],p[i+1],p[i+2]),l=(hi+lo)/2;if(hi-lo<32&&l>45&&l<195){const k=l/140;p[i]=Math.min(255,190*k);p[i+1]=Math.min(255,166*k);p[i+2]=Math.min(255,143*k);}}
     ctx.putImageData(d,0,0);const texture=old.clone();texture.source=new T.CanvasTexture(c).source;texture.needsUpdate=true;
     node.material=node.material.clone();node.material.map=texture;
    }catch(err){console.warn('Unable to adjust cot texture',err);}
   });
   const parent=productGroups.find(p=>p.id==='bed').g;
   parent.clear();parent.add(obj);
   for(const x of [-1.28,1.28]){
    cabinet(parent,x,.31,-.85,.54,.48,.49,2,M.ash,M.bronze);
    box(parent,x,.57,-.85,.58,.045,.53,finishLiving);
    cyl(parent,x,.70,-.85,.07,.10,.22,M.brass);
    cyl(parent,x,.87,-.85,.13,.17,.18,bedIvory);
   }
  }
  renderer.shadowMap.needsUpdate=true;request();
 },undefined,err=>{console.warn('Unable to load mobile furniture',kind,err);});
}
// Load the same Ganesha statue used by the desktop scene when it is available.
if(window.GLTFLoader){
 const loader=new window.GLTFLoader();
 loader.load('assets/pooja-ganesha.glb',gltf=>{
  const idol=gltf.scene,gold=new T.MeshStandardMaterial({color:'#d4a63f',metalness:.8,roughness:.32});
  idol.traverse(c=>{if(c.isMesh){c.material=gold;c.castShadow=true;c.receiveShadow=true;}});
  const parent=productGroups.find(p=>p.id==='pooja').g;
  let bounds=new T.Box3().setFromObject(idol),size=bounds.getSize(new T.Vector3());
  idol.scale.setScalar(.70/Math.max(size.y,.001));idol.updateMatrixWorld(true);
  bounds.setFromObject(idol);const center=bounds.getCenter(new T.Vector3());
  idol.position.x-=center.x;idol.position.y+=1.0-bounds.min.y;idol.position.z+=.08-center.z;
  parent.add(idol);renderer.shadowMap.needsUpdate=true;request();
 },undefined,err=>console.warn('Unable to load shrine figure',err));
}
const views=[
 {title:'Residential architecture',room:'Architecture',desc:'A modern residence begins as an architectural line drawing.',pos:[7.0,7.0,20],look:[0,2.8,0]},
 {title:'Building comes to life',room:'Architecture',desc:'The architectural drawing becomes a dimensional residential building.',pos:[6.0,6.5,18.5],look:[0,2.8,0]},
 {title:'Floor plan',room:'Architecture',desc:'The same building footprint opens to reveal the room layout and product locations.',pos:[0,27.2,.0001],look:[0,0,0],up:[0,0,-1]},
 {title:'Building structure',room:'Architecture',desc:'The slab, walls and architectural openings rise from the plan.',pos:[13,12,16],look:[0,.6,0]},
 {title:'Foyer storage',room:'Foyer',desc:'A smoked-taupe shoe cabinet with an ivory and deep-green fluted feature.',pos:[-3.35,1.60,4.15],look:[-6.57,1.35,4.15],via:[[entryX,1.65,6.8],[entryX,1.65,4.65]]},
 {title:'TV unit',room:'Living',desc:'A charcoal media wall with fluted panels, brass reveals and floating cabinetry.',pos:[-.70,1.78,3.15],look:[-.70,1.40,-.06],via:[[-3.15,1.75,3.7]]},
 {title:'Living divider',room:'Living',desc:'An open charcoal and walnut partition with champagne details and illuminated display shelves.',pos:[-.45,1.72,2.75],look:[-2.58,1.40,.45],via:[[-.50,1.76,3.3]]},
 {title:'Dining table',room:'Dining',desc:'A rectangular stone table with upholstered seating, warm pendant lighting and framed artwork.',pos:[-3.05,2.20,1.80],look:[-3.86,.85,-1.355],via:[[-3.05,1.98,2.15]]},
 {title:'Pooja unit',room:'Prayer corner',desc:'An independent contemporary Indian prayer corner with mocha storage, brass jali and a softly lit shrine.',pos:[-4.35,1.62,1.225],look:[-6.71,1.36,1.225],via:[[-3.85,1.65,1.80]]},
 {title:'Crockery unit',room:'Dining',desc:'Four bronze-framed glass display bays with a taupe drawer base.',pos:[-3.30,1.64,-1.225],look:[-6.65,1.43,-1.225],via:[[-3.50,1.68,-.45]]},
 {title:'Modular kitchen',room:'Kitchen',desc:'Light sage-green base shutters, white upper cabinetry and subtle white accents.',pos:[-3.90,1.65,-1.95],look:[-3.88,1.35,-5.35]},
 {title:'Kitchen island',room:'Kitchen',desc:'A white stone waterfall island with light sage-green shutters and brushed brass fittings.',pos:[-2.60,1.90,-1.85],look:[-4.875,.95,-3.56]},
 {title:'Study table & library rack',room:'Workspace',desc:'A warm taupe and graphite study with champagne hardware, edge-pull drawers and an illuminated library rack.',pos:[.10,1.62,-2.05],look:[-.20,1.40,-5.14],via:[[-.20,1.70,-2.65]]},
 {title:'Sliding wardrobe + loft',room:'Bedroom',desc:'Sliding shutters reveal softly lit storage as the view approaches.',pos:[5.70,1.55,-4.125],look:[1.88,1.40,-4.125],via:[[1.75,1.7,-1.1]]},
 {title:'Walk-in wardrobe',room:'Bedroom',desc:'Hinged shutters open to reveal illuminated shelves and hanging storage.',pos:[2.50,1.6,-4.125],look:[6.60,1.38,-4.125]},
 {title:'Cot & side tables',room:'Bedroom',desc:'An upholstered cot concept with coordinated bedside storage.',pos:[3.875,1.7,-.55],look:[3.875,1.10,-4.30]},
 {title:'Dressing unit',room:'Bedroom',desc:'An illuminated framed mirror, a floating drawer console and an upholstered stool.',pos:[5.00,1.55,-.95],look:[1.90,1.35,-.95]},
 {title:'Bathroom vanity',room:'Bathroom',desc:'A floating vanity with twin ceramic basins, brushed nickel taps and a lit mirror.',pos:[3.20,1.6,2.35],look:[6.55,1.40,2.35],via:[[2.6,1.7,1.75]]}
];
// Keep the walkthrough and its routes aligned with the enlarged room layout.
views.forEach((v,i)=>{for(const p of [v.pos,v.look,...(v.via||[])]){p[0]*=layoutScale;p[2]*=layoutScale;}if(i===2)v.pos[1]*=layoutScale;});
let aspect=1,paths=[],cameraPositions=[],cameraRotations=[],lastBuild=-1,lastScene=-1,initial=performance.now(),interacted=false,raf=0,progress=0;
let viewportW=1,viewportH=1;
let wardrobeActive=-1,wardrobeStart=0;
const up=V(0,1,0),tmpMat=new T.Matrix4(),q1=new T.Quaternion(),q2=new T.Quaternion(),lookVec=new T.Vector3();
function quat(pos,look,upv){return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(pos,look,upv));}
function adjusted(i){
 const v=views[i],p=V(...v.pos),look=V(...v.look);
 if(i<2&&aspect<1){p.sub(look).multiplyScalar(Math.max(1,Math.min(2.2,1.05/aspect))).add(look);}
 if(i===2&&aspect<1.15){p.sub(look).multiplyScalar(Math.max(1,Math.min(2.5,.82/aspect))).add(look);}
 if(i===3&&aspect<1.15){p.sub(look).multiplyScalar(Math.max(1,Math.min(2,.90/aspect))).add(look);}
 if(i===6&&aspect<1){p.set(.05,1.72,3.50);return p;}
 if(i===9&&aspect<1){p.set(-2.35,1.62,-1.225);return p;}
 if(i===12&&aspect<1){p.set(.25,1.66,-1.45);return p;}
 if(i>=4&&mobileGL){let fit=aspect<1?Math.max(1,Math.min(1.6,.95/aspect)):1;if(i===5&&aspect<1)fit*=1.10;if(i===10)fit*=aspect<1?1.38:1.30;if(aspect>=1){if(i===4||i===5||i===6)fit*=1.08;if(i===7)fit*=1.40;if(i===8)fit*=1.48;if(i===16)fit*=1.22;}p.sub(look).multiplyScalar(fit).add(look);}
 return p;
}
function rebuildPaths(){
 paths=[];cameraPositions=views.map((v,i)=>adjusted(i));
 cameraRotations=views.map((v,i)=>quat(cameraPositions[i],V(...v.look),i===2?V(0,0,-1):up));
 for(let i=0;i<views.length-1;i++){
  const nodes=[cameraPositions[i],...(views[i+1].via||[]).map(p=>V(...p)),cameraPositions[i+1]];
  const path=new T.CatmullRomCurve3(nodes,false,'centripetal');path.arcLengthDivisions=80;path.getLengths();paths.push(path);
 }
}
// Realistic exterior: finishes, sky and lawn.
for(const [m,c,r,k] of [[towerWall,'#f6f4ef',.86,0],[towerGlass,'#5f8296',.04,.75],[towerMetal,'#2f2b27',.32,.75],[towerWood,'#b0652f',.5,0],[towerStone,'#ffffff',.7,0],[towerInterior,'#e0b47c',.85,0],[towerWalk,'#8f9396',.8,0],[towerLandscape,'#4c6b2f',.95,0],[towerLeafLight,'#7d9a45',.8,0],[towerLeafDark,'#33542a',.85,0]]){m.color.set(c);m.roughness=r;m.metalness=k;}
towerGlass.envMapIntensity=1.8;
assignPBR(towerWood,'american_walnut_veneer',1,true);
towerStone.map=towerStone.bumpMap=stone('#5f686e','#444b50');towerStone.bumpScale=.012;
function soft(w,h,draw){const t=canvasTex(w,h,draw);t.colorSpace=T.SRGBColorSpace;return t;}
const skyMat=new T.MeshBasicMaterial({side:T.BackSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false,map:soft(16,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);for(const [p,k] of [[0,'#6f9cc4'],[.3,'#a9c6dc'],[.46,'#f1dcc0'],[.54,'#e8e5df'],[1,'#e8e5df']])g.addColorStop(p,k);c.fillStyle=g;c.fillRect(0,0,w,h);})});
const sky=new T.Mesh(new T.SphereGeometry(120,32,24),skyMat);sky.renderOrder=-10;scene.add(sky);
const lawnMat=new T.MeshStandardMaterial({roughness:1,transparent:true,opacity:0,depthWrite:false,map:soft(512,512,(c,w,h)=>{c.fillStyle='#667c43';c.fillRect(0,0,w,h);for(let i=0;i<14000;i++){c.fillStyle=['#566d36','#778d4e','#8a9a5c','#4f6532'][i%4];c.fillRect(Math.random()*w,Math.random()*h,2,3);}c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(w/2,h/2,w*.22,w/2,h/2,w/2);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);})});
const lawn=new T.Mesh(new T.CircleGeometry(24,64),lawnMat);lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;lawn.renderOrder=-5;scene.add(lawn);
let lawnPlaced=false;
const tints=[towerWall,towerGlass,towerMetal,towerWood,towerStone,towerInterior,towerWalk,towerLandscape,towerLeafLight,towerLeafDark].map(m=>[m,m.color.clone()]),clay=new T.Color('#eceae5');
const mask=new T.Group(),maskMat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
{const ink=[];tower.updateMatrixWorld(true);const inv=tower.matrixWorld.clone().invert();
 towerSolid.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material===towerLeafLight||o.material===towerLeafDark)return;const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
  const e=new T.EdgesGeometry(o.geometry,30).applyMatrix4(m);for(const v of e.attributes.position.array)ink.push(v);e.dispose();
  const c=new T.Mesh(o.geometry,maskMat);c.matrixAutoUpdate=false;c.matrix.copy(m);c.renderOrder=-1;mask.add(c);});
 if(ink.length){towerLineGeo.setAttribute('position',new T.Float32BufferAttribute(ink,3));towerLineGeo.computeBoundingSphere();/* see-through line drawing: no hidden-line mask */}}
const warmSun=new T.Color('#ffdcae'),plainSun=new T.Color('#fff4e4');
const ray=new T.Raycaster(),direction=new T.Vector3(),origin=new T.Vector3();
// A single warm fill follows the room being viewed, keeping mobile GPU cost modest.
const roomAccent=new T.PointLight(0xffd6a8,0,4.8,2);roomAccent.castShadow=false;scene.add(roomAccent);
// Preserve full display resolution during all phases of the walkthrough.
 // Performance savings come from cached camera paths and conditional shadow updates, not reduced image quality.
function resize(){
 if(document.getElementById('homePage')?.hidden||canvasHost.clientWidth<2||canvasHost.clientHeight<2)return;
 const w=Math.max(1,canvasHost.clientWidth),h=Math.max(1,canvasHost.clientHeight);
 if(w===viewportW&&h===viewportH&&cameraPositions.length)return;
 viewportW=w;viewportH=h;aspect=w/h;renderer.setPixelRatio(scenePixelRatio(w,h));renderer.setSize(w,h,false);camera.aspect=aspect;camera.fov=aspect<.8?62:40;
 camera.updateProjectionMatrix();rebuildPaths();request();
}
function request(){if(document.getElementById('homePage')?.hidden||document.hidden||(window.effLite&&window.efficasePreview))return;if(!raf)raf=requestAnimationFrame(paint);}
function nearestRoomIntensity(raw){return raw>=3?1.15:0;}
function paint(now){
 raf=0;if(document.getElementById('homePage')?.hidden||document.hidden||(window.effLite&&window.efficasePreview))return;
 const intro=motion.matches?1:ease((now-initial)/2500);
 const raw=motion.matches?Math.round(progress*(views.length-1)):progress*(views.length-1),i=Math.min(views.length-1,Math.floor(raw)),j=Math.min(views.length-1,i+1),f=raw-i;
 if(raw>=5.5)loadMobileFurniture('chair');
 if(raw>=13.5)loadMobileFurniture('bed');
 const u=raw-2;
 const t=motion.matches?(f>.5?1:0):ease(f/.70);
 const pos=i===j?cameraPositions[i]:paths[i].getPointAt(t);
 const target=V(...views[i].look).lerp(V(...views[j].look),t);
 const roomLightLevel=ease((raw-2.8)/1.1);
 roomAccent.position.set(target.x,Math.max(2.05,target.y+.8),target.z+.65);
 roomAccent.intensity=(raw>12.3&&raw<14.8?.16:.34)*roomLightLevel;
 const a=cameraRotations[i],b=cameraRotations[j];
 camera.position.copy(pos);camera.quaternion.copy(a).slerp(b,t);
 // Keep the initial plan below the large editorial title.
 const titleShift=1-ease((raw-.35)/.65);
 camera.fov=lerp(aspect<.8?70:60,aspect<.8?72:48,titleShift);camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=.08*titleShift;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 const towerBuild=ease((raw-.05)/.5),tint=ease((raw-.3)/.65),towerFade=1-ease((raw-1.15)/.85);
 tower.visible=raw<2;towerLines.visible=raw<1.3;towerLines.material.opacity=.7*(1-towerBuild)*towerFade;
 towerLineGeo.setDrawRange(0,Math.floor(towerLineGeo.attributes.position.count*(interacted?1:intro)/2)*2);
 towerSolid.visible=towerBuild>.02&&raw<2;towerSolid.scale.y=Math.max(.001,towerBuild);
 facadeLights.forEach(l=>{l.intensity=7*towerBuild*towerFade;});
 for(const m of [towerWall,towerGlass,towerMetal,towerStone,towerLandscape,towerLeafLight,towerLeafDark,towerBark,towerSoil,towerPlanter,towerInterior,towerWood,towerLight,towerWalk]){m.opacity=towerBuild*towerFade*(m===towerGlass?.34:1);m.depthWrite=m!==towerGlass&&m.opacity>.9;}
 tints.forEach(([m,c])=>m.color.copy(clay).lerp(c,tint));
 mask.visible=towerBuild<.35&&raw<1;
 // Turntable on the line drawing; settles to the front view as you scroll.
 const turn=motion.matches?0:Math.atan2(Math.sin((now-initial)/9500),Math.cos((now-initial)/9500))*(1-ease(raw/.45));
 if(turn!==tower.rotation.y){tower.rotation.y=turn;if(towerBuild>.02)renderer.shadowMap.needsUpdate=true;}
 const real=tint*Math.max(0,towerFade);
 if(!lawnPlaced){const b=new T.Box3().setFromObject(towerSolid);if(isFinite(b.min.y)){lawn.position.y=b.min.y/Math.max(.001,towerSolid.scale.y)-.03;lawnPlaced=true;}}
 skyMat.opacity=lawnMat.opacity=real;sky.visible=lawn.visible=real>.01;sky.position.copy(camera.position);
 sun.color.copy(plainSun).lerp(warmSun,real);renderer.toneMappingExposure=raw<2?1.04+.04*real:.97;
 model.visible=raw>=1.6;
 const build=ease((u-.08)/.80),furniture=ease((u-.58)/.42),cut=ease((u-1.01)/.38);
 shell.visible=build>.015;wallGroups.forEach(g=>{g.scale.y=Math.max(.001,build);g.visible=true;});
 frames.scale.y=Math.max(.001,build);
 roof.visible=build>.65&&cut<.995;roofMat.opacity=.16*(1-cut)*ease((build-.60)/.40);roofEdge.opacity=roofMat.opacity;
 roofMat.depthWrite=roofEdge.depthWrite=cut<.02;
 productGroups.forEach(({g})=>{g.visible=furniture>.01;g.scale.y=Math.max(.001,furniture);});
 const nearest=Math.round(raw);
 const hidden={
  4:['sofa'],5:['pooja','dining','crockery'],7:['tv'],8:['divider'],9:['dining','island','kitchen'],10:['crockery','dining','island','tv','divider','pooja'],11:['crockery','dining','tv','divider'],
  13:['bed','walkin','dressing'],14:['bed','wardrobe','study','island'],15:['wardrobe','walkin'],16:['bed','wardrobe'],17:[]
 }[nearest]||[];
 productGroups.forEach(({id,g})=>{if(hidden.includes(id)||(id==='diningChairs'&&hidden.includes('dining'))||(id==='studyChair'&&hidden.includes('study')))g.visible=false;});
 entrance.visible=build>.05;entrance.scale.y=Math.max(.001,build);
 entryHinge.rotation.y=Math.PI*.50*ease((raw-3.08)/.55)*(1-ease((raw-3.72)/.25));
 const shrineOpen=ease((raw-7.45)/.55)*(1-ease((raw-8.7)/.65));
 // Animate once on arrival even when the visitor stops scrolling.
 const activeWardrobe=nearest===13||nearest===14?nearest:-1;
 if(activeWardrobe!==wardrobeActive){wardrobeActive=activeWardrobe;wardrobeStart=now;}
 const wardrobeProgress=motion.matches?1:ease((now-wardrobeStart)/2200);
 const slideOpen=activeWardrobe===13?wardrobeProgress:ease((raw-12.45)/.55)*(1-ease((raw-13.5)/.5));
 const hingeOpen=activeWardrobe===14?wardrobeProgress:ease((raw-13.45)/.55)*(1-ease((raw-14.5)/.5));
 // Only the rear panel moves, sliding behind the stationary front panel.
 if(slidingDoor)slidingDoor.position.x=-.686+.66*slideOpen;
 hingedDoors.forEach(({hinge,direction})=>{hinge.rotation.y=direction*.72*hingeOpen;});
 if(slidingLight)slidingLight.intensity=.42*slideOpen;
 if(hingedLight)hingedLight.intensity=.42*hingeOpen;
 if(slidingLightMat){slidingLightMat.emissiveIntensity=.65*slideOpen;slidingLightMat.color.set(slideOpen>.08?'#e5cfaf':'#564b3d');}
 if(hingedLightMat){hingedLightMat.emissiveIntensity=.65*hingeOpen;hingedLightMat.color.set(hingeOpen>.08?'#e5cfaf':'#564b3d');}
 if(poojaLight)poojaLight.intensity=1.25*shrineOpen;
 if(poojaLightMaterial){poojaLightMaterial.emissiveIntensity=1.8*shrineOpen;poojaLightMaterial.color.set(shrineOpen>.1?'#f7dca8':'#42382b');}
 ceiling.visible=u>1.50;extras.visible=furniture>.85&&nearest!==13;windows.visible=build>.94&&cut<.1;
 rug.visible=furniture>.8;contacts.forEach(o=>o.visible=furniture>.9);
 plan.visible=raw>=1.15&&u<.82;ink.opacity=ease((raw-1.15)/.75)*(1-ease((u-.38)/.44));
 const drawn=interacted?1:intro;
 lineGeo.setDrawRange(0,Math.floor(lineGeo.attributes.position.count*drawn/2)*2);
 label.visible=raw>=1.90&&u<.42&&drawn>.65;planLabels.visible=raw>=1.90&&u<.42&&drawn>.82;
 scene.background.copy(paper).lerp(interiorBG,ease((u-.6)/1.3));
 hemi.intensity=lerp(1.25,.62,ease((u-1)/2));sun.intensity=lerp(2.2,2.3,ease((u-1)/2));
 if(raw<2){hemi.intensity=lerp(1.25,.8,real);sun.intensity=lerp(2.2,2.7,real);}
 if(nearest===13||nearest===14){sun.intensity*=.72;hemi.intensity*=.90;}
 if(u>1.5){
  // Remove only structural walls between the camera and its current focus.
  // Update only the wall transforms needed by raycasting; the renderer updates the scene once.
  origin.copy(camera.position);direction.copy(target).sub(origin);const distance=direction.length();direction.normalize();ray.set(origin,direction);ray.far=Math.max(.01,distance-.18);
  for(const w of wallMeshes){if(w.parent.visible){w.updateWorldMatrix(true,false);if(ray.intersectObject(w,false).length)w.parent.visible=false;}}
  if(aspect<.8 && (nearest===10 || nearest===11 || nearest===12 || nearest===13 || nearest===14 || nearest===15)){wallGroups.forEach(g=>g.visible=false);}
 }
 // Refresh shadows only when geometry, door position or cutaway visibility really changes.
 const stamp=[Math.round(towerBuild*8),raw<2?1:0,Math.round(build*10),Math.round(furniture*8),Math.round(cut*5),nearest,Math.round(entryHinge.rotation.y*3),Math.round(shrineOpen*4),Math.round(slideOpen*4),Math.round(hingeOpen*4),wallGroups.map(g=>g.visible?'1':'0').join('')].join(':');
 if(stamp!==lastBuild){renderer.shadowMap.needsUpdate=true;lastBuild=stamp;}
 renderer.render(scene,camera);
 const active=Math.min(views.length-1, f>.52?j:i);
 if(active!==lastScene){
  lastScene=active;window.dispatchEvent(new CustomEvent('atelier-view',{detail:{index:active,...views[active]}}));
 }
 window.dispatchEvent(new CustomEvent('atelier-progress',{detail:{progress,u:raw}}));
 if(!motion.matches&&(raw<.45||(!interacted&&intro<1)||(wardrobeActive!==-1&&now-wardrobeStart<2250)))request();
}
window.atelierScene={
 snapshot(){renderer.render(scene,camera);return renderer.domElement.toDataURL("image/png");},
 count:views.length,views:views.map(({title,room,desc})=>({title,room,desc})),
 seek(p){const next=clamp(p);if(Math.abs(next-progress)<.000005)return;progress=next;if(progress>0)interacted=true;
  request();},
 refresh(){resize();request();}
};
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('fallback');window.dispatchEvent(new Event('atelier-fallback'));});
new ResizeObserver(resize).observe(canvasHost);resize();
})();
